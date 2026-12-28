// drag-cost.mjs <name>... : what one move of a pulled sheet costs, at the machine's speed and four times slower: how many elements are restyled, how long it takes, how long
// a whole frame's work is, and how far the sheet falls behind a finger that does not wait for it.
let c0 = 0; import { launch, his, sleep, SHEET, sheetNow, cost, says } from "./lib.mjs"; import { OPEN } from "./open.mjs"; const tag = process.env.TAG ?? "new"; const b = await launch(); const slows = (process.env.SLOWS ?? "1,4").split(",").map(Number);
for (const name of process.argv.slice(2)) { const o = OPEN[name]; const a = await his(b, o.page, { ...o.how, wait: 2200 }); const { page, t, cdp } = a;
  try { await o.open(a); await sleep(1200); await page.evaluate((src) => { window.__panel = new Function(`return (${src})`)(); }, SHEET.panel); const inside = await page.evaluate(() => ({ all: window.__panel().querySelectorAll("*").length, spans: window.__panel().querySelectorAll("span").length, page: document.querySelectorAll("*").length }));
    for (const slow of slows) { if (!(await sheetNow(page))) { await o.open(a); await sleep(900); } await a.slow(slow); await sleep(300); const top = await page.evaluate(() => window.__panel().getBoundingClientRect().top); const y0 = top + 13; await t.down(217, y0);
      const c = await cost(cdp, async () => { const t0 = Date.now(); let n = 0; while (Date.now() - t0 < 900) { t.y = y0 + 60 - 60 * Math.cos((Date.now() - t0) / 200); await t.send("touchMove"); n++; await sleep(4); } c0 = n; }); await t.to(217, y0, 60); await sleep(200); await t.up(0); await a.slow(1); await sleep(700);
      console.log(`${c.ms < 8 * 1 && c.longest < 50 ? "ok " : "NO "} ${tag} ${name} ${slow}x (${inside.all} elements in it, ${inside.spans} of them spans, ${inside.page} on the page): ${says(c)}; ${c0} moves in 0.9 s`); }
  } catch (e) { console.log("NO ", tag, name, "the walk itself", String(e).replace(/\s+/g, " ").slice(0, 200)); }
  await a.ctx.close(); }
await b.close();
