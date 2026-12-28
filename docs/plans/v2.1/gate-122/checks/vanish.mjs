// vanish.mjs <sheet> <times> [roll] : one move again and again: the sheet drawn up past its top and let go. Does it ever go away? Every event heard is told where it does. LESS=1 with less motion.
import { launch, his, sleep, SHEET, sheetNow, says } from "./lib.mjs"; import { OPEN } from "./open.mjs";
const [name, times = "12", roll = "4"] = process.argv.slice(2); const b = await launch(); const tag = process.env.TAG ?? "new"; let gone = 0, n = 0;
await Promise.all([0, 1, 2].map(async (w) => { const o = OPEN[name]; let a = null;
  const start = async () => { a = await his(b, o.page, { ...o.how }); await o.open(a); await sleep(500); await a.page.evaluate(() => { window.__ev = []; for (const k of ["pointerdown", "pointerup", "pointercancel", "click", "touchend", "touchcancel", "keydown", "popstate"]) window.addEventListener(k, (e) => window.__ev.push([Math.round(performance.now()), k, Math.round(e.clientY ?? -1), e.target?.tagName, (e.target?.getAttribute?.("aria-label") ?? e.target?.className?.toString?.() ?? "").slice(0, 50)]), true); }); };
  await start();
  for (let i = 0; i < +times; i++) { let s = await sheetNow(a.page); if (!s) { await o.open(a); await sleep(600); s = await sheetNow(a.page); } if (!s) { await a.ctx.close(); await start(); s = await sheetNow(a.page); }
    const x = 217, y = s.top + 13; await a.page.evaluate(() => { window.__ev.length = 0; }); await a.t.down(x, y); await a.t.to(x, 58, 420); await a.t.hold(100); await a.t.up(+roll); await sleep(700); n++; const e = await sheetNow(a.page);
    if (!e) { gone++; console.log(`GONE ${tag} ${name} ${w}.${i}: from ${s.top}; ${JSON.stringify(await a.page.evaluate(() => window.__ev))}; now at ${await a.page.evaluate(() => location.pathname)}`); } else if (Math.abs(e.top - s.top) > 1) console.log(`moved ${tag} ${name} ${w}.${i}: ${s.top} to ${e.top}`); }
  await a.ctx.close(); }));
console.log(`${tag} ${name}: ${n} times, gone ${gone}`); await b.close();
