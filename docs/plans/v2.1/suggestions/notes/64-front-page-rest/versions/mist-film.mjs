// mist-film.mjs <port> <outDir> : eight seconds of the opening in real time; how many pictures a second, and a frame of each second
import { createRequire } from "node:module"; import fs from "node:fs";
const { chromium } = createRequire(`${process.env.ROOT ?? process.cwd()}/package.json`)("playwright");
const [port, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
for (const [kind, V, dpr] of [["phone", { width: 390, height: 844 }, 2], ["desk", { width: 1440, height: 900 }, 1]]) {
  const c = await b.newContext({ viewport: V, deviceScaleFactor: dpr, isMobile: kind === "phone", hasTouch: kind === "phone", colorScheme: "dark" });
  await c.addInitScript(() => { localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify:whatsNewSeen", "99"); localStorage.setItem("purify:tour", JSON.stringify({ "2.0": "finished" })); localStorage.setItem("purify.motion.notice", "1"); });
  const p = await c.newPage(); await p.goto(`http://localhost:${port}/`, { waitUntil: "load" });
  await p.waitForSelector(".mist-hero-mist[data-on]", { timeout: 20000, state: "attached" }); await p.waitForTimeout(3000);
  const s = await p.evaluate(() => new Promise((done) => { const at = []; const t0 = performance.now(); const e = document.querySelector('[data-layer="near-a"]'); const x0 = new DOMMatrix(getComputedStyle(e).transform).m41; const f = (t) => { at.push(t); if (t - t0 < 8000) requestAnimationFrame(f); else { const g = at.slice(1).map((v, i) => v - at[i]).sort((a, b) => a - b); done({ fps: (at.length / ((at.at(-1) - at[0]) / 1000)).toFixed(1), longest: g.at(-1).toFixed(1), went: Math.abs(new DOMMatrix(getComputedStyle(e).transform).m41 - x0).toFixed(1) }); } }; requestAnimationFrame(f); }));
  console.log(kind, s);
  await c.close();
}
await b.close();
