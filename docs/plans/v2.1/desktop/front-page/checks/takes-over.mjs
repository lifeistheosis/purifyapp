// The moment the script takes the words over on a computer: does anything on the page move but the words? node takes-over.mjs <base>
import { createRequire } from "node:module"; const need = createRequire(import.meta.url);
const { chromium } = need('/opt/node22/lib/node_modules/playwright'); const base = process.argv[2]; const OUT = process.env.OUT || '.';
const b = await chromium.launch();
for (const [w, h] of [[1024, 600], [1280, 620], [1440, 900], [1920, 1080]]) for (const lang of ['en', 'de', 'ka', 'ar']) {
  const c = await b.newContext({ viewport: { width: w, height: h } }); await c.addCookies([{ name: 'purify_locale', value: lang, url: base }]); const p = await c.newPage();
  let go; const late = new Promise((r) => (go = r)); await p.route(/\/_next\/static\/.*\.js/, async (r) => { await late; await r.continue(); });
  await p.goto(base + '/', { waitUntil: 'commit' }); await p.waitForSelector('.path-close', { state: 'attached' }); await p.waitForTimeout(700);
  const at = () => p.evaluate(() => [...document.querySelectorAll('[data-path-thing], .path-reviews, .path-close')].map((t) => Math.round(t.getBoundingClientRect().top + scrollY)));
  const cut = () => p.evaluate(() => { const bad = []; const ws = [...document.querySelectorAll('[data-path-words]')]; ws.forEach((x, i) => { const r = x.getBoundingClientRect(), n = ws[i + 1]?.getBoundingClientRect(); if (n && r.bottom > n.top + 1) bad.push(i); }); return bad; });
  const before = await at(); const over = await cut();
  await p.evaluate(() => { const t = document.querySelectorAll('[data-path-thing]')[1].getBoundingClientRect(); scrollTo(0, scrollY + t.top + t.height / 2 - innerHeight / 2); });
  await p.evaluate(() => { window.__shift = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__shift.push(e.value); }).observe({ type: 'layout-shift', buffered: false }); });
  if (lang === 'en') await p.screenshot({ path: `${OUT}/before-${w}.png` });
  const y = await p.evaluate(() => scrollY); go(); await p.waitForSelector('.path-grid[data-shares="moves"]'); 
  const others = await p.evaluate(() => [...document.querySelectorAll('[data-path-words]')].filter((x) => Number(getComputedStyle(x).opacity) > 0.05).length);
  await p.waitForTimeout(1300); if (lang === 'en') await p.screenshot({ path: `${OUT}/after-${w}.png` });
  const after = await at(); const moved = before.map((v, i) => after[i] - v);
  console.log(`${w}x${h} ${lang}: things moved ${JSON.stringify(moved)}, scroll moved ${(await p.evaluate(() => scrollY)) - y}, words seen as it took over ${others}, words over each other before ${JSON.stringify(over)}, shift ${(await p.evaluate(() => window.__shift.reduce((a, v) => a + v, 0))).toFixed(3)}`);
  await c.close();
}
await b.close();
