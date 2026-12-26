// rings.mjs <port> <WxH[m],...> [css]   Tab through the page's own part: is each thing's ring whole, or cut by a box it stands in?
//   LOCALE=ar   OUT=<folder> keeps a picture of each one that is cut
import { createRequire } from "node:module";
import fs from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright");
const [port, sizes, css] = process.argv.slice(2);
const b = await chromium.launch({ args: ["--hide-scrollbars"] });
for (const size of sizes.split(",")) {
  const [, w, h, mob] = /^(\d+)x(\d+)(m?)$/.exec(size);
  const c = await b.newContext({ viewport: { width: +w, height: +h }, hasTouch: !!mob, colorScheme: "dark" });
  await c.addCookies([{ name: "purify_locale", value: process.env.LOCALE ?? "en", domain: "localhost", path: "/" }]);
  await c.addInitScript(() => { localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify.motion.notice", "1"); });
  const p = await c.newPage();
  await p.goto(`http://localhost:${port}/`, { waitUntil: "load" });
  if (css) await p.addStyleTag({ content: fs.readFileSync(css, "utf8") });
  for (let y = 0; y < (await p.evaluate(() => document.documentElement.scrollHeight)); y += h * 0.6) { await p.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y); await p.waitForTimeout(160); }
  await p.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  let seen = 0; const bad = [], none = [];
  for (let i = 0; i < 90; i++) {
    await p.keyboard.press("Tab");
    await p.waitForTimeout(260);
    const r = await p.evaluate(() => {
      const e = document.activeElement;
      if (!e?.closest(".path")) return { out: !!e?.closest("footer") };
      const s = getComputedStyle(e), ring = (el, st) => { const r = el.getBoundingClientRect(), o = parseFloat(st.outlineOffset) + parseFloat(st.outlineWidth); return { l: r.left - o, t: r.top - o, r: r.right + o, b: r.bottom + o }; };
      const name = (e.getAttribute("aria-label") ?? e.textContent).trim().replace(/\s+/g, " ").slice(0, 40);
      if (s.outlineStyle === "none" || !parseFloat(s.outlineWidth)) return { name, none: true };
      // A ring may be drawn round a part of the thing (the knot in hand): then it is that one which must be whole.
      const own = getComputedStyle(e, "::before"), mine = own.content !== "none" && own.outlineStyle !== "none" && own.position === "absolute";
      const er = e.getBoundingClientRect(), part = { getBoundingClientRect: () => ({ left: er.left + parseFloat(own.left), top: er.top + parseFloat(own.top), right: er.left + parseFloat(own.left) + parseFloat(own.width), bottom: er.top + parseFloat(own.top) + parseFloat(own.height) }) };
      const box = mine ? ring(part, own) : ring(e, s), cuts = [];
      for (let a = e.parentElement; a && a !== document.documentElement; a = a.parentElement) {
        const as = getComputedStyle(a), ar = a.getBoundingClientRect();
        const x = as.overflowX !== "visible", y = as.overflowY !== "visible";
        const cx = ar.left + a.clientLeft, cy = ar.top + a.clientTop;
        const who = `${a.tagName.toLowerCase()}.${String(a.className).split(" ")[0]}`;
        if (x && box.l < cx - 0.5) cuts.push(`left by ${who} (${Math.round((cx - box.l) * 10) / 10}px)`);
        if (x && box.r > cx + a.clientWidth + 0.5) cuts.push(`right by ${who} (${Math.round((box.r - cx - a.clientWidth) * 10) / 10}px)`);
        if (y && box.t < cy - 0.5) cuts.push(`top by ${who} (${Math.round((cy - box.t) * 10) / 10}px)`);
        if (y && box.b > cy + a.clientHeight + 0.5) cuts.push(`bottom by ${who} (${Math.round((box.b - cy - a.clientHeight) * 10) / 10}px)`);
      }
      return { name, tag: e.tagName.toLowerCase(), cuts, inView: box.t >= 0 && box.b <= innerHeight, y: Math.round(box.t) };
    });
    if (r.out) break;
    if (!r.name && !r.none) continue;
    seen++;
    if (r.none) none.push(r.name);
    else if (r.cuts.length || !r.inView) { bad.push(r); if (process.env.OUT) { fs.mkdirSync(process.env.OUT, { recursive: true }); await p.screenshot({ path: `${process.env.OUT}/${size}-${seen}.png` }); } }
  }
  console.log(`${size}: ${seen} things reached with Tab; ${none.length} with no ring${none.length ? ` (${none.join(", ")})` : ""}; ${bad.length} whose ring is cut or out of the window`);
  for (const x of bad) console.log(`   ${x.tag} "${x.name}"${x.inView ? "" : ` out of the window (top ${x.y})`}: ${x.cuts.join("; ")}`);
  await c.close();
}
await b.close();
