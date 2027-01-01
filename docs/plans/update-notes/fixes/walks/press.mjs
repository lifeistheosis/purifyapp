// N19: every thing that can be pressed on a screen, held for a fifth of a second: what changed, and whether it changed outside the thing's own rounded shape.
//   press.mjs <label> <path> [...]: a sheet of pairs (at rest, pressed), and a list of what changed in its box's corners
import { launch, reader, TAG, FX, sleep, sharp } from "./lib.mjs"; import { go } from "/home/user/checks/app.mjs"; import fs from "node:fs";
const [label, ...paths] = process.argv.slice(2); const b = await launch(); const a = await reader(b, "/", { wait: 300, reduce: false, store: process.env.THEME ? { "purify.readerPrefs": JSON.stringify({ mode: process.env.THEME }) } : {} }); const cells = [];
const raw = async (buf) => sharp(buf).removeAlpha().raw().toBuffer({ resolveWithObject: true });
for (const p of paths) { await go(a.page, p); await sleep(1500); await a.page.evaluate(() => { for (const n of ["click", "dragstart"]) window.addEventListener(n, (e) => { e.preventDefault(); e.stopImmediatePropagation(); }, true); });
  const seen = new Set();
  for (let k = 0; k < (+process.env.SCREENS || 2); k++) {
    const list = await a.page.evaluate(() => { const ok = (e) => { const r = e.getBoundingClientRect(); if (r.width < 20 || r.height < 16 || r.top < 110 || r.bottom > innerHeight - 110 || r.left < 0 || r.right > innerWidth) return false; const t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return t && (e === t || e.contains(t)); };
      return [...document.querySelectorAll("a[href], button, [role=button], summary, label, [data-row]")].filter(ok).map((e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, tag: e.tagName, cls: String(e.className.baseVal ?? e.className).slice(0, 400), name: (e.getAttribute("aria-label") || e.textContent || "").trim().slice(0, 26) }; }); });
    for (const q of list) { const id = q.cls + q.tag + Math.round(q.w) + "x" + Math.round(q.h); if (seen.has(id)) continue; seen.add(id);
      const m = 8, clip = { x: Math.max(0, q.x - m), y: Math.max(0, q.y - m), width: Math.min(434, q.w + 2 * m), height: q.h + 2 * m };
      const before = await a.page.screenshot({ clip, scale: "css" }); await a.page.mouse.move(q.x + q.w / 2, q.y + q.h / 2); await a.page.mouse.down(); await sleep(260); const during = await a.page.screenshot({ clip, scale: "css" });
      await a.page.mouse.move(2, 2); await a.page.mouse.up(); await sleep(140);
      const A = await raw(before), B = await raw(during); let n = 0, out = 0; const W = A.info.width, H = A.info.height; const edge = [[m + 2, m + 2], [W - m - 3, m + 2], [m + 2, H - m - 3], [W - m - 3, H - m - 3]]; const d = (x, y) => { const i = (y * W + x) * 3; return Math.max(...[0, 1, 2].map((c) => Math.abs(A.data[i + c] - B.data[i + c]))); };
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d(x, y) > 2) n++; const corners = edge.map(([x, y]) => (x >= 0 && y >= 0 && x < W && y < H ? d(x, y) : 0)); out = Math.max(...corners);
      cells.push({ p, q, before, during, share: n / (W * H), corners, press: /press-card/.test(q.cls) ? "card" : /tap-press/.test(q.cls) ? "tap" : "-" }); }
    await a.page.evaluate(() => scrollBy({ top: 640, behavior: "instant" })); await sleep(400); }
}
for (const c of cells) console.log(`${c.p} ${c.q.tag} ${c.press} "${c.q.name}" ${Math.round(c.q.w)}x${Math.round(c.q.h)} changed ${(c.share * 100).toFixed(0)}% corners ${c.corners.join(",")}`);
// The sheet: each pair side by side, 2x contrast is not touched.
const W = 210, rows = Math.ceil(cells.length / 4); const comp = []; let y = 0, x = 0, tall = 0; for (const c of cells) { for (const [i, f] of [[0, c.before], [1, c.during]]) { const im = await sharp(f).resize({ width: W, height: 150, fit: "inside" }).png().toBuffer({ resolveWithObject: true }); comp.push({ input: im.data, left: x + i * (W + 4), top: y }); tall = Math.max(tall, im.info.height); } x += 2 * W + 20; if (x > 1700) { x = 0; y += tall + 10; tall = 0; } }
await sharp({ create: { width: 1780, height: y + tall + 10, channels: 3, background: "#803030" } }).composite(comp).png().toFile(`${FX}/${TAG}-press-${label}.png`); await b.close();
