// fps.mjs <port> <runs> <name>=<css> ...: only the pictures a second of the first way down, a computer four times slower, without tracing
import { createRequire } from "node:module";
const { chromium } = createRequire(`${process.env.ROOT}/package.json`)("playwright");
const [port, runs, ...sets] = process.argv.slice(2); const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
const got = {}; for (let k = 0; k < +runs; k++) for (const set of sets) { const [name] = set.split("=", 1), css = set.slice(name.length + 1); const c = await b.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: "dark" });
  await c.addInitScript(() => { localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify:whatsNewSeen", "99"); }); const p = await c.newPage(), s = await c.newCDPSession(p); await p.goto(`http://localhost:${port}/`, { waitUntil: "load" }); if (css) await p.addStyleTag({ content: css }); await p.waitForTimeout(2000); await s.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const reach = await p.evaluate(() => { const g = (window.__g = []); let l = 0; const f = (t) => { if (l) g.push(t - l); l = t; if (!window.__s) requestAnimationFrame(f); }; requestAnimationFrame(f); return document.documentElement.scrollHeight - innerHeight; });
  await s.send("Input.synthesizeScrollGesture", { x: 720, y: 450, yDistance: -reach, speed: 1500, gestureSourceType: "mouse", preventFling: true }); const g = await p.evaluate(() => ((window.__s = 1), window.__g)); (got[name] ??= []).push(Math.round(1000 * g.length / g.reduce((a, b) => a + b))); await c.close(); }
for (const [n, v] of Object.entries(got)) console.log(n.padEnd(26), v.join(" ")); await b.close();
