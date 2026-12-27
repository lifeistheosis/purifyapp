// One moment of the page, slowed down and kept large: node moment.mjs <port> <outDir> phone|desk <selector> <how far up the window its top stands, px from the top> <frames> [clip x,y,w,h]
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
const { chromium } = createRequire(import.meta.url)("playwright");
const [port, out, view, sel, top, n = "8", clip] = process.argv.slice(2);
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
const V = view === "phone" ? { width: 390, height: 844 } : { width: 1440, height: 900 };
const b = await chromium.launch({ args: ["--hide-scrollbars"] });
const c = await b.newContext({ viewport: V, deviceScaleFactor: view === "phone" ? 2 : 1, isMobile: view === "phone", hasTouch: view === "phone", colorScheme: "dark", serviceWorkers: "block" });
await c.addInitScript(() => localStorage.setItem("purify.motion.notice", "1"));
const p = await c.newPage();
await p.goto(`http://localhost:${port}/`, { waitUntil: "load" });
await p.waitForTimeout(1500);
const cdp = await c.newCDPSession(p);
await cdp.send("Animation.enable");
// Near it first, so its pictures are here; then to its place in one go, slowed down.
const to = await p.evaluate(([s, t]) => document.querySelector(s).getBoundingClientRect().top + scrollY - t, [sel, Number(top)]);
await p.evaluate(() => scrollTo({ top: 1, behavior: "instant" }));
await p.waitForTimeout(300);
for (let y = 0; y < to - V.height; y += 300) { await p.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y); await p.waitForTimeout(80); }
await p.evaluate((y) => scrollTo({ top: Math.max(1, y), behavior: "instant" }), to - V.height * 0.62);
await p.waitForTimeout(3000);
await cdp.send("Animation.setPlaybackRate", { playbackRate: 0.35 });
await p.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), to);
const t0 = Date.now();
const box = clip ? Object.fromEntries(["x", "y", "width", "height"].map((k, i) => [k, Number(clip.split(",")[i])])) : undefined;
for (let i = 0; i < Number(n); i++) {
  const at = Date.now() - t0;
  await p.screenshot({ path: path.join(out, `${String(i).padStart(2, "0")}-${Math.round(at * 0.35)}ms.png`), clip: box });
  await p.waitForTimeout(150);
}
await b.close();
console.log(fs.readdirSync(out).join(" "));
