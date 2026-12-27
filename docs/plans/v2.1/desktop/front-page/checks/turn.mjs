// turn.mjs <address>: a phone, Next pressed as soon as it is on the screen with its picture still under the edge: when do the words turn
import { createRequire } from "node:module";
const { chromium } = createRequire(`${process.env.ROOT}/package.json`)("playwright");
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
for (const wait of [300, 1900, 5000]) { const c = await b.newContext({ viewport: { width: 390, height: 796 }, isMobile: true, hasTouch: true, colorScheme: "dark" }); await c.addInitScript(() => { localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify:whatsNewSeen", "99"); });
  const p = await c.newPage(); await p.goto(process.argv[2], { waitUntil: "load" }); await p.waitForTimeout(1500);
  const y = await p.evaluate(() => { const e = document.querySelector(".path-learn button"); const r = e.getBoundingClientRect(); return r.bottom + scrollY - innerHeight + 24; });
  await p.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y); await p.waitForTimeout(wait);
  const say = () => p.evaluate(() => document.querySelector("#path-learn").innerText); const was = await say(), t0 = Date.now(); await p.tap(".path-learn button");
  let ms = null; while (Date.now() - t0 < 6000) { if ((await say()) !== was) { ms = Date.now() - t0; break; } await p.waitForTimeout(40); }
  console.log("pressed", wait, "ms after it came: the words turn after", ms, "ms"); await c.close(); }
await b.close();
