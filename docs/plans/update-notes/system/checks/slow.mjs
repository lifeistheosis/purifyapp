// Older than scripts/slow-phone.mjs, which every chat uses now (with checks/reader.mjs for the made-up reader): this one reads each scroll too heavy.
// slow.mjs <label> <address> <look,...> (APP_OUT: the export to open) : the page opened and swept by a finger with the processor slowed six times, as on an older Android phone.
// Says, for each look: how long until the picture stands, how long the browser was busy, and the frames of the sweep (half of them, the slowest in twenty, the worst).
// This machine has no graphics chip, so every pixel is painted by the slowed processor: the numbers are heavier than a phone's, and only compare one build with another.
import { launch, openApp, sleep } from "./lib.mjs"; const [label, to = "/", looks = "default"] = process.argv.slice(2);
const b = await launch(); const q = (a, p) => a[Math.min(a.length - 1, Math.floor(a.length * p))];
for (const look of looks.split(",")) { const rows = [];
  for (let run = 0; run < 3; run++) {
    const a = await openApp(b, to, { look, scale: 2, wait: 2600 }); await a.cdp.send("Emulation.setCPUThrottlingRate", { rate: 6 });
    await a.page.evaluate(() => { window.__f = []; window.__b = 0; new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.__b += e.duration))).observe({ entryTypes: ["longtask"] }); let t = performance.now(); const go = (n) => { window.__f.push(n - t); t = n; window.__go = requestAnimationFrame(go); }; requestAnimationFrame(go); });
    await sleep(200); await a.page.evaluate(() => (window.__f.length = 0));
    for (const d of [-900, -900, 900]) await a.cdp.send("Input.synthesizeScrollGesture", { x: 217, y: 620, yDistance: d, speed: 1400, gestureSourceType: "touch" });
    const r = await a.page.evaluate(() => { cancelAnimationFrame(window.__go); return { f: window.__f, b: window.__b }; }); const f = r.f.sort((x, y) => x - y); rows.push({ half: q(f, 0.5), slow: q(f, 0.95), worst: f.at(-1), late: f.filter((v) => v > 34).length / f.length, busy: r.b }); await a.ctx.close();
  }
  rows.sort((x, y) => x.slow - y.slow); const m = rows[1]; console.log(`${label.padEnd(7)} ${to.padEnd(12)} ${look.padEnd(10)} half ${m.half.toFixed(0)} ms, 1 in 20 over ${m.slow.toFixed(0)}, worst ${m.worst.toFixed(0)}, late ${Math.round(100 * m.late)}%, busy ${Math.round(m.busy)} ms`);
}
await b.close();
