// wall.mjs <port> [css]   the wall of saints by the keyboard, at many windows: is each face it comes to seen, and does the wall stay where it is?
//   A face counts as seen when a fifth of its width and a third of its height stand inside the wall and the window.
import { createRequire } from "node:module";
import fs from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright");
const [port, css] = process.argv.slice(2);
const b = await chromium.launch({ args: ["--hide-scrollbars"] });
const c = await b.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: "dark" });
await c.addInitScript(() => { localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify.motion.notice", "1"); });
const p = await c.newPage();
await p.goto(`http://localhost:${port}/`, { waitUntil: "load" });
if (css) await p.addStyleTag({ content: fs.readFileSync(css, "utf8") });
await p.mouse.wheel(0, 400); await p.waitForTimeout(800);
let windows = 0, bad = [];
const cols = {};
for (const h of [600, 640, 700, 768, 800, 900, 1000, 1080, 1200, 1440]) {
  for (let w = 1024; w <= 2560; w += w < 1500 ? 24 : 80) {
    await p.setViewportSize({ width: w, height: h });
    await p.evaluate(() => document.querySelector(".path-wall").scrollIntoView({ block: "center", behavior: "instant" }));
    await p.waitForTimeout(40);
    const r = await p.evaluate(() => {
      const wall = document.querySelector(".path-wall"), box = wall.getBoundingClientRect();
      const out = [], faces = [...wall.querySelectorAll("[data-saint]")].filter((f) => f.offsetWidth);
      for (const f of faces) {
        f.focus();
        const a = f.getBoundingClientRect(), now = wall.getBoundingClientRect();
        const wide = Math.min(a.right, now.right, innerWidth) - Math.max(a.left, now.left, 0), high = Math.min(a.bottom, now.bottom) - Math.max(a.top, now.top);
        if (wide < a.width / 5 || high < a.height / 3) out.push(`${f.getAttribute("aria-label")} ${Math.round((wide / a.width) * 100)}% wide, ${Math.round((high / a.height) * 100)}% high`);
        if (wall.scrollTop || wall.scrollLeft) out.push(`shifted ${wall.scrollLeft} ${wall.scrollTop}`);
      }
      const last = [...wall.children].filter((u) => u.offsetWidth).pop().getBoundingClientRect();
      return { out, columns: [...wall.children].filter((u) => u.offsetWidth).length, gap: Math.round(Math.min(box.right, innerWidth) - last.right), ratio: (box.width / box.height).toFixed(3) };
    });
    windows++;
    cols[r.columns] = (cols[r.columns] ?? 0) + 1;
    if (r.out.length || r.gap > 40) bad.push(`${w}x${h} (${r.ratio}, ${r.columns} columns, ends ${r.gap}px before the edge): ${r.out.slice(0, 3).join("; ")}`);
  }
}
console.log(`${windows} windows; columns shown: ${JSON.stringify(cols)}; ${bad.length} with a face that is not seen, a wall that shifts, or an empty edge`);
for (const x of bad.slice(0, 24)) console.log("  " + x);
await b.close();
