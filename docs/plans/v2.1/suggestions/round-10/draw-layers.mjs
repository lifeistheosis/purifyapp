// The Saints page in three layers, drawn for his yes (his word, 2026-12-18, 21:31 UTC: "I also want sections where you
// could scroll left to right. So think of like the first 3 sections that's going to show up in the top. There's going to
// be one big one. There's going to be rows. And then there's going to be like the vertical that just keeps going down.").
//
// Drawn from the app itself, nothing by hand: the branch with ./held-layers.patch applied, served by `next dev`, at 390
// by 844 and 1280 by 800. Stills: the big card, the two rows that scroll sideways (the week, then the kinds) and where
// the long list begins. checkMock runs on the week's row, the kinds' row and the long list.
//
//   node docs/plans/v2.1/suggestions/round-10/draw-layers.mjs <folder> [http://localhost:3123]
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

import { checkMock, printMockCheck } from "../../../../../scripts/mock-check.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const OUT = path.resolve(process.argv[2] ?? "layers-stills");
const BASE = process.argv[3] ?? "http://localhost:3123";
fs.mkdirSync(OUT, { recursive: true });
const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
let ok = true;

for (const [name, width, height, mobile] of [["phone", 390, 844, true], ["computer", 1280, 800, false]]) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: mobile, hasTouch: mobile });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/saints`, { waitUntil: "domcontentloaded", timeout: 300000 });
  await page.locator("[data-saints-week]").first().waitFor({ timeout: 120000 });
  await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
  await page.waitForTimeout(4000);
  const at = async (sel, off) => {
    const y = await page.locator(sel).first().evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    await page.evaluate((v) => window.scrollTo(0, v), Math.max(0, y - off));
    await page.waitForTimeout(1500);
  };
  await at("[data-saints-today]", 90);
  await page.screenshot({ path: path.join(OUT, `layers-${name}-1-top.png`) });
  await at("[data-saints-week]", 120);
  await page.screenshot({ path: path.join(OUT, `layers-${name}-2-shelves.png`) });
  await at("[data-saint-rows]", 380);
  await page.screenshot({ path: path.join(OUT, `layers-${name}-3-list.png`) });
  if (!printMockCheck(await checkMock(page, "[data-saints-week]", { pixels: true }), `${width}: the week's shelf`)) ok = false;
  if (!printMockCheck(await checkMock(page, "[data-kind-shelf]", { pixels: true }), `${width}: the kinds' shelf`)) ok = false;
  if (!printMockCheck(await checkMock(page, "[data-saint-rows]", { pixels: true }), `${width}: the long list`)) ok = false;
  await ctx.close();
}
await browser.close();
console.log(ok ? "every part drawn passed checkMock" : "a part drawn failed checkMock");
process.exit(ok ? 0 : 1);
