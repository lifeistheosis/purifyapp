// burst.mjs <sheet> <times> <how: shot | busy:<ms> | none> [way: up | small] : a sheet held by a thumb that then rolls back 4 px and lifts, while the page is busy (a picture taken, or a task of so many ms). Does it go away? The moves' own times and the times they were heard are told.
import { launch, his, sleep, sheetNow } from "./lib.mjs"; import { OPEN } from "./open.mjs";
const [name, times = "10", how = "shot", way = "up", roll = "4"] = process.argv.slice(2); const b = await launch(); const tag = process.env.TAG ?? "new"; let gone = 0, n = 0; const o = OPEN[name];
await Promise.all([0, 1, 2].map(async (w) => { let a = null;
  const start = async () => { a = await his(b, o.page, { ...o.how }); await o.open(a); await sleep(500); if (process.env.SLOW) await a.slow(+process.env.SLOW); await a.page.evaluate(() => { window.__ev = []; for (const k of ["pointerdown", "pointermove", "pointerup", "pointercancel"]) window.addEventListener(k, (e) => window.__ev.push([k.slice(7), Math.round(e.clientY), +e.timeStamp.toFixed(1), +performance.now().toFixed(1)]), true); }); };
  await start();
  for (let i = 0; i < +times; i++) { let s = way === "half" ? null : await sheetNow(a.page); if (way === "half") { await a.ctx.close(); await start(); s = await sheetNow(a.page); } if (!s) { await o.open(a); await sleep(600); s = await sheetNow(a.page); } if (!s) { await a.ctx.close(); await start(); s = await sheetNow(a.page); }
    const x = 217, y = s.top + 13; await a.page.evaluate(() => { window.__ev.length = 0; }); await a.t.down(x, y); await a.t.to(x, way === "up" ? 58 : way === "half" ? y - 200 : y + 30, 420); await a.t.hold(100);
    if (how === "shot") await a.page.screenshot(); else if (how.startsWith("busy")) a.page.evaluate((ms) => { setTimeout(() => { const t = performance.now(); while (performance.now() - t < ms); }, 0); }, +how.split(":")[1]).catch(() => {});
    if (how.startsWith("busy")) await sleep(8); await a.t.up(+roll); await sleep(800); n++; const e = await sheetNow(a.page);
    const ev = await a.page.evaluate(() => window.__ev.slice(-7)); if (!e) { gone++; console.log(`GONE ${tag} ${name} ${how} ${w}.${i}: ${JSON.stringify(ev)}`); } else if (i === 0 && w === 0) console.log(`stays, for one: ${JSON.stringify(ev)}`); }
  await a.ctx.close(); }));
console.log(`${tag} ${name} ${way}, ${how}, roll ${roll}: ${n} times, gone ${gone}`); await b.close();
