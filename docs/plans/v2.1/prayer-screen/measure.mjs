#!/usr/bin/env node
// The two figures the plan stands on (README.md beside this), read from a built app's own pages at his phone's measure:
// what the morning prayers cost to lay out, open and move, with the processor four times slower, and how many prayers
// are taller than the screen that would hold one at a time. A copy of the page moves here, not the screen itself.
//
//   node docs/plans/v2.1/prayer-screen/measure.mjs <web>
import fs from "node:fs";
const lib = await import("../sheet-pull/lib.mjs");
const [web] = process.argv.slice(2);
const data = new URL("../../../../data/prayers/", import.meta.url);
const names = (folder) => fs.readdirSync(new URL(`${folder}/`, data)).filter((f) => f.endsWith(".json") && !f.includes(".de.")).map((f) => f.slice(0, -5));
const pages = [...names("rules").map((n) => `/prayers/${n}/`), ...names("hours").map((n) => `/prayers/hours/${n}/`), ...names("akathists").map((n) => `/prayers/akathists/${n}/`)];
const keys = { "purify:chant.ask": "off" };
const b = await lib.launch();

const left = [...pages], rows = [];
await Promise.all([1, 2, 3, 4].map(async () => {
  while (left.length) {
    const at = left.shift();
    const { c, page } = await lib.phone(b, web, { page: at, keys });
    rows.push([at, ...(await page.evaluate(() => {
      const tall = [...document.querySelectorAll("[data-prayer-reader] [data-step]")].map((e) => e.getBoundingClientRect().height);
      const room = innerHeight - 46 - 24 - 56; // the phone's two bars, and the screen's own
      const lines = [...document.querySelectorAll("[data-prayer-reader] [data-line]")].map((e) => Math.round(e.getBoundingClientRect().height));
      return [tall.length, tall.filter((h) => h > room).length, +(Math.max(0, ...tall) / room).toFixed(1), lines];
    }))]);
    await c.close();
  }
}));
for (const [at, n, over, longest] of rows.sort((x, y) => (x[0] < y[0] ? -1 : 1))) console.log(`${at} ${n} prayers, ${over} taller than the screen, the longest ${longest} screens`);
console.log(`all: ${rows.reduce((s, r) => s + r[2], 0)} of ${rows.reduce((s, r) => s + r[1], 0)} taller than the screen`);
const lines = rows.flatMap((r) => r[4]); // B's window for whole words is 324 points (variants/README.md)
console.log(`lines: ${lines.filter((h) => h > 324).length} of ${lines.length} taller than B's window, the tallest ${Math.max(...lines)}, in ${rows.find((r) => r[4].includes(Math.max(...lines)))[0]}`);

const { page, cdp } = await lib.phone(b, web, { page: "/prayers/morning/", scale: 2.8125, keys });
await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
await page.waitForTimeout(500);
console.log("morning, four times slower:", JSON.stringify(await page.evaluate(async () => {
  const src = document.querySelector("[data-prayer-reader]");
  const middle = (l) => +l.sort((x, y) => x - y)[Math.floor(l.length / 2)].toFixed(1);
  const frames = (ms) => new Promise((done) => { const f = [], t0 = performance.now(); let last = t0; const go = () => { const n = performance.now(); f.push(n - last); last = n; if (n - t0 < ms) requestAnimationFrame(go); else done(f.slice(1)); }; requestAnimationFrame(go); });
  const lay = [], open = [];
  let move;
  for (let i = 0; i < 7; i++) {
    const copy = document.createElement("div");
    copy.style.cssText = "position:fixed;inset:0;z-index:70;overflow-y:auto;background:var(--color-night);will-change:transform;contain:layout paint style";
    copy.appendChild(src.cloneNode(true)); document.body.appendChild(copy);
    let t = performance.now(); void copy.scrollHeight; lay.push(performance.now() - t);
    await frames(200);
    copy.style.visibility = "hidden"; await frames(120);
    t = performance.now(); copy.style.visibility = ""; void copy.offsetHeight; open.push(performance.now() - t);
    if (i === 6) {
      const slide = copy.animate([{ transform: "translateY(100%)" }, { transform: "none" }], { duration: 480, easing: "cubic-bezier(0.22,1,0.36,1)", fill: "both" });
      const f = await frames(520); slide.cancel();
      move = { frames: f.length, longest: +Math.max(...f).toFixed(1) };
    }
    copy.remove(); await frames(60);
  }
  return { parts: src.querySelectorAll("*").length, layOut: middle(lay), open: middle(open), move };
})));
await b.close();
