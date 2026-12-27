// The note's pictures, from the shots:  node grid.mjs <out.jpg> <columns> <foot|whole> "<png>|<name>|<quiet words>" ...
import { readFileSync } from "node:fs"; import { createRequire } from "node:module";
const root = new URL("../../../../../../", import.meta.url).pathname; const { chromium } = createRequire(root + "package.json")("playwright"); const sharp = createRequire(root + "package.json")("sharp");
const [out, cols, kind, ...cells] = process.argv.slice(2); const FOOT = 168;
const data = (f, t) => `data:${t};base64,${readFileSync(f).toString("base64")}`;
const html = `<style>@font-face{font-family:DM;src:url(${data(root + "public/invest/fonts/dm-sans-latin.woff2", "font/woff2")}) format("woff2");font-weight:100 1000}
*{margin:0;box-sizing:border-box} body{background:#1b1b1e;font-family:DM;color:#fff;display:inline-grid;grid-template-columns:repeat(${cols},390px);gap:${kind === "foot" ? "34px" : "40px"} 30px;padding:30px 28px 34px}
figcaption{font-size:22px;font-weight:600;letter-spacing:-.01em;margin:0 2px 14px;white-space:nowrap} figcaption i{font-style:normal;font-weight:450;color:rgb(255 255 255/.62)}
.box{width:390px;overflow:hidden;box-shadow:0 0 0 1px rgb(255 255 255/.12);position:relative} .whole{height:844px;border-radius:44px} .foot{height:${FOOT}px;border-radius:0 0 40px 40px} .foot img{position:absolute;bottom:0}
img{display:block;width:390px;height:844px}</style>${cells.map((c) => { const [f, n, q] = c.split("|"); return `<figure><figcaption>${n}${q ? ` <i>${q}</i>` : ""}</figcaption><div class="box ${kind}"><img src="${data(f, "image/png")}"></div></figure>`; }).join("")}`;
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] }); const p = await b.newPage({ viewport: { width: cols * 420 + 60, height: 900 }, deviceScaleFactor: 2 });
await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.evaluate(() => Promise.all([...document.images].map((i) => i.decode())));
const made = await sharp(await p.locator("body").screenshot()).jpeg({ quality: 88, mozjpeg: true }).toFile(out); await b.close(); console.log(out, `${made.width} by ${made.height}, ${Math.round(made.size / 1024)} KB`);
