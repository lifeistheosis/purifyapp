// covered.mjs <port> <WxH[m],...> [css]   every link and button of the page's own part: is any part of it under something else?
//   Each is brought to the middle of the window (on a computer its piece is brought in hand first), and 45 points of its box
//   are asked what stands there. A thumb that lands on it must reach it.
import { createRequire } from "node:module";
import fs from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright");
const [port, sizes, css] = process.argv.slice(2);
const UA = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
const b = await chromium.launch({ args: ["--hide-scrollbars"] });
for (const size of sizes.split(",")) {
  const [, w, h, mob] = /^(\d+)x(\d+)(m?)$/.exec(size);
  const c = await b.newContext({ viewport: { width: +w, height: +h }, isMobile: !!mob, hasTouch: !!mob, colorScheme: "dark", ...(mob ? { userAgent: UA } : {}) });
  await c.addInitScript(() => { localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify.motion.notice", "1"); });
  const p = await c.newPage();
  await p.goto(`http://localhost:${port}/`, { waitUntil: "load" });
  if (css) await p.addStyleTag({ content: fs.readFileSync(css, "utf8") });
  for (let y = 0; y < (await p.evaluate(() => document.documentElement.scrollHeight)); y += h * 0.6) { await p.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y); await p.waitForTimeout(160); }
  const n = await p.evaluate(() => { const all = [...document.querySelectorAll(".path a, .path button")].filter((e) => e.offsetParent && getComputedStyle(e).visibility !== "hidden"); all.forEach((e, i) => (e.dataset.n = i)); return all.length; });
  const bad = [];
  let seen = 0;
  for (let i = 0; i < n; i++) {
    await p.evaluate((i) => {
      const e = document.querySelector(`[data-n="${i}"]`), words = innerWidth >= 1024 && e.closest(".path-words");
      const to = words ? e.closest(".path-piece").querySelector("[data-path-thing]") : e;
      const r = to.getBoundingClientRect();
      scrollTo({ top: scrollY + r.top - (words ? 73 : innerHeight / 2 - r.height / 2), behavior: "instant" });
      if (!words) e.scrollIntoView({ block: "center", inline: "center", behavior: "instant" });
    }, i);
    await p.waitForTimeout(words(i) ? 650 : 220);
    const out = await p.evaluate((i) => {
      const e = document.querySelector(`[data-n="${i}"]`);
      const boxes = getComputedStyle(e).display === "inline" ? [...e.getClientRects()] : [e.getBoundingClientRect()];
      let hit = 0, all = 0; const by = {};
      for (const r of boxes) for (let x = 0; x < 9; x++) for (let y = 0; y < 5; y++) {
        const px = r.left + (r.width * (x + 0.5)) / 9, py = r.top + (r.height * (y + 0.5)) / 5;
        if (px < 0 || py < 0 || px >= innerWidth || py >= innerHeight) continue;
        all++;
        const t = document.elementFromPoint(px, py);
        if (t && (e === t || e.contains(t))) hit++; else { const k = t ? `${t.tagName}.${String(t.className?.baseVal ?? t.className).split(" ").slice(0, 2).join(".")}` : "nothing"; by[k] = (by[k] ?? 0) + 1; }
      }
      const r = e.getBoundingClientRect();
      return { name: (e.getAttribute("aria-label") ?? e.textContent).trim().replace(/\s+/g, " ").slice(0, 44), size: `${Math.round(r.width)}x${Math.round(r.height)}`, hit, all, by };
    }, i);
    if (!out.all) continue;
    seen++;
    if (out.hit < out.all) bad.push(out);
  }
  function words() { return +w >= 1024; }
  console.log(`${size}: ${seen} of ${n} links and buttons reached, ${bad.length} with something over a part of them`);
  for (const x of bad) console.log(`   ${x.name} (${x.size}): ${x.hit} of ${x.all} points are its own; the others: ${JSON.stringify(x.by)}`);
  await c.close();
}
await b.close();
