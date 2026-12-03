#!/usr/bin/env node
// The week's close as built (2.0 scope C1; docs/plans/onboarding-2.0.md, "The close, built"), on
// the native export: the close at rest, in Arabic, the finish as three frames, and the step after
// the week the next day. Each still held to checkMock.
//   node docs/plans/reader-map/close-built-stills.mjs [out] [dir]
// `out` is the export (default out/), `dir` where the stills go (default img/ beside this file).
// ONLY=motion takes the three frames alone.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../..");
const OUT = path.resolve(process.argv[2] ?? path.join(ROOT, "out"));
const DIR = path.resolve(process.argv[3] ?? path.join(HERE, "img"));
fs.mkdirSync(DIR, { recursive: true });
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");
const sharp = require("sharp");
const at = (p) => pathToFileURL(path.join(ROOT, p)).href;
const { NATIVE_UA, serveLikeTheShell, go } = await import(
  at("scripts/lib/shell-server.mjs")
);
const { checkMock, printMockCheck } = await import(
  at("scripts/mock-check.mjs")
);

const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(
  fs.existsSync(own) ? { executablePath: own } : {}
);
let ok = true;

const context = (reducedMotion) =>
  browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    colorScheme: "dark",
    isMobile: true,
    hasTouch: true,
    userAgent: NATIVE_UA,
    locale: "en-US",
    timezoneId: "Europe/Athens",
    reducedMotion,
  });

const shell = async (ctx) => {
  await ctx.addInitScript(() => {
    localStorage.setItem("purify:whatsNewSeen", "99");
    const own = localStorage.getItem("mock:device-language");
    if (own) {
      Object.defineProperty(navigator, "languages", { get: () => [own] });
      Object.defineProperty(navigator, "language", { get: () => own });
    }
    window.androidBridge = { postMessage() {} };
    window.Capacitor = {
      getPlatform: () => "android",
      isNativePlatform: () => true,
    };
  });
  await serveLikeTheShell(ctx, OUT, {});
};

/** A Catholic road's reader through the questions to Today, then the week set as `week(today, yesterday)`. */
const reader = async (ctx, week, language) => {
  const page = await ctx.newPage();
  await go(page, "/");
  const d = page.locator('[role="dialog"]').first();
  await d.waitFor({ state: "visible", timeout: 30000 });
  const tap = async (re, optional = false) => {
    const b = d.getByRole("button", { name: re }).first();
    try {
      await b.waitFor({ state: "visible", timeout: optional ? 4000 : 15000 });
    } catch (e) {
      if (optional) return;
      throw e;
    }
    await b.click();
    await page.waitForTimeout(1200);
  };
  await tap(/^Begin/);
  await tap(/^Continue without an account/, true);
  await tap(/^Catholic/);
  await tap(/^Continue/);
  await tap(/^Not yet/);
  await tap(/^Daily quiet/);
  await tap(/^Continue with/);
  await page
    .locator("[data-first-step]")
    .first()
    .waitFor({ state: "visible", timeout: 30000 });
  await page.evaluate(
    ({ week, language }) => {
      const p = (n) => String(n).padStart(2, "0");
      const day = (d) =>
        `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
      const now = new Date();
      const before = new Date(now.getTime() - 86400000);
      localStorage.setItem("purify:testers", "1");
      localStorage.setItem(
        "purify:week",
        JSON.stringify({
          ...week,
          day: week.day === "today" ? day(now) : day(before),
        })
      );
      if (language) {
        localStorage.setItem("CapacitorStorage.purify_locale", language);
        localStorage.setItem("mock:device-language", language);
      }
    },
    { week, language }
  );
  if (language)
    await ctx.addCookies([
      { name: "purify_locale", value: language, url: "https://localhost" },
    ]);
  await page.reload({ waitUntil: "load", timeout: 120000 });
  return page;
};

const CLOSED_TODAY = { at: 7, day: "today", passed: 0, closed: true };
const CLOSED_YESTERDAY = { at: 7, day: "yesterday", passed: 0, closed: true };

const keep = async (page, name, label) => {
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(2500);
  ok = printMockCheck(await checkMock(page, "body"), label) && ok;
  const file = path.join(DIR, `${name}.jpg`);
  await sharp(await page.screenshot({ type: "png" }))
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(file);
  console.log(`  still: ${file}\n`);
};

try {
  if (process.env.ONLY !== "motion") {
    // The close at rest, as a reader with motion reduced has it, then in Arabic.
    const still = await context("reduce");
    await shell(still);
    const page = await reader(still, CLOSED_TODAY);
    await page
      .locator("[data-week-close]")
      .first()
      .waitFor({ state: "visible", timeout: 30000 });
    console.log(
      "card:",
      JSON.stringify(
        await page.locator("[data-week-close]").first().innerText()
      )
    );
    await keep(page, "close-built", "C1 built: the week's close, at rest");

    const arabic = await context("reduce");
    await shell(arabic);
    const ar = await reader(arabic, CLOSED_TODAY, "ar");
    await ar
      .locator("[data-week-close]")
      .first()
      .waitFor({ state: "visible", timeout: 30000 });
    console.log(
      "card ar:",
      JSON.stringify(await ar.locator("[data-week-close]").first().innerText())
    );
    await keep(ar, "close-built-ar", "C1 built: the week's close, in Arabic");
  }

  // The finish with motion on: the card's own animations held at three moments of one move.
  const moving = await context("no-preference");
  await shell(moving);
  const live = await reader(moving, CLOSED_TODAY);
  const card = live.locator('[data-week-close="moving"]').first();
  await card.waitFor({ state: "visible", timeout: 30000 });
  await live.evaluate(() => window.scrollTo(0, 0));
  // Wait until nothing stands over the card (the app's opening slate, with motion on).
  for (let i = 0; i < 60; i++) {
    const clear = await live.evaluate(() => {
      const el = document.querySelector('[data-week-close="moving"]');
      const r = el.getBoundingClientRect();
      const hit = document.elementFromPoint(
        r.left + r.width / 2,
        r.top + r.height / 2
      );
      return !!hit && el.contains(hit);
    });
    if (clear) break;
    await live.waitForTimeout(250);
  }
  console.log("  card clear of overlays");
  const box = await card.boundingBox();
  const clip = {
    x: 0,
    y: Math.max(0, box.y - 16),
    width: 390,
    height: Math.min(844, box.height + 32),
  };
  const shots = [];
  for (const t of [0.14, 0.42, 1]) {
    const n = await live.evaluate((t) => {
      const el = document.querySelector('[data-week-close="moving"]');
      const anims = el.getAnimations({ subtree: true });
      for (const a of anims) {
        a.pause();
        a.currentTime = t * 1400;
      }
      return anims.length;
    }, t);
    await live.waitForTimeout(120);
    shots.push(await live.screenshot({ type: "png", clip }));
    console.log(`  frame at ${Math.round(t * 1400)}ms (${n} animations held)`);
  }
  const metas = await Promise.all(shots.map((s) => sharp(s).metadata()));
  const w = metas[0].width;
  const h = metas[0].height;
  await sharp({
    create: {
      width: w,
      height: h * 3 + 24,
      channels: 3,
      background: { r: 0, g: 0, b: 0 },
    },
  })
    .composite(shots.map((s, i) => ({ input: s, top: i * (h + 12), left: 0 })))
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(path.join(DIR, "close-built-motion.jpg"));
  console.log(`  still: ${path.join(DIR, "close-built-motion.jpg")}\n`);

  if (process.env.ONLY !== "motion") {
    // The next day: the step after the week, called the reader's next step.
    const next = await context("reduce");
    await shell(next);
    const eighth = await reader(next, CLOSED_YESTERDAY);
    const step = eighth.locator("[data-first-step]").first();
    await step.waitFor({ state: "visible", timeout: 30000 });
    console.log("card day 8:", JSON.stringify(await step.innerText()));
    await keep(
      eighth,
      "close-built-next",
      "C1 built: the step after the week, the next day"
    );
  }
} finally {
  await browser.close();
}
console.log(ok ? "every still passed checkMock" : "a still failed checkMock");
process.exit(ok ? 0 : 1);
