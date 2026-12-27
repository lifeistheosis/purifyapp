// learn-look.mjs <outDir> : "Learn." with the icons over it, on a computer and a phone, and after each "Next"
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const [out, look = "5"] = process.argv.slice(2);
const b = await chromium.launch({ args: ["--hide-scrollbars"] });
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: w < 700, hasTouch: w < 700, colorScheme: "dark", locale: "en-US" });
  await c.addCookies([["look", look], ["stores", "5:100,5:100,2027-01-18"]].map(([name, value]) => ({ name, value, url: "http://localhost:3127" })));
  await c.addInitScript(() => { localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify:whatsNewSeen", "99"); localStorage.setItem("purify:tour", JSON.stringify({ "2.0": "finished" })); localStorage.setItem("purify.motion.notice", "1"); });
  const p = await c.newPage(); p.on("pageerror", (e) => console.log("page error", String(e).slice(0, 200)));
  await p.goto("http://localhost:3127/", { waitUntil: "load", timeout: 180000 });
  await p.addStyleTag({ content: 'nextjs-portal{display:none!important} html{scroll-behavior:auto!important}' });
  await p.waitForTimeout(900);
  const y = await p.evaluate((d) => { const s = document.querySelector('[aria-labelledby="path-learn"]'); const e = d ? s.querySelector("[data-path-thing]") : s; return Math.round(e.getBoundingClientRect().top + scrollY) - 73; }, w >= 1024);
  for (const d of [600, 300, 0]) { await p.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y - d); await p.waitForTimeout(500); }
  await p.waitForTimeout(1600);
  await p.screenshot({ path: `${out}/learn-${w}-0.png` });
  for (const i of [1, 2, 3]) { await p.locator('[aria-labelledby="path-learn"] button').click(); await p.waitForTimeout(2200); const s = await p.evaluate(() => { const e = [...document.querySelectorAll(".path-icon")]; return e.map((x) => (x.dataset.shown !== undefined ? "[" + x.currentSrc.split("/").slice(-1)[0] + "]" : "-")).join(" "); }); console.log(w, i, s, "scroll", await p.evaluate((y) => Math.round(scrollY) - y, y)); if (i === 3) await p.screenshot({ path: `${out}/learn-${w}-3.png` }); }
  await c.close();
}
await b.close();
