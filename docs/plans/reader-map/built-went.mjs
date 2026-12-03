#!/usr/bin/env node
// 5.3 "I went", as built (2.0 onboarding; mock-up 15 and his yes of 2026-12-03, "Yes, build it"):
// the app's own card on Today, on the native export, in each of its states, reached as a reader
// reaches them. Where mock-went.mjs drew the proposal into the card the app had, this asks nothing
// of the drawing: the reader's plan says they chose last Sunday, and Today draws the rest itself
// (components/today/FirstLiturgyReminder.tsx, AfterLook).
//
//   node docs/plans/reader-map/built-went.mjs [<export>]
//
// writes img/built-went-ask.jpg, img/built-went.jpg, img/built-went-motion.jpg,
// img/built-went-notyet.jpg, img/built-went-line.jpg and img/built-went-ar.jpg, each still held to
// checkMock (the five palettes and the two earned) before it is kept. The motion's frames are parts
// of one move and are not checked one by one.
//
//   ask      the days after the Sunday: "Did you go?", the day and the parish under it, and two
//            answers of one weight, "I went" and "Not yet".
//   went     after "I went", tapped: "You went." and the guide's own Coming back words, in the
//            week's close's finish (the light, the line, the next).
//   motion   that finish as three frames of the one move the tap starts.
//   notyet   after "Not yet", tapped: the guide's own question with two of its own answers.
//   line     an Orthodox reader's quiet line, asked the same.
//   ar       the ask in Arabic, every word the build's own.

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../..");
const OUT = path.resolve(process.argv[2] ?? path.join(ROOT, "out"));
const IMG = path.join(HERE, "img");
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");
const sharp = require("sharp");
const at = (p) => pathToFileURL(path.join(ROOT, p)).href;
const { NATIVE_UA, serveLikeTheShell, go } = await import(at("scripts/lib/shell-server.mjs"));
const { checkMock, printMockCheck } = await import(at("scripts/mock-check.mjs"));

if (!fs.existsSync(path.join(OUT, "index.html"))) throw new Error(`no native export in ${OUT}`);
fs.mkdirSync(IMG, { recursive: true });

const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
let ok = true;

const context = (reducedMotion = "no-preference") =>
  browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: "dark", isMobile: true, hasTouch: true, userAgent: NATIVE_UA, locale: "en-US", timezoneId: "Europe/Athens", reducedMotion });

/** The reader of mock-up 15: the Catholic road's, a Greek parish chosen for last Sunday, the guide read. */
async function reader({ language, orthodox } = {}) {
  const ctx = await context();
  await ctx.addInitScript(
    ({ language, orthodox }) => {
      localStorage.setItem("purify:whatsNewSeen", "99");
      localStorage.setItem("purify:onboarded", "99");
      const p = (n) => String(n).padStart(2, "0");
      const t = new Date();
      // The last Sunday before today (today a Sunday: yesterday, still inside the six days).
      const back = t.getDay() || 1;
      const d = new Date(t.getFullYear(), t.getMonth(), t.getDate() - back);
      const day = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
      if (!localStorage.getItem("purify:firstLiturgy"))
        localStorage.setItem(
          "purify:firstLiturgy",
          JSON.stringify({ v: 1, going: true, kind: "greek", date: day, step: "ready", furthest: 8, done: true, checked: ["time", "priest", "clothes", "early"], hiddenFor: null }),
        );
      if (orthodox) {
        localStorage.setItem("purify:background", "orthodox");
        localStorage.setItem("purify:level", "practicing");
      }
      if (language) localStorage.setItem("CapacitorStorage.purify_locale", language);
      window.androidBridge = { postMessage() {} };
      window.Capacitor = { getPlatform: () => "android", isNativePlatform: () => true };
    },
    { language, orthodox },
  );
  if (language) await ctx.addCookies([{ name: "purify_locale", value: language, url: "https://localhost" }]);
  await serveLikeTheShell(ctx, OUT, {});
  const page = await ctx.newPage();
  await go(page, "/");
  const card = page.locator("section[data-liturgy-after]").first();
  await card.waitFor({ state: "visible", timeout: 30000 });
  await page.waitForTimeout(1500);
  await card.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await page.waitForTimeout(500);
  return { ctx, page, card };
}

/** The card held to checkMock, then kept as a still. */
async function keep(page, name, label) {
  const result = await checkMock(page, "section[data-liturgy-after]");
  if (!printMockCheck(result, label)) ok = false;
  const file = path.join(IMG, `${name}.jpg`);
  await sharp(await page.screenshot()).jpeg({ quality: 84 }).toFile(file);
  console.log(`  kept ${path.relative(ROOT, file)}`);
}

const answer = (page, i) => page.locator("section[data-liturgy-after] [data-liturgy-answer]").nth(i);

// ask, then went (tapped), with the finish caught as it moves.
{
  const { ctx, page } = await reader();
  await keep(page, "built-went-ask", "ask: Did you go?, the day and the parish, I went and Not yet");
  await answer(page, 0).tap();
  const frames = [];
  for (const ms of [200, 600, 1400]) {
    await page.waitForTimeout(ms - (frames.length ? [200, 600, 1400][frames.length - 1] : 0));
    frames.push(await page.screenshot());
  }
  const moving = await page.evaluate(() => document.querySelector("section[data-liturgy-after]")?.getAttribute("data-week-close"));
  console.log(`  the finish ran: data-week-close="${moving}"`);
  if (moving !== "moving") ok = false;
  const strip = await Promise.all(frames.map((f) => sharp(f).resize(390).toBuffer()));
  await sharp({ create: { width: 390 * 3 + 16, height: 844, channels: 3, background: "#101012" } })
    .composite(strip.map((input, i) => ({ input, left: i * (390 + 8), top: 0 })))
    .jpeg({ quality: 84 })
    .toFile(path.join(IMG, "built-went-motion.jpg"));
  console.log("  kept docs/plans/reader-map/img/built-went-motion.jpg");
  await page.waitForTimeout(800);
  await keep(page, "built-went", "went: You went., the guide's Coming back words, in the week's close's finish");
  // Opened again the same day, the finish stands still and the card is the same.
  await page.reload({ waitUntil: "load" });
  await page.locator("section[data-liturgy-after]").first().waitFor({ state: "visible", timeout: 30000 });
  const again = await page.evaluate(() => document.querySelector("section[data-liturgy-after]")?.innerText.replace(/\s+/g, " "));
  console.log(`  the same day again: "${again}"`);
  await ctx.close();
}

// notyet (tapped).
{
  const { ctx, page } = await reader();
  await answer(page, 1).tap();
  await page.waitForTimeout(900);
  await keep(page, "built-went-notyet", "notyet: the guide's own question, This Sunday and Not sure yet");
  await ctx.close();
}

// line: an Orthodox reader's quiet line.
{
  const { ctx, page } = await reader({ orthodox: true });
  await keep(page, "built-went-line", "line: the quiet line, asked the same");
  await ctx.close();
}

// ar: the ask in Arabic.
{
  const { ctx, page } = await reader({ language: "ar" });
  await keep(page, "built-went-ar", "ar: the ask in Arabic, mirrored");
  await ctx.close();
}

await browser.close();
console.log(ok ? "\nevery still passes checkMock" : "\nsome still did not pass");
process.exit(ok ? 0 : 1);
