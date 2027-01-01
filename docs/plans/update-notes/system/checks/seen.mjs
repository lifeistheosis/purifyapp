// seen.mjs <out.json> <screens,...|all> : every word of a screen in all 22 looks, read from the screen's own pixels at his phone's sharpness.
// The ground is the colour most of the word's box has; the ink is the strongest pixel of its letters. So a fade over the words, a share of opacity, a picture under
// them or a piece laid over them all count, which no sum of styles sees. Small words need 4.5, large ones (24 px, or 18.66 in bold) 3.
// It also keeps each piece's own ground in every look, so a piece that never changes with the look is found by name.
// A screen is opened once and its look is changed on the settled page, with every transition off.
import fs from "node:fs"; import { createRequire } from "node:module"; import { launch, openApp, TREE } from "./lib.mjs"; import { SCREENS } from "./screens.mjs";
const sharp = createRequire(`${TREE}/package.json`)("sharp");
const { EVERY } = await import(`${TREE}/scripts/mock-check.mjs`);
const [file, which = "all"] = process.argv.slice(2);
const lin = Array.from({ length: 256 }, (_, v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
const wear = (w) => { const r = document.documentElement; w.mode ? r.setAttribute("data-reading-mode", w.mode) : r.removeAttribute("data-reading-mode"); w.look ? r.setAttribute("data-look", w.look) : r.removeAttribute("data-look"); window.dispatchEvent(new Event("resize")); };
const read = () => {
  const where = (e) => { const c = []; for (let p = e; p && p !== document.body && c.length < 3; p = p.parentElement) { const k = (typeof p.className === "string" ? p.className : p.className?.baseVal ?? "").split(/\s+/).filter((x) => /^(tf-|lm-|set-|tile-|lit-|plus-|profile-|road-|chant-|you-|pick-|week-|streak|bf-|day-|look-|ui-)/.test(x))[0]; const d = [...p.attributes].find((a) => a.name.startsWith("data-") && !/state|motion|arrived|nextjs|slot/.test(a.name)); if (k || d) c.push(k ? `.${k}` : `[${d.name}]`); } return c.join(" < "); };
  // The piece that floats over the page which an element stands in (a bar, a sheet), and how much of it is shown at all.
  const memo = new Map(); const floats = (e) => { if (memo.has(e)) return memo.get(e); let p = e, f = null; while (p && p !== document.body) { const k = getComputedStyle(p).position; if (k === "fixed" || k === "sticky") { f = p; break; } p = p.parentElement; } memo.set(e, f); return f; };
  const shown = (e) => { let o = 1; for (let p = e; p && p !== document.documentElement; p = p.parentElement) o *= parseFloat(getComputedStyle(p).opacity); return o; };
  const words = []; const W = innerWidth, H = innerHeight; const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
  while ((n = walk.nextNode())) {
    if (!n.nodeValue.trim()) continue; const e = n.parentElement; if (!e || e.closest(".sr-only, script, style, noscript, .set-mode-canvas")) continue; const s = getComputedStyle(e); if (s.visibility !== "visible" || s.display === "none" || !e.checkVisibility()) continue;
    const re = /\S+/g; let m; while ((m = re.exec(n.nodeValue))) {
      const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); const q = r.getBoundingClientRect(); if (q.width < 3 || q.height < 6 || q.left < 0 || q.right > W || q.top < 0 || q.bottom > H) continue;
      let cut = false; for (let p = e; p && p !== document.body; p = p.parentElement) { const ps = getComputedStyle(p); if (/(hidden|clip|auto|scroll)/.test(ps.overflowX + ps.overflowY)) { const b = p.getBoundingClientRect(); if (q.right > b.right + 1 || q.left < b.left - 1 || q.bottom > b.bottom + 1 || q.top < b.top - 1) { cut = true; break; } } } if (cut) continue;
      const hit = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); if (!hit) continue; if (!(e === hit || e.contains(hit) || hit.contains(e)) && floats(hit) !== floats(e)) continue; if (shown(e) < 0.05) continue;
      const px = parseFloat(s.fontSize), b = parseInt(s.fontWeight, 10); words.push({ w: m[0].slice(0, 24), line: e.textContent.replace(/\s+/g, " ").trim().slice(0, 60), x: q.left, y: q.top, r: q.right, b: q.bottom, px, large: px >= 24 || (px >= 18.66 && b >= 700), at: where(e) });
    }
  }
  const grounds = []; const cv = document.createElement("canvas"); cv.width = cv.height = 1; const cx = cv.getContext("2d", { willReadFrequently: true });
  const alpha = (c) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); return cx.getImageData(0, 0, 1, 1).data; };
  for (const e of document.body.querySelectorAll("*")) { if (e.closest(".set-mode-canvas")) continue; const q = e.getBoundingClientRect(); if (q.width < 20 || q.height < 20 || q.bottom < 0 || q.top > H || q.right < 0 || q.left > W) continue; const s = getComputedStyle(e); if (s.visibility !== "visible") continue; const im = s.backgroundImage; const c = alpha(s.backgroundColor); const paints = (im && im !== "none" && !/url\(/.test(im)) || c[3] > 120; if (!paints) continue; e.__k ??= `g${(window.__g = (window.__g ?? 0) + 1)}`; grounds.push({ k: e.__k, at: where(e) || (typeof e.className === "string" ? e.className.split(/\s+/).slice(0, 4).join(" ") : e.tagName), says: (e.innerText ?? "").replace(/\s+/g, " ").trim().slice(0, 40), y: Math.round(q.top), w: Math.round(q.width), h: Math.round(q.height), im: im === "none" ? "" : im.replace(/\s+/g, " ").slice(0, 220), c: `${c[0]},${c[1]},${c[2]},${(c[3] / 255).toFixed(2)}`, dark: !!e.closest(".dark-island") }); }
  return { words, grounds };
};
const b = await launch(); const q = SCREENS.filter((s) => which === "all" || which.split(",").includes(s.id)); const rows = []; const t0 = Date.now();
await Promise.all([0, 1, 2].map(async () => { while (q.length) { const s = q.shift(); try {
  const a = await openApp(b, s.to, { look: "default", ...(s.o ?? {}) }); if (s.act) await s.act(a.page);
  await a.page.addStyleTag({ content: "*,*::before,*::after{transition:none!important;animation-duration:0s!important}" });
  for (const [label, mode, look] of EVERY) {
    await a.page.evaluate(wear, { mode: mode ?? null, look: look ?? null }); await a.page.waitForTimeout(160);
    const { words, grounds } = await a.page.evaluate(read); const shot = await a.page.screenshot();
    const { data, info } = await sharp(shot).removeAlpha().raw().toBuffer({ resolveWithObject: true }); const k = info.width / 434; let bad = 0; const places = {};
    for (const o of words) {
      const x0 = Math.max(0, Math.floor(o.x * k)), x1 = Math.min(info.width, Math.ceil(o.r * k)), y0 = Math.max(0, Math.floor(o.y * k)), y1 = Math.min(info.height, Math.ceil(o.b * k)); const L = [];
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = (y * info.width + x) * 3; L.push(0.2126 * lin[data[i]] + 0.7152 * lin[data[i + 1]] + 0.0722 * lin[data[i + 2]]); }
      if (L.length < 30) continue; const srt = Float64Array.from(L).sort(); const ground = srt[srt.length >> 1]; const lo = srt[Math.floor(srt.length * 0.012)], hi = srt[Math.floor(srt.length * 0.988)]; const got = Math.max(ratio(ground, lo), ratio(ground, hi)); const need = o.large ? 3 : 4.5;
      if (got < need - 0.05) { bad++; const p = (places[o.line] ??= { least: 99, px: o.px, n: 0, at: o.at, y: Math.round(o.y) }); p.n++; p.least = Math.min(p.least, +got.toFixed(2)); }
    }
    const worn = await a.page.evaluate(() => `${document.documentElement.dataset.readingMode ?? ""}+${document.documentElement.dataset.look ?? ""}`); rows.push({ screen: s.id, look: label, worn, words: words.length, bad, places, grounds });
  }
  await a.ctx.close(); console.log(s.id, Math.round((Date.now() - t0) / 1000) + "s");
} catch (e) { console.log("ERR", s.id, String(e).slice(0, 200)); } } }));
await b.close(); fs.writeFileSync(file, JSON.stringify(rows)); console.log(rows.length, "screens measured,", rows.reduce((t, r) => t + r.words, 0), "words,", rows.reduce((t, r) => t + r.bad, 0), "under the rule,", Math.round((Date.now() - t0) / 1000), "s");
