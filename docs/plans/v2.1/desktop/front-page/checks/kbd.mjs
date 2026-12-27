// kbd.mjs <port> <n>: only the keyboard's walk on a computer, n times: is each thing seen 240 ms after the page has stopped, and if not, how soon?
import { createRequire } from "node:module";
const { chromium } = createRequire(`${process.env.ROOT}/package.json`)("playwright");
const [port, n = "3"] = process.argv.slice(2); const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
for (let k = 0; k < +n; k++) { const c = await b.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: "dark" }); const p = await c.newPage(); await p.goto(`http://localhost:${port}/`, { waitUntil: "load" }); await p.waitForTimeout(800);
  let stops = 0; const late = [];
  for (let i = 0; i < 90; i++) { await p.keyboard.press("Tab"); if (!(await p.evaluate(() => !!document.activeElement?.closest(".path")))) { if (stops) break; continue; } stops++;
    const w = await p.evaluate(async () => { const t = performance.now(), e = document.activeElement; const op = () => { let o = 1; for (let n = e; n && n.nodeType === 1; n = n.parentElement) o *= +getComputedStyle(n).opacity; return o; }; while (op() < 0.99 && performance.now() - t < 3000) await new Promise(requestAnimationFrame); return Math.round(performance.now() - t); }); if (w > 450) late.push(`${await p.evaluate(() => document.activeElement.textContent.trim().slice(0, 26))} ${w} ms`); }
  console.log(stops, "stops; later than 450 ms:", late.join(" | ") || "none"); await c.close(); }
await b.close();
