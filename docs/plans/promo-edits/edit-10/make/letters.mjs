// Sets the letters of the film over each frame. node letters.mjs wide|tall [ids]
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { FRAMES } from "./frames.mjs";
const require = createRequire("/home/user/purifyapp/");
const { chromium } = require("playwright");
const S = process.env.STILLS.replace(/\/?$/, "/");
const shape = process.argv[2] || "wide", only = process.argv.slice(3);
const [W, H] = shape === "wide" ? [1920, 1080] : [1080, 1920];
const f = (w, s) => `@font-face{font-family:C;font-weight:${w};font-style:${s};src:url(data:font/woff2;base64,${readFileSync(`${S}font/fontsource-cormorant-garamond-6.0.3/package/files/cormorant-garamond-latin-${w}-${s}.woff2`).toString("base64")})}`;
const fonts = [f(500, "normal"), f(600, "normal"), f(600, "italic"), f(500, "italic")].join("");
const wide = shape === "wide";
const css = `${fonts}*{margin:0;box-sizing:border-box}body{width:${W}px;height:${H}px;position:relative;overflow:hidden;background:#000;color:#fff;font-family:C;-webkit-font-smoothing:antialiased;font-kerning:normal}
img{position:absolute;inset:0;width:100%;height:100%}
.card{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;text-transform:uppercase;text-shadow:0 0 34px rgb(0 0 0/.45),0 2px 10px rgb(0 0 0/.35);padding-bottom:${wide ? 70 : 120}px}
.small{font-style:italic;font-weight:600;font-size:${wide ? 54 : 46}px;line-height:1.16;letter-spacing:.16em;padding-left:.16em}
.main{font-weight:500;line-height:1.02;white-space:nowrap}
.say{position:absolute;left:50%;transform:translateX(-50%);bottom:${wide ? 66 : 330}px;width:${wide ? 1500 : 900}px;text-align:center;font-style:italic;font-weight:600;font-size:${wide ? 60 : 62}px;line-height:1.14;letter-spacing:.012em;text-wrap:balance;text-shadow:0 0 22px rgb(0 0 0/.75),0 2px 6px rgb(0 0 0/.6)}
.creed{font-style:normal;font-weight:500;text-transform:none;font-size:${wide ? 104 : 92}px;line-height:1.16;letter-spacing:.02em}`;
const gap = (c) => (wide ? c.wide : c.tallWide || c.wide) || .12;
const esc = (s) => s.replace(/&/g, "&amp;");
const html = (x) => {
  const bg = `<img src="data:image/png;base64,${readFileSync(`${S}make/${wide ? "base" : "tall"}/${wide ? x.id : x.tallId || x.id}.png`).toString("base64")}">`;
  if (x.say) return bg + `<div class="say">${!wide && x.tallSay ? x.tallSay.map(esc).join("<br>") : esc(x.say)}</div>`;
  const c = x.card, size = Math.round((wide ? 184 : 118) * (c.big || 1) * (wide ? 1 : c.tallBig || 1));
  const main = (wide ? c.main : c.tall || c.main).map((m) => `<div class="main" style="font-size:${size}px;letter-spacing:${gap(c)}em;padding-left:${gap(c)}em">${esc(m)}</div>`).join("");
  return bg + `<div class="card">${c.top.map((t) => `<div class="small">${esc(t)}</div>`).join("")}${c.top.length ? `<div style="height:${wide ? 26 : 22}px"></div>` : ""}${main}${c.foot ? `<div style="height:${wide ? 20 : 18}px"></div>` + (wide ? c.foot : c.tallFoot || c.foot).map((t) => `<div class="small">${esc(t)}</div>`).join("") : ""}${(c.creed || []).map((t) => `<div class="creed">${esc(t)}</div>`).join("")}</div>`;
};
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
for (const x of FRAMES.filter((x) => !only.length || only.includes(x.id))) {
  await p.setContent(`<style>${css}</style>${html(x)}`, { waitUntil: "load" });
  await p.evaluate(() => document.fonts.ready);
  const over = await p.evaluate(() => [...document.querySelectorAll(".main,.small,.say,.creed")].map((e) => { const r = document.createRange(); r.selectNodeContents(e); const q = r.getBoundingClientRect(); return [e.className, Math.round(q.left), Math.round(q.right), Math.round(q.top), Math.round(q.bottom)]; }));
  if (only.length) console.log(x.id, JSON.stringify(over));
  for (const o of over) if (o[1] < 40 || o[2] > W - 40) console.log("WIDE", x.id, o.join(" "));
  await p.screenshot({ path: `${S}make/out/${shape}-${x.id}.png` });
}
await b.close();
