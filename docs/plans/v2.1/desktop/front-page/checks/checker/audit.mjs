// What is cut, laid over, outside the window or under the bar.
// node audit.mjs <base> <sizes: 390x844m,1440x900,...> <langs: en,ar,...> [--look theme] [--rem 20] [--full] [--print]
// Without --full the whole page is read at once with less motion; with --full it is scrolled piece by piece, as it moves.
import { createRequire } from "node:module"; const need = createRequire(import.meta.url);
const { chromium } = need('/opt/node22/lib/node_modules/playwright');
const a = process.argv.slice(2); const flag = (n, d) => { const i = a.indexOf(n); return i < 0 ? d : a[i + 1]; }; const has = (n) => a.includes(n);
const [base, sizes, langs] = a;
const read = (opts) => {
  const { view } = opts; const W = document.documentElement.clientWidth, H = innerHeight; const out = [];
  const say = (kind, t, more) => out.push(kind + ' | ' + t.replace(/\s+/g, ' ').trim().slice(0, 60) + ' | ' + more);
  const seen = (e) => { let o = 1; for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const s = getComputedStyle(n); if (s.visibility === 'hidden' || s.display === 'none') return 0; o *= Number(s.opacity); if (o < 0.12) return 0; } return o; };
  const side = document.scrollingElement.scrollWidth - W; if (side > 0) out.push('PAGE WIDER THAN WINDOW by ' + side);
  const header = document.querySelector('header'); const bar = header ? header.getBoundingClientRect().bottom : 0;
  const texts = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const n = w.currentNode; const t = n.textContent.trim(); if (!t) continue; const e = n.parentElement; if (!e || e.closest('script,style,noscript,template,select,option')) continue;
    const r = document.createRange(); r.selectNodeContents(n); const boxes = [...r.getClientRects()].filter((b) => b.width > 1 && b.height > 1); if (!boxes.length) continue;
    if (e.closest('.sr-only,[class*="sr-only"]')) continue; const cs = getComputedStyle(e); if (cs.clip !== 'auto' && cs.clip !== '') continue;
    if (view && !boxes.some((b) => b.bottom > 0 && b.top < H)) continue; if (!seen(e)) continue;
    texts.push({ e, t, boxes, cs, inHeader: header && header.contains(e) });
  }
  for (const x of texts) {
    const rowOf = (e) => { for (let n = e.parentElement; n; n = n.parentElement) { const s = getComputedStyle(n); if (/(auto|scroll)/.test(s.overflowX) && n.scrollWidth > n.clientWidth + 1) return n; } return null; };
    const inRow = rowOf(x.e);
    for (const b of x.boxes) {
      if (!inRow && (b.left < -1 || b.right > W + 1)) { say('OUTSIDE', x.t, `left ${b.left.toFixed(0)} right ${b.right.toFixed(0)} of ${W}`); break; }
    }
    // cut by a box round it
    for (let n = x.e, k = 0; n && n !== document.body && k < 12; n = n.parentElement, k++) {
      if (n === inRow) break; const s = getComputedStyle(n); const cx = /(hidden|clip)/.test(s.overflowX), cy = /(hidden|clip)/.test(s.overflowY); if (!cx && !cy) continue;
      const p = n.getBoundingClientRect(); if (p.width < 3 || p.height < 3) break;
      const cut = x.boxes.find((b) => (cx && (b.left < p.left - 1.5 || b.right > p.right + 1.5)) || (cy && (b.top < p.top - b.height * 0.35 || b.bottom > p.bottom + b.height * 0.35)));
      if (cut) { say('CUT', x.t, `by ${n.tagName}.${String(n.className).slice(0, 40)}`); break; }
    }
    if (x.cs.textOverflow === 'ellipsis' && x.e.scrollWidth > x.e.clientWidth + 1) say('DOTS', x.t, `${x.e.scrollWidth} in ${x.e.clientWidth}`);
    if (parseFloat(x.cs.fontSize) < 12.5) say('SMALL', x.t, x.cs.fontSize);
  }
  // one text over another
  const blocks = texts.filter((x) => !x.inHeader && !x.e.closest('footer'));
  for (let i = 0; i < blocks.length; i++) for (let j = i + 1; j < blocks.length; j++) {
    const p = blocks[i], q = blocks[j]; if (p.e === q.e || p.e.contains(q.e) || q.e.contains(p.e)) continue;
    for (const b of p.boxes) for (const c of q.boxes) {
      const ox = Math.min(b.right, c.right) - Math.max(b.left, c.left), oy = Math.min(b.bottom, c.bottom) - Math.max(b.top, c.top);
      if (ox > 3 && oy > Math.min(b.height, c.height) * 0.38) { say('OVER', p.t, 'and ' + q.t.replace(/\s+/g, ' ').slice(0, 50) + ` (${ox.toFixed(0)}x${oy.toFixed(0)})`); }
    }
  }
  if (view) {
    const words = document.querySelector('[data-path-words][data-at="on"]');
    if (words && getComputedStyle(words).position === 'sticky') {
      const box = words.getBoundingClientRect(); const inner = texts.filter((x) => words.contains(x.e)).flatMap((x) => x.boxes); 
      if (inner.length && box.top <= innerHeight * 0.45) { const top = Math.min(...inner.map((b) => b.top)), bottom = Math.max(...[...words.querySelectorAll('a,button')].filter((e) => seen(e)).map((e) => e.getBoundingClientRect().bottom), ...inner.map((b) => b.bottom));
        if (top < bar - 1 && Math.abs(box.top - parseFloat(getComputedStyle(words).top)) < 2) say('UNDER THE BAR', inner.length + ' words', `top ${top.toFixed(0)} bar ${bar.toFixed(0)}`); if (bottom > H + 1 && Math.abs(box.top - parseFloat(getComputedStyle(words).top)) < 2) say('BELOW THE WINDOW', (words.innerText || '').slice(0, 30), `bottom ${bottom.toFixed(0)} of ${H}`); }
    }
  }
  return [...new Set(out)];
};
(async () => {
  const b = await chromium.launch(); let bad = 0;
  for (const size of sizes.split(',')) for (const lang of langs.split(',')) {
    const mobile = size.endsWith('m'); const [width, height] = size.replace('m', '').split('x').map(Number);
    const c = await b.newContext({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1, reducedMotion: has('--full') ? 'no-preference' : 'reduce' });
    await c.addCookies([{ name: 'purify_locale', value: lang, url: base }]);
    const look = flag('--look'); if (look) await c.addInitScript((l) => { for (const p of l.split(';;')) { const i = p.indexOf('='); localStorage.setItem(p.slice(0, i), p.slice(i + 1)); } }, look);
    const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message.slice(0, 160)));
    await p.goto(base + flag('--path', '/'), { waitUntil: 'load' }).catch((e) => errs.push(e.message.slice(0, 80)));
    const rem = flag('--rem'); if (rem) await p.addStyleTag({ content: `html{font-size:${rem}px !important}` });
    await p.waitForTimeout(500); let found = [];
    if (!has('--full')) found = await p.evaluate(read, { view: false });
    else {
      await p.mouse.move(width / 2, height / 2); const tall = await p.evaluate(() => document.documentElement.scrollHeight); const step = Math.round(height * Number(flag('--step', '0.5')));
      for (let y = 0; y <= tall; y += step) { await p.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), y); await p.waitForTimeout(Number(flag('--wait', '1100'))); for (const f of await p.evaluate(read, { view: true })) found.push(f); }
      found = [...new Set(found)];
    }
    found.push(...errs.map((e) => 'ERROR ' + e)); bad += found.length;
    console.log(`${size} ${lang}: ${found.length ? found.length + ' things' : 'clean'}`); for (const f of found.slice(0, Number(flag('--print', '14')))) console.log('    ' + f);
    await c.close();
  }
  console.log('in all: ' + bad); await b.close();
})();
