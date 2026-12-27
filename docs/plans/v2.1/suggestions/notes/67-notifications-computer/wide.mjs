// Wide pictures one under another, for a design of a computer's screen:
//   node wide.mjs <out.jpg> "<png>|<name>|<quiet words>|<x,y,w,h in the page's own pixels>" ...
import { readFileSync } from "node:fs"; import { createRequire } from "node:module";
const root = new URL("../../../../../../", import.meta.url).pathname; const { chromium } = createRequire(root + "package.json")("playwright"); const sharp = createRequire(root + "package.json")("sharp");
const [out, ...cells] = process.argv.slice(2);
const data = (f, t) => `data:${t};base64,${readFileSync(f).toString("base64")}`;
const W = Number(process.env.WIDE || 1440), PAGE = Number(process.env.PAGE || 1440);
const html = `<style>@font-face{font-family:DM;src:url(${data(root + "public/invest/fonts/dm-sans-latin.woff2", "font/woff2")}) format("woff2");font-weight:100 1000}
*{margin:0;box-sizing:border-box} body{background:#1b1b1e;font-family:DM;color:#fff;display:inline-flex;flex-direction:column;gap:52px;padding:44px 40px 48px}
figcaption{font-size:34px;font-weight:600;letter-spacing:-.01em;margin:0 2px 20px;white-space:nowrap} figcaption i{font-style:normal;font-weight:450;color:rgb(255 255 255/.62)}
.box{overflow:hidden;box-shadow:0 0 0 1px rgb(255 255 255/.14);border-radius:16px;position:relative}
img{display:block;position:absolute;width:${PAGE}px}</style>${cells.map((c) => { const [f, n, q, r] = c.split("|"); const [x, y, w, h] = r.split(",").map(Number); const z = W / w; return `<figure><figcaption>${n}${q ? ` <i>${q}</i>` : ""}</figcaption><div class="box" style="width:${W}px;height:${Math.round(h * z)}px"><img style="transform-origin:0 0;transform:scale(${z}) translate(${-x}px,${-y}px)" src="${data(f, "image/png")}"></div></figure>`; }).join("")}`;
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] }); const p = await b.newPage({ viewport: { width: W + 80, height: 900 }, deviceScaleFactor: 1.5 });
await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.evaluate(() => Promise.all([...document.images].map((i) => i.decode())));
const made = await sharp(await p.locator("body").screenshot()).jpeg({ quality: 88, mozjpeg: true }).toFile(out); await b.close(); console.log(out, `${made.width} by ${made.height}, ${Math.round(made.size / 1024)} KB`);
