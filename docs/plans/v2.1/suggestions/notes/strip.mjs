// Phone screens side by side, a short name over each: his page scrolls a wide picture sideways.
//
//   node docs/plans/v2.1/suggestions/notes/strip.mjs <out.jpg> <scale> "<png>|<name>" ...
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const root = new URL("../../../../../", import.meta.url);
const require = createRequire(new URL("package.json", root));
const { chromium } = require("playwright");
const sharp = require("sharp");

const [out, scale, ...cells] = process.argv.slice(2);
const data = (file, type) => `data:${type};base64,${readFileSync(file).toString("base64")}`;
const html = `<style>
@font-face{font-family:DM;src:url(${data(new URL("public/invest/fonts/dm-sans-latin.woff2", root), "font/woff2")}) format("woff2");font-weight:100 1000}
*{margin:0;box-sizing:border-box}
body{background:#1b1b1e;font-family:DM;color:#fff;display:inline-flex;gap:30px;padding:34px 34px 38px}
figure{width:390px}
figcaption{font-size:23px;font-weight:600;letter-spacing:-.01em;margin:0 4px 18px;white-space:nowrap}
img{display:block;width:390px;height:844px;border-radius:40px;box-shadow:0 0 0 1px rgb(255 255 255/.12)}
</style>${cells
  .map((cell) => {
    const [file, name] = cell.split("|");
    return `<figure><figcaption>${name}</figcaption><img src="${data(file, "image/png")}"></figure>`;
  })
  .join("")}`;
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
const page = await browser.newPage({ viewport: { width: cells.length * 420 + 38, height: 980 }, deviceScaleFactor: Number(scale) });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
const shot = await page.locator("body").screenshot();
await browser.close();
const made = await sharp(shot).jpeg({ quality: 82, mozjpeg: true }).toFile(out);
console.log(out, `${made.width} by ${made.height}, ${Math.round(made.size / 1024)} KB`);
