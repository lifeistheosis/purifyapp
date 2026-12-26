// back.mjs <port> <WxH[m],...> [css]   From the foot, Shift+Tab up through the page's part: is anything reached under the top bar, or out of the window?
import { createRequire } from "node:module";
import fs from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright");
const [port, sizes, css] = process.argv.slice(2);
const b = await chromium.launch({ args: ["--hide-scrollbars"] });
for (const size of sizes.split(",")) {
  const [, w, h, mob] = /^(\d+)x(\d+)(m?)$/.exec(size);
  const c = await b.newContext({ viewport: { width: +w, height: +h }, hasTouch: !!mob, colorScheme: "dark" });
  await c.addInitScript(() => { localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify.motion.notice", "1"); });
  const p = await c.newPage();
  await p.goto(`http://localhost:${port}/`, { waitUntil: "load" });
  if (css) await p.addStyleTag({ content: fs.readFileSync(css, "utf8") });
  for (let y = 0; y < (await p.evaluate(() => document.documentElement.scrollHeight)); y += h * 0.6) { await p.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y); await p.waitForTimeout(160); }
  await p.evaluate(() => { const f = [...document.querySelectorAll("footer a, footer button")].find((e) => e.offsetParent); f.focus({ preventScroll: false }); });
  await p.waitForTimeout(400);
  let seen = 0; const bad = [];
  for (let i = 0; i < 90; i++) {
    await p.keyboard.press("Shift+Tab");
    await p.waitForTimeout(700);
    const r = await p.evaluate(() => {
      const e = document.activeElement;
      if (!e?.closest(".path")) return { out: true };
      const r = e.getBoundingClientRect(), o = getComputedStyle(e), k = parseFloat(o.outlineOffset) + parseFloat(o.outlineWidth);
      return { name: (e.getAttribute("aria-label") ?? e.textContent).trim().replace(/\s+/g, " ").slice(0, 40), top: Math.round(r.top - k), bottom: Math.round(r.bottom + k), high: innerHeight, shown: +getComputedStyle(e.closest("[data-at]") ?? e).opacity };
    });
    if (r.out) { if (seen) break; continue; }
    seen++;
    if (r.top < 73 || r.bottom > r.high || r.shown < 1) bad.push(r);
  }
  console.log(`${size}: ${seen} things on the way back; ${bad.length} under the bar, out of the window or not shown`);
  for (const x of bad) console.log(`   "${x.name}": from ${x.top} to ${x.bottom} of ${x.high}${x.shown < 1 ? `, shown ${x.shown}` : ""}`);
  await c.close();
}
await b.close();
