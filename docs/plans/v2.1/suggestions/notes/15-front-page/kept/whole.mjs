// A design's whole page, from its first screen to the foot, with the phones as they stand once they have risen.
//
//   node docs/plans/v2.1/suggestions/notes/15-front-page/kept/whole.mjs <port> <out.jpg> <a|b|c|d> <desk|phone> <width of the picture>
import { createRequire } from "node:module";

import { KINDS, open } from "../../shoot.mjs";

const require = createRequire(new URL("../../../../../../../package.json", import.meta.url));
const { chromium } = require("playwright");
const sharp = require("sharp");
const [port, out, design, kind, width] = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
const { page } = await open(browser, port, { kind, path: `/?front=${design}`, day: "2027-01-25", time: "09:20" }, { deviceScaleFactor: kind === "desk" ? 1.5 : 2 });
const tall = await page.evaluate(() => document.documentElement.scrollHeight);
for (let y = 0; y < tall; y += KINDS[kind].viewport.height * 0.8) {
  await page.evaluate((v) => window.scrollTo(0, v), y);
  await page.waitForTimeout(150);
}
await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(500);
await page.evaluate(() => {
  // The closing phones follow the scroll, and a whole page is photographed from its top: they are set where they end.
  const [first, ...rest] = document.querySelectorAll('main section [style*="--p"]');
  for (const el of [first, ...rest]) if (el.getBoundingClientRect().top > innerHeight) el.style.setProperty("--p", "1");
  // The round arrow belongs to the window, not to the page.
  for (const el of document.querySelectorAll("button")) if (getComputedStyle(el).position === "fixed" || getComputedStyle(el.parentElement).position === "fixed") el.style.visibility = "hidden";
});
await page.waitForTimeout(700);
const made = await sharp(await page.screenshot({ fullPage: true })).resize({ width: Number(width) }).jpeg({ quality: 82, mozjpeg: true }).toFile(out);
await browser.close();
console.log(out, `${made.width} by ${made.height}, ${Math.round(made.size / 1024)} KB, the page is ${tall} tall`);
