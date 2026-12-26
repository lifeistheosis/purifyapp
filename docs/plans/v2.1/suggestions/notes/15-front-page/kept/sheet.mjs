// Pictures side by side, a short name over each, for one ask on his page.
//
//   node docs/plans/v2.1/suggestions/notes/15-front-page/kept/sheet.mjs <out.jpg> <columns> <width of each> <scale> "<png>|<letter>|<name>" ...
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const root = new URL("../../../../../../../", import.meta.url);
const require = createRequire(new URL("package.json", root));
const { chromium } = require("playwright");
const sharp = require("sharp");

const [out, columns, each, scale, ...cells] = process.argv.slice(2);
const data = (file, type) => `data:${type};base64,${readFileSync(file).toString("base64")}`;
const width = Number(each), phone = width < 500, gap = phone ? 32 : 48;
const shown = await Promise.all(cells.map(async (cell) => {
  const [file, letter, name] = cell.split("|");
  const small = await sharp(file).resize({ width: Math.round(width * Number(scale)) }).png().toBuffer();
  return `<figure><figcaption><b>${letter}</b>${name}</figcaption><img src="data:image/png;base64,${small.toString("base64")}"></figure>`;
}));
const html = `<style>
@font-face{font-family:DM;src:url(${data(new URL("public/invest/fonts/dm-sans-latin.woff2", root), "font/woff2")}) format("woff2");font-weight:100 1000}
*{margin:0;box-sizing:border-box}
body{background:#26262a;font-family:DM;color:#fff;display:inline-grid;grid-template-columns:repeat(${columns},${width}px);gap:${gap}px;padding:${gap}px}
figcaption{font-size:${phone ? 24 : 30}px;font-weight:500;letter-spacing:-.01em;margin:0 0 ${phone ? 20 : 24}px;white-space:nowrap;color:rgb(255 255 255/.8);display:flex;align-items:baseline;gap:${phone ? 12 : 16}px}
b{font-size:${phone ? 32 : 40}px;font-weight:700;color:#fff}
img{display:block;width:${width}px;border-radius:${phone ? 40 : 14}px;box-shadow:0 0 0 1px rgb(255 255 255/.14)}
</style>${shown.join("")}`;
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
const page = await browser.newPage({ viewport: { width: Number(columns) * (width + gap) + gap, height: 900 }, deviceScaleFactor: Number(scale) });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
const shot = await page.locator("body").screenshot();
await browser.close();
const made = await sharp(shot).jpeg({ quality: 84, mozjpeg: true }).toFile(out);
console.log(out, `${made.width} by ${made.height}, ${Math.round(made.size / 1024)} KB`);
