// Every picture the page asks for, at one size, scrolled to its end: node pics.mjs <base> WxH [dsf] [mobile]
import { createRequire } from "node:module"; const need = createRequire(import.meta.url);
const { chromium } = need('/opt/node22/lib/node_modules/playwright');
const [base, size, dsf, mobile] = process.argv.slice(2);
const [width, height] = size.split('x').map(Number);
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width, height }, deviceScaleFactor: Number(dsf || 1), isMobile: mobile === '1', hasTouch: mobile === '1' });
  const p = await c.newPage();
  const got = new Map();
  p.on('response', async (r) => { const u = r.url(); const t = r.request().resourceType(); if (t === 'image' || t === 'media') { let n = 0; try { n = (await r.body()).length } catch {} got.set(u.replace(base, ''), [r.status(), n]); } });
  await p.goto(base + '/', { waitUntil: 'load' });
  await p.mouse.move(100, 100); await p.waitForTimeout(400);
  const first = [...got.keys()];
  const tall = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < tall; y += Math.round(height * 0.6)) { await p.evaluate((y) => window.scrollTo(0, y), y); await p.waitForTimeout(120); }
  await p.waitForTimeout(900);
  console.log('##', size, 'dsf', dsf || 1, 'at first', first.length, 'in all', got.size);
  for (const [u, [s, n]] of got) console.log((first.includes(u) ? 'F ' : '  ') + s, String(n).padStart(7), u);
  await b.close();
})();
