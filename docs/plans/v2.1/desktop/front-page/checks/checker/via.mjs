// To the front page from the Bible by the site's own link, wearing each palette: node via.mjs <base> WxH <themes>
import { createRequire } from "node:module"; const need = createRequire(import.meta.url);
const { chromium } = need('/opt/node22/lib/node_modules/playwright'); const S = (process.env.OUT || '.') + '/';
const [base, size, themes] = process.argv.slice(2); const [width, height] = size.split('x').map(Number);
(async () => { const b = await chromium.launch(); await Promise.all(themes.split(',').map(async (t) => { const c = await b.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
  await c.addInitScript((t) => { localStorage.setItem('purify.reader.theme', t); localStorage.setItem('purify:premiumTier', 'pro'); }, t);
  const p = await c.newPage(); await p.goto(base + '/bible/john/1', { waitUntil: 'load' }); await p.waitForTimeout(700); const before = await p.evaluate(() => document.documentElement.getAttribute('data-reading-mode') + '/' + document.documentElement.getAttribute('data-look'));
  await p.locator('header a[href="/"]').first().click(); await p.waitForURL(base + '/'); await p.waitForSelector('.path'); await p.waitForTimeout(1500);
  const tall = await p.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < tall; y += height) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(90); } await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(400);
  const now = await p.evaluate(() => [document.documentElement.getAttribute('data-reading-mode'), document.documentElement.getAttribute('data-look'), 'path ' + getComputedStyle(document.querySelector('.path')).backgroundColor, 'words ' + getComputedStyle(document.querySelector('.path')).color, 'body ' + getComputedStyle(document.body).backgroundColor, 'header ' + getComputedStyle(document.querySelector('header')).color, 'footer ' + getComputedStyle(document.querySelector('footer')).backgroundColor].join(' | '));
  await p.screenshot({ path: `${S}via${width}-${t}.jpg`, type: 'jpeg', quality: 78, fullPage: true }); console.log(t.padEnd(12), 'there', before, '=> here', now, tall); await c.close(); })); await b.close(); })();
