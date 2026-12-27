// Every picture that stands on the page and what a screen reader is told of it: node alts.mjs <base> WxH [lang]
import { createRequire } from "node:module"; const need = createRequire(import.meta.url);
const { chromium } = need('/opt/node22/lib/node_modules/playwright');
const [base, size, lang] = process.argv.slice(2); const [width, height] = size.split('x').map(Number);
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
  if (lang) await c.addCookies([{ name: 'purify_locale', value: lang, url: base }]);
  const p = await c.newPage(); await p.goto(base + '/', { waitUntil: 'load' }); await p.waitForTimeout(600);
  const rows = await p.evaluate(() => [...document.querySelectorAll('main img, main svg[role], main [role=img], main picture')].filter((e) => e.tagName !== 'PICTURE').map((e) => {
    const r = e.getBoundingClientRect(); const hid = !!e.closest('[aria-hidden=true], [inert]'); const link = e.closest('a,button');
    const langOf = e.closest('[lang]'); const vis = e.checkVisibility ? e.checkVisibility({ checkOpacity: false, checkVisibilityCSS: true }) : true;
    return [e.tagName, vis ? 'shown' : 'not shown', hid ? 'HIDDEN from reader' : '', Math.round(r.width) + 'x' + Math.round(r.height), (e.currentSrc || '').replace(location.origin, '').slice(0, 90), 'alt=' + JSON.stringify(e.getAttribute('alt') ?? e.getAttribute('aria-label')), link ? 'in link: ' + JSON.stringify(link.getAttribute('aria-label') || link.innerText.slice(0, 60)) : '', 'lang=' + (langOf && langOf.getAttribute('lang'))].join(' | ');
  }));
  console.log(rows.join('\n')); await b.close();
})();
