// Suggestions round 10, item 3: the saints list after the first screen of cards, in the three forms drawn for his
// pick (his "maybe", 2026-12-18: "Let's do variant design, so we have multiple options"): rows, a wall of icons, A to Z.
//
// Drawn from the app itself, nothing by hand: the branch with the change held in ./held-forms.patch applied, served by
// `next dev`, opened as a new reader opens it, at 390 by 844 (a phone) and 1280 by 800 (a computer). Stills: where the
// cards end and the rows begin, and a screen of rows. checkMock runs on the rows.
//
//   node docs/plans/v2.1/suggestions/round-10/draw-forms.mjs <folder> <http://localhost:3123> <rows|wall|index>
// (SaintsBrowser's LIST_FORM set to the form first: the held patch carries all three.)
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

import { checkMock, printMockCheck } from "../../../../../scripts/mock-check.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const OUT = path.resolve(process.argv[2] ?? "rows-stills");
const FORM = process.argv[4] ?? "rows";
const BASE = process.argv[3] ?? "http://localhost:3123";
fs.mkdirSync(OUT, { recursive: true });
const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
let ok = true;

for (const [name, width, height, mobile] of [["phone", 390, 844, true], ["computer", 1280, 800, false]]) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: mobile, hasTouch: mobile });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/saints`, { waitUntil: "domcontentloaded", timeout: 300000 });
  await page.locator("[data-saint-rows]").first().waitFor({ timeout: 120000 });
  await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
  await page.waitForTimeout(4000);
  // Where the cards end and the rows begin.
  const rows = page.locator("[data-saint-rows]").first();
  const top = await rows.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
  await page.evaluate((y) => window.scrollTo(0, y - 460), top);
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(OUT, `${FORM}-${name}-start.png`) });
  // A screen of rows.
  await page.evaluate((y) => window.scrollTo(0, y + 900), top);
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(OUT, `${FORM}-${name}-list.png`) });
  const counts = await page.evaluate(() => ({ cards: document.querySelectorAll(".cv-card").length, rows: document.querySelectorAll("[data-saint-row]").length, height: document.documentElement.scrollHeight }));
  console.log(name, JSON.stringify(counts));
  if (!printMockCheck(await checkMock(page, "[data-saint-rows]", { pixels: true }), `${width}: the saints' list as ${FORM}`)) ok = false;
  await ctx.close();
}
await browser.close();
console.log(ok ? "every part drawn passed checkMock" : "a part drawn failed checkMock");
process.exit(ok ? 0 : 1);
