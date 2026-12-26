// Phones and computers side by side, a short name over each, for his page (which scrolls a wide picture sideways).
//
//   node docs/plans/v2.1/suggestions/notes/15-front-page/joined.mjs <out.webp|jpg> <scale> "<picture>|<name>" ...
//
// Every picture stands as tall as a phone's, so a computer is seen a little smaller than it is (1350 by 844).
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const root = new URL("../../../../../../", import.meta.url);
const require = createRequire(new URL("package.json", root));
const { chromium } = require("playwright");
const sharp = require("sharp");

const [out, scale, ...cells] = process.argv.slice(2);
const data = (file, type) => `data:${type};base64,${readFileSync(file).toString("base64")}`;
const all = await Promise.all(
  cells.map(async (cell) => {
    const [file, name] = cell.split("|");
    const { width, height } = await sharp(file).metadata();
    return { src: data(file, "image/png"), name, wide: Math.round((844 * width) / height), phone: width < height };
  }),
);
const html = `<style>
@font-face{font-family:DM;src:url(${data(new URL("public/invest/fonts/dm-sans-latin.woff2", root), "font/woff2")}) format("woff2");font-weight:100 1000}
*{margin:0;box-sizing:border-box}
body{background:#26262a;font-family:DM;color:#fff;display:inline-flex;gap:40px;padding:34px 40px 40px}
figcaption{font-size:24px;font-weight:600;letter-spacing:-.01em;margin:0 4px 18px;white-space:nowrap}
img{display:block;height:844px;box-shadow:0 0 0 1px rgb(255 255 255/.12)}
</style>${all.map((c) => `<figure><figcaption>${c.name}</figcaption><img style="width:${c.wide}px;border-radius:${c.phone ? 40 : 14}px" src="${c.src}"></figure>`).join("")}`;
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
const page = await browser.newPage({ viewport: { width: all.reduce((w, c) => w + c.wide + 40, 40), height: 980 }, deviceScaleFactor: Number(scale) });
await page.setContent(html);
await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())]));
const shot = sharp(await page.locator("body").screenshot());
await browser.close();
const made = await (out.endsWith(".webp") ? shot.webp({ quality: 90, effort: 6 }) : shot.jpeg({ quality: 90, chromaSubsampling: "4:4:4", mozjpeg: true })).toFile(out);
console.log(out, `${made.width} by ${made.height}, ${Math.round(made.size / 1024)} KB`);
