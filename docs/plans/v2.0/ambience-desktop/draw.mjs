// The ambience sheet on a computer, drawn for his yes (2.0; his word of 2026-11-30 with a screenshot
// of the sheet on the website at his desk: "make the music player have its own unique design on
// website pc (it doesnt look optimized for pc in terms of formatting and sizing. its too veritical
// and less horizontal)").
//
// Drawn from the app's own sheet, not by hand: components/player/AmbienceSheet.tsx with the change
// built (from lg up, a deck 880px wide: the six sounds in one row, the volumes and the sleep timer
// side by side above them). The sheet is opened from the Bible reader's own Ambience button and the sounds are
// played for real (the website run locally has no checkout, so Plus is not held to it there).
//
//   with the website running on :3124:  node docs/plans/v2.0/ambience-desktop/draw.mjs <folder>
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { checkMock, printMockCheck } from "../../../../scripts/mock-check.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const OUT = path.resolve(process.argv[2] ?? "ambience-desktop-stills");
fs.mkdirSync(OUT, { recursive: true });

const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch({ ...(fs.existsSync(own) ? { executablePath: own } : {}), args: ["--autoplay-policy=no-user-gesture-required"] });
const results = [];
try {
  for (const [w, h] of [[1440, 900], [1024, 768]]) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: w === 1440 ? 2 : 1 });
    await page.goto("http://localhost:3124/bible/john/1", { waitUntil: "load", timeout: 180000 });
    await page.addStyleTag({ content: "nextjs-portal{display:none!important}" });
    await page.waitForTimeout(2500);
    // The reader's own Ambience button, beside the chapter on a computer.
    await page.locator("button:visible", { hasText: /^Ambience$/ }).first().click();
    await page.waitForSelector("[data-ambience-tile]", { timeout: 30000 });
    await page.waitForTimeout(900);
    const sheet = '[role="dialog"]:has([data-ambience-tile])';
    if (w === 1440) await page.screenshot({ path: path.join(OUT, "1-quiet.png") });
    await page.locator('[data-ambience-tile="rain"]').click();
    await page.waitForFunction(() => document.querySelector('[data-ambience-tile="rain"]')?.getAttribute("aria-pressed") === "true", null, { timeout: 30000 });
    await page.waitForTimeout(1200);
    results.push({ w, one: printMockCheck(await checkMock(page, sheet), `${w}: one sound playing`) });
    await page.screenshot({ path: path.join(OUT, w === 1440 ? "2-one.png" : "laptop-1024.png") });
    if (w === 1440) {
      await page.locator("[data-ambience-tile]").nth(1).click();
      await page.waitForTimeout(1800);
      results.push({ w, two: printMockCheck(await checkMock(page, sheet), `${w}: two sounds playing`) });
      await page.screenshot({ path: path.join(OUT, "3-two.png") });
    }
    const box = await page.locator(sheet).locator("[data-ambience-tile]").first().boundingBox();
    const panel = await page.evaluate(() => {
      const t = document.querySelector("[data-ambience-tile]");
      let p = t;
      while (p && !p.className?.toString().includes("rounded-3xl")) p = p.parentElement;
      const r = p?.getBoundingClientRect();
      return r && { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), overflowX: document.documentElement.scrollWidth - innerWidth };
    });
    results.push({ w, tile: box && { w: Math.round(box.width), h: Math.round(box.height) }, panel });
    await page.close();
  }
  // A phone, unchanged: three by two, the controls stacked (checked, not sent).
  const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  await phone.goto("http://localhost:3124/bible/john/1", { waitUntil: "load", timeout: 180000 });
  await phone.waitForTimeout(2500);
  await phone.locator('button[aria-label="Ambience"]:visible').first().click();
  await phone.waitForSelector("[data-ambience-tile]");
  await phone.waitForTimeout(900);
  const cols = await phone.evaluate(() => getComputedStyle(document.querySelector("[data-ambience-tile]").parentElement).gridTemplateColumns.split(" ").length);
  await phone.screenshot({ path: path.join(OUT, "phone-390.png") });
  results.push({ phone: { columns: cols } });
} finally {
  await browser.close();
}
fs.writeFileSync(path.join(OUT, "results.json"), JSON.stringify(results, null, 1));
console.log(JSON.stringify(results));
