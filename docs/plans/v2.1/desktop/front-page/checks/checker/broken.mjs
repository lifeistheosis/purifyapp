// The page when its script fails or comes late: node broken.mjs <base>
// fail = every script file refused, though the browser runs scripts; late = they come after 8 s, with the visitor already down the page.
import { createRequire } from "node:module"; const need = createRequire(import.meta.url);
const { chromium } = need('/opt/node22/lib/node_modules/playwright'); const S = (process.env.OUT || '.') + '/'; const base = process.argv[2];
const what = () => { const seen = (e) => { let o = 1; for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const s = getComputedStyle(n); if (s.visibility === 'hidden' || s.display === 'none') return false; o *= Number(s.opacity); } return o > 0.12; };
  const inView = (r) => r.width > 1 && r.bottom > 80 && r.top < innerHeight; const heads = [...document.querySelectorAll('.path h2')].filter((h) => seen(h) && inView(h.getBoundingClientRect())).map((h) => h.textContent.trim().slice(0, 34));
  const things = [...document.querySelectorAll('[data-path-thing]')].map((t, i) => [i, t.getBoundingClientRect()]).filter(([, r]) => r.top < innerHeight / 2 && r.bottom > innerHeight / 2).map(([i]) => i); return `heads seen: ${JSON.stringify(heads)} | thing at the middle: ${things}`; };
(async () => { const b = await chromium.launch();
  for (const [name, w, h] of [['fail', 1440, 900], ['fail', 390, 844], ['late', 1440, 900], ['late', 390, 844]]) { const c = await b.newContext({ viewport: { width: w, height: h } }); const p = await c.newPage(); let late = false;
    await p.route(/\/_next\/static\/.*\.js/, async (r) => { if (name === 'fail') return r.abort(); await new Promise((d) => setTimeout(d, 8000)); late = true; return r.continue(); });
    await p.goto(base + '/', { waitUntil: 'commit' }); await p.waitForSelector('.path', { state: 'attached' }); await p.waitForTimeout(1500);
    const tops = await p.evaluate(() => [...document.querySelectorAll('[data-path-thing]')].map((t) => { const r = t.getBoundingClientRect(); return Math.round(r.top + scrollY + r.height / 2 - innerHeight / 2); }));
    for (const [i, y] of tops.entries()) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(350); console.log(name, `${w}x${h}`, 'piece', i, late ? '(script here)' : '(no script yet)', await p.evaluate(what)); if (name === 'fail' && i === 2) await p.screenshot({ path: `${S}fail${w}-${i}.jpg`, type: 'jpeg', quality: 75 }); }
    if (name === 'late') { await p.waitForTimeout(9000); console.log(name, `${w}x${h}`, 'after the script', await p.evaluate(what)); }
    await c.close(); }
  await b.close(); })();
