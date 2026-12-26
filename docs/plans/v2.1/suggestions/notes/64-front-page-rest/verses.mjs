// verses.mjs <port> [from] [to] [step]   at which widths is a verse of Read lower than a thumb needs?
//   As a phone, and as a window: a window keeps room for its scroll bar (scrollbar-gutter), a phone does not, and the lines
//   break in other places. CSS=<file> tries a change before it is built.
import { createRequire } from "node:module";
import fs from "node:fs";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const [port, from = "320", to = "1100", step = "1"] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
for (const phone of [true, false]) {
const c = await b.newContext({ viewport: { width: 390, height: 844 }, colorScheme: "dark", ...(phone ? { isMobile: true, hasTouch: true, deviceScaleFactor: 3 } : {}) });
const p = await c.newPage();
await p.addInitScript(() => { localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify.motion.notice", "1"); });
await p.goto(`http://localhost:${port}/`, { waitUntil: "load" }); await p.waitForTimeout(1500);
if (process.env.CSS) await p.addStyleTag({ content: fs.readFileSync(process.env.CSS, "utf8") });
await p.evaluate(() => document.fonts.ready);
const low = []; let all = 0;
for (let w = +from; w <= +to; w += +step) {
  await p.setViewportSize({ width: w, height: 844 });
  const h = await p.evaluate(() => [...document.querySelectorAll(".path-verse")].map((e) => Math.round(e.getBoundingClientRect().height * 10) / 10));
  all++;
  const bad = h.map((x, i) => [i + 1, x]).filter(([, x]) => x < 43.5);
  if (bad.length) low.push([w, bad.map(([v, x]) => `v${v} ${x}`).join(", ")]);
}
// said in runs
let run = null; const runs = [];
for (const [w, s] of low) { const k = s; if (run && run.k === k && w === run.b + +step) run.b = w; else runs.push((run = { a: w, b: w, k })); }
console.log(`${phone ? "phone" : "window"}: ${all} widths, ${low.length} with a verse too low`);
for (const r of runs) console.log(`  ${r.a}${r.b > r.a ? `-${r.b}` : ""}: ${r.k}`);
await c.close();
}
await b.close();
