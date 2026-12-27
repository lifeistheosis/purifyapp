// Does anything take the scroll back to the top after a visitor has begun to scroll?  jump.mjs <port> <w>x<h>[m]
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const [port, size] = process.argv.slice(2);
const [, w, h, mob] = /^(\d+)x(\d+)(m?)$/.exec(size);
const b = await chromium.launch();
for (const wait of [0, 300, 900, 1500]) {
  const c = await b.newContext({ viewport: { width: +w, height: +h }, isMobile: !!mob, hasTouch: !!mob });
  await c.addInitScript(() => {
    localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify:whatsNewSeen", "99"); localStorage.setItem("purify:tour", JSON.stringify({ "2.0": "finished" })); localStorage.setItem("purify.motion.notice", "1");
    window.__s = [];
    const to = window.scrollTo.bind(window);
    window.scrollTo = (...a) => { window.__s.push([Math.round(performance.now()), JSON.stringify(a), (new Error().stack || "").split("\n").slice(2, 6).join(" | ").slice(0, 500)]); return to(...a); };
  });
  const p = await c.newPage();
  await p.goto(`http://localhost:${port}/`, { waitUntil: "load", timeout: 60000 });
  await p.waitForTimeout(wait);
  await p.evaluate(() => { document.scrollingElement.scrollTop = 1500; });
  await p.waitForTimeout(2200);
  console.log(size, "after", wait, "ms → scrollY", await p.evaluate(() => Math.round(scrollY)), JSON.stringify(await p.evaluate(() => window.__s)).slice(0, 900));
  await c.close();
}
await b.close();
