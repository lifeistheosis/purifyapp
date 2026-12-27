// Every English word on a page in another language, and whether it is marked English: node lang.mjs <base> <lang> WxH
import { createRequire } from "node:module"; const need = createRequire(import.meta.url);
const { chromium } = need('/opt/node22/lib/node_modules/playwright');
const [base, lang, size] = process.argv.slice(2); const [width, height] = size.split('x').map(Number);
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
  await c.addCookies([{ name: 'purify_locale', value: lang, url: base }]);
  const p = await c.newPage(); await p.goto(base + '/', { waitUntil: 'load' }); await p.waitForTimeout(600);
  const r = await p.evaluate(() => {
    const out = []; const latin = /[A-Za-z]{3,}/;
    const walk = document.createTreeWalker(document.querySelector('main') || document.body, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) { const n = walk.currentNode; const t = n.textContent.replace(/\s+/g, ' ').trim(); if (!latin.test(t)) continue; const e = n.parentElement; if (e.closest('script,style')) continue; const l = e.closest('[lang]'); const d = getComputedStyle(e).direction; out.push(['text', l && l.lang, d, t.slice(0, 80)]); }
    for (const e of document.querySelectorAll('main [aria-label], main [alt]')) { const t = e.getAttribute('aria-label') || e.getAttribute('alt') || ''; if (!latin.test(t)) continue; const l = e.closest('[lang]'); out.push([e.hasAttribute('alt') ? 'alt' : 'label', l && l.lang, '', t.slice(0, 90)]); }
    return { html: [document.documentElement.lang, document.documentElement.dir], out };
  });
  console.log(lang, r.html.join(' ')); const seen = new Set();
  for (const x of r.out) { const s = x.join(' | '); if (!seen.has(s)) { seen.add(s); console.log((x[1] === 'en' ? '      ' : 'UNMARKED ').padEnd(10) + s); } }
  await b.close();
})();
