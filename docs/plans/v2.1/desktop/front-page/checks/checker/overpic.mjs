// How readable the words are that lie over a picture: the ground under each word is photographed without the words.
// node overpic.mjs <base> <sizes> <langs> <selector of the piece> [--print]
import { createRequire } from "node:module"; const need = createRequire(import.meta.url);
const { chromium } = need('/opt/node22/lib/node_modules/playwright'); const sharp = need('sharp');
const a = process.argv.slice(2); const [base, sizes, langs, sel] = a;
const lum = (r, g, b) => { const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
(async () => {
  const b = await chromium.launch(); const rows = [];
  for (const size of sizes.split(',')) for (const lang of langs.split(',')) {
    const mobile = size.endsWith('m'); const [width, height] = size.replace('m', '').split('x').map(Number);
    const c = await b.newContext({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile, reducedMotion: 'reduce' });
    await c.addCookies([{ name: 'purify_locale', value: lang, url: base }]); const p = await c.newPage(); await p.goto(base + '/', { waitUntil: 'load' });
    await p.evaluate((s) => document.querySelector(s).scrollIntoView({ block: 'center', behavior: 'instant' }), sel); await p.waitForTimeout(900);
    const boxes = await p.evaluate((s) => { const root = document.querySelector(s); const out = []; const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      while (w.nextNode()) { const n = w.currentNode; if (!n.textContent.trim()) continue; const e = n.parentElement; const cs = getComputedStyle(e); if (e.closest('.sr-only')) continue; const r = document.createRange(); r.selectNodeContents(n); for (const q of r.getClientRects()) if (q.width > 1) out.push({ t: n.textContent.trim().slice(0, 40), x: q.left, y: q.top, w: q.width, h: q.height, color: cs.color, size: parseFloat(cs.fontSize) }); } return out; }, sel);
    await p.addStyleTag({ content: `${sel} *{color:transparent !important; fill:none !important; stroke:none !important}` }); await p.waitForTimeout(300);
    const shot = await p.screenshot({ type: 'png' }); const { data, info } = await sharp(shot).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    for (const q of boxes) { if (q.y < 0 || q.y + q.h > height) continue; const m = q.color.match(/[\d.]+/g).map(Number); let fg = m.slice(0, 3); if (/oklab|color\(/.test(q.color)) continue; let worst = 99;
      const X = Math.max(0, Math.floor(q.x)), Y = Math.floor(q.y), step = 6;
      for (let y = Y; y < q.y + q.h; y += step) for (let x = X; x < Math.min(info.width, q.x + q.w); x += step) { let R = 0, G = 0, B = 0, n = 0; for (let dy = 0; dy < step; dy++) for (let dx = 0; dx < step; dx++) { const i = ((Math.min(y + dy, info.height - 1)) * info.width + Math.min(x + dx, info.width - 1)) * 3; R += data[i]; G += data[i + 1]; B += data[i + 2]; n++; } const L = lum(R / n, G / n, B / n), F = lum(...fg); const k = (Math.max(L, F) + 0.05) / (Math.min(L, F) + 0.05); if (k < worst) worst = k; }
      rows.push({ size, lang, t: q.t, k: worst, px: q.size }); }
    await c.close();
  }
  rows.sort((x, y) => x.k - y.k); console.log(rows.length + ' words measured; the worst:'); for (const r of rows.slice(0, 16)) console.log(`${r.k.toFixed(2)} | ${r.size} ${r.lang} | ${r.px}px | ${r.t}`); await b.close();
})();
