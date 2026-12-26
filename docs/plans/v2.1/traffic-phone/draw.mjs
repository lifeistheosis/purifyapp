#!/usr/bin/env node
// Traffic on a phone: the pictures of the ask, and every check on the drawing (README.md beside this file).
//
//   NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321 NEXT_PUBLIC_SUPABASE_ANON_KEY=dummy npx next dev -p 3123 &
//   git apply docs/plans/v2.1/traffic-phone/chart-days.patch    first the chart's own mend,
//   git apply docs/plans/v2.1/traffic-phone/draft.patch         then the drawing. Without the two, the page is as it is today
//   node docs/plans/v2.1/traffic-phone/draw.mjs before | after | check [names, by commas] [http://localhost:3123]
//
// The page is the real admin. Its reads are answered from sample.mjs, where every figure is made up, and each
// picture says so on itself. A check that fails makes the script fail.

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

import { answer, NOW } from "./sample.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../../..");
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");
const sharp = require("sharp");
const { checkMock, printMockCheck, PALETTES } = await import(pathToFileURL(path.join(ROOT, "scripts/mock-check.mjs")).href);

const args = process.argv.slice(2);
const BASE = args.find((a) => a.startsWith("http")) ?? "http://localhost:3123";
const [what = "check", names] = args.filter((a) => !a.startsWith("http"));
const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});

async function open({ width = 390, height = 844, scale = 1, state = "", tab = "traffic", ready = "[data-adm-view]" } = {}) {
  const phone = width < 1024;
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, isMobile: phone, hasTouch: phone, colorScheme: "dark", locale: "en-US", reducedMotion: "reduce" });
  await ctx.route("**/api/**", (route) => {
    const a = answer(route.request().url(), { state });
    return a ? route.fulfill({ status: a.status, contentType: "application/json", body: JSON.stringify(a.body) }) : route.fulfill({ status: 403, contentType: "application/json", body: '{"error":"Forbidden"}' });
  });
  const page = await ctx.newPage();
  page.faults = [];
  page.on("pageerror", (e) => page.faults.push(String(e).slice(0, 300)));
  await page.clock.setFixedTime(NOW);
  await page.goto(`${BASE}/admin/shell-preview`, { waitUntil: "load", timeout: 60_000 });
  await page.waitForSelector("[data-adm-view]", { timeout: 30_000 });
  // The admin wears dark or light by an attribute of its own; the check puts the reading palettes on <html>, and each
  // is worn here as the admin would: Light is light, every other is dark (LivePreview.tsx does the same).
  await page.evaluate((t) => {
    const h = document.documentElement;
    const wear = () => h.setAttribute("data-adm-theme", h.getAttribute("data-reading-mode") === "parchment" ? "light" : "dark");
    new MutationObserver(wear).observe(h, { attributes: true, attributeFilter: ["data-reading-mode"] });
    location.hash = `tab=${t}`;
  }, tab);
  await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
  await page.waitForSelector(ready, { timeout: 20_000 });
  await page.waitForTimeout(900);
  return page;
}

// ── The pictures ────────────────────────────────────────────────────────

const STRIP = 24;
/** The page under a strip that says what the picture is: 390 by 844 in all, or the whole page. */
async function still(page, words, name, whole = false) {
  const strip = await page.evaluate((w) => {
    const d = document.createElement("div");
    d.id = "drawing-strip";
    d.textContent = w;
    d.style.cssText = "position:fixed;inset:0 0 auto 0;height:24px;z-index:2147483647;display:grid;place-items:center;background:#3d3d40;color:#fff;font:500 11.5px/24px var(--font-inter, Inter), sans-serif;letter-spacing:.01em";
    document.querySelector(".adm-page").appendChild(d);
    return true;
  }, words).then(() => page.locator("#drawing-strip").screenshot());
  await page.evaluate(() => document.getElementById("drawing-strip").remove());
  if (whole) {
    const tall = await page.evaluate(() => document.documentElement.scrollHeight);
    await page.setViewportSize({ width: 390, height: Math.min(tall, 7000) });
    await page.waitForTimeout(600);
  }
  const shot = await page.screenshot();
  const { width, height } = await sharp(shot).metadata();
  const file = path.join(HERE, `${name}.jpg`);
  await sharp({ create: { width, height: height + STRIP * 2, channels: 3, background: "#3d3d40" } })
    .composite([{ input: strip, left: 0, top: 0 }, { input: shot, left: 0, top: STRIP * 2 }])
    .jpeg({ quality: 90, mozjpeg: true, chromaSubsampling: "4:4:4" })
    .toFile(file);
  console.log(`  ${name}.jpg  ${width} by ${height + STRIP * 2}`);
}
const PICTURE = { scale: 2, height: 844 - STRIP };
const TODAY = "As it is today. Every figure is made up.";
const DRAWN = "The drawing. Every figure is made up.";

// ── The checks ──────────────────────────────────────────────────────────

const PAGE = ".adm-page";
const FRAME = [".adm-topbar", "[data-phone-views]"];
const tapPoint = async (page, name) => {
  const b = await page.getByRole("button", { name }).first().boundingBox();
  await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
  await page.waitForTimeout(600);
};
const NOW_READY = { ready: ".adm-map" };
const FROM = { tab: "sources", ready: "text=How they found us" };
/** Each look: how it is opened, what is done to it, and the parts of the page that are held to the check. */
const LOOKS = {
  now: [NOW_READY],
  "now-360": [{ ...NOW_READY, width: 360, height: 780 }],
  "now-412": [{ ...NOW_READY, width: 412, height: 915 }],
  "now-768": [{ ...NOW_READY, width: 768, height: 1024 }],
  from: [FROM],
  "from-360": [{ ...FROM, width: 360, height: 780 }],
  "from-412": [{ ...FROM, width: 412, height: 915 }],
  "from-768": [{ ...FROM, width: 768, height: 1024 }],
  "from-open": [{ ...FROM, width: 360, height: 780 }, async (p) => {
    await p.getByRole("button", { name: /United States/ }).first().tap();
    await p.getByRole("button", { name: /Languages/ }).tap();
    await p.waitForTimeout(400);
  }],
  country: [NOW_READY, (p) => tapPoint(p, /A reader in Chicago/)],
  "country-360": [{ ...NOW_READY, width: 360, height: 780 }, (p) => tapPoint(p, /A reader in Chicago/)],
  regions: [NOW_READY, async (p) => {
    await tapPoint(p, /A reader in Chicago/);
    await p.getByRole("button", { name: /Open its regions/ }).last().tap();
    await p.waitForTimeout(900);
  }],
  reader: [{ ready: "[data-live-readers]" }, async (p) => {
    await p.locator("[data-live-readers] button").first().tap();
    await p.waitForTimeout(700);
  }],
  lines: [NOW_READY, async (p) => {
    await p.getByRole("checkbox", { name: "Page views" }).tap();
    await p.getByRole("checkbox", { name: "Sign-ups" }).tap();
    await p.getByRole("button", { name: /Day by day/ }).tap();
    await p.waitForTimeout(500);
  }],
  search: [NOW_READY, async (p) => {
    await p.getByRole("button", { name: "Search the admin" }).tap();
    await p.waitForTimeout(300);
    await p.keyboard.type("sou");
    await p.waitForTimeout(300);
  }],
  bell: [{ state: "news", ...NOW_READY }, null, FRAME],
  unread: [{ state: "unread" }],
  empty: [{ state: "empty" }],
  waiting: [{ state: "waiting" }],
  // The rest of the admin on a phone wears the same bar and row; only those are new there.
  home: [{ tab: "today" }, null, FRAME],
  "money-360": [{ tab: "overview", width: 360, height: 780 }, null, FRAME],
  readers: [{ tab: "onboarding" }, null, FRAME],
  use: [{ tab: "screens" }, null, [...FRAME, '[role="group"][aria-label="What is in use"]']],
};

let ok = true;
/** Two at a time in one process; run several processes for the rest, each with its own names. */
async function each(list, job) {
  const queue = [...list];
  await Promise.all([0, 1].map(async () => {
    while (queue.length) await job(queue.shift());
  }));
}

try {
  if (what === "before") {
    const page = await open({ ...PICTURE, ...NOW_READY });
    await still(page, TODAY, "before");
  } else if (what === "after") {
    await still(await open({ ...PICTURE, ...NOW_READY }), DRAWN, "after");
    await still(await open({ ...PICTURE, ...NOW_READY }), DRAWN, "after-now-whole", true);
    await still(await open({ ...PICTURE, ...FROM }), DRAWN, "after-where-from-whole", true);
  } else {
    await each(names ? names.split(",") : Object.keys(LOOKS), async (name) => {
      const [how, act, parts = [PAGE]] = LOOKS[name];
      try {
        const page = await open(how);
        if (act) await act(page);
        const width = how.width ?? 390;
        const wide = await page.evaluate(() => document.documentElement.scrollWidth);
        const results = [];
        for (const part of parts) results.push(await checkMock(page, part, { pixels: true, palettes: PALETTES }));
        const held = results.map((r) => printMockCheck(r, name)).every(Boolean);
        if (wide > width) console.log(`  NO   ${name}: the page is ${wide} px wide on a ${width} screen`);
        for (const f of page.faults) console.log(`  NO   ${name}: ${f}`);
        ok = held && wide <= width && !page.faults.length && ok;
        await page.context().close();
      } catch (e) {
        ok = false;
        console.log(`  NO   ${name}: ${String(e).slice(0, 400)}`);
      }
    });
    console.log(ok ? "\nEvery check passed." : "\nA check failed: the drawing is not shown.");
  }
} finally {
  await browser.close();
}
process.exit(ok ? 0 : 1);
