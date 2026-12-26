// sheet.mjs <out.png> [kinds] : the frames large, at the card's, the tile's and the feed's sizes, on dark and on light.
import fs from "node:fs";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
const require = createRequire("/tmp/claude-0/s/915017191801/scratchpad/wt-54/package.json");
const { chromium } = require("playwright");
const out = process.argv[2];
const { frames, GOLD } = await import(pathToFileURL("/tmp/claude-0/s/915017191801/scratchpad/work-54/art/frames.mjs").href + `?${Date.now()}`);
const only = process.argv[3] ? process.argv[3].split(",") : Object.keys(frames);
const big = Number(process.argv[4] ?? 300);
const face = `data:image/jpeg;base64,${fs.readFileSync("/tmp/claude-0/s/915017191801/scratchpad/work-54/face.jpg").toString("base64")}`;
let k = 0;
function av(kind, size) {
  const id = `f${k++}`;
  const outer = size * 120 / 88, inset = (outer - size) / 2;
  const { defs, art } = frames[kind]({ id, fine: size >= 56 });
  return `<span style="position:relative;display:inline-block;width:${size}px;height:${size}px;margin:${inset + 6}px"><img src="${face}" style="width:100%;height:100%;border-radius:50%;display:block"><svg width="${outer}" height="${outer}" viewBox="0 0 120 120" style="position:absolute;left:${-inset}px;top:${-inset}px;overflow:visible"><defs>
  <linearGradient id="${id}m" x1="0" y1="0" x2="1" y2="1">${GOLD.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient>
  <filter id="${id}s" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="1" stdDeviation="0.9" flood-color="#000" flood-opacity="0.7"/></filter>${defs}</defs>${art}</svg></span>`;
}
const row = (bg) => `<div style="background:${bg};padding:10px;display:flex;flex-wrap:wrap;align-items:center">${only.map((x) => `<div style="display:flex;align-items:center">${av(x, 100)}${av(x, 60)}${av(x, 38)}${av(x, 28)}</div>`).join("")}</div>`;
const html = `<body style="margin:0;background:#101012"><div style="display:flex;flex-wrap:wrap;background:#1c1c1f;padding:20px">${only.map((x) => av(x, big)).join("")}</div>${row("#1c1c1f")}${row("#f7f7f8")}</body>`;
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
const p = await (await b.newContext({ viewport: { width: Number(process.argv[5] ?? 960), height: 400 }, deviceScaleFactor: 2 })).newPage();
await p.setContent(html);
await p.waitForTimeout(300);
await p.screenshot({ path: out, fullPage: true });
await b.close();
console.log("ok", out);
