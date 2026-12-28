// away.mjs <page>... : the bars that step away as one reads, under a real thumb: do they go, do they stay gone as the thumb rolls back, do they come back when one draws
// down on purpose, at the page's top and at its end, on a tap at the page's middle; is there a strip where they stood; what does a move cost.
import { launch, his, sleep, film, cut } from "./lib.mjs"; const tag = process.env.TAG ?? "new"; const b = await launch();
const BAR = "() => { const e = document.querySelector('[data-tab-bar]') ?? document.querySelector('nav[data-bar]'); if (!e || !e.getClientRects().length) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }";
const DOCK = "() => { const all = [...document.querySelectorAll('[data-reader-dock],[data-chapter-pill],[data-dock]')].filter((e) => e.getClientRects().length); const e = all[0]; if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }";
const TOP = "() => { const e = document.querySelector('[data-tab-topbar],[data-page-bar],header'); if (!e || !e.getClientRects().length) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }";
for (const path of process.argv.slice(2)) {
  const a = await his(b, path, { wait: 2600, reader: process.env.READER || null }); const { page, t } = a; const say = (...m) => console.log(tag, path, "|", ...m);
  const now = () => page.evaluate(({ BAR, TOP, DOCK }) => { const g = (s) => new Function("return (" + s + ")")()()?.map(Math.round) ?? null; return { bar: g(BAR), top: g(TOP), dock: g(DOCK), y: Math.round(scrollY), html: [...document.documentElement.attributes].filter((x) => /data-/.test(x.name)).map((x) => `${x.name}=${x.value}`).join(" ").slice(0, 200) }; }, { BAR, TOP, DOCK });
  const s = await now(); say("at rest", JSON.stringify(s)); const h = 964; const out = (q) => (q?.bar ? q.bar[1] >= h - 2 : null); const inn = (q) => (q?.bar ? q.bar[3] <= h + 2 : null);
  for (const roll of [0, 4, 8]) { await page.evaluate(() => scrollTo({ top: 900, behavior: "instant" })); await sleep(900); const line = []; await film(page, { b: BAR, t: TOP, y: "() => scrollY" }); for (let i = 0; i < 5; i++) { await t.draw(210, 780, 214, 360, 560, roll); await sleep(700); const q = await now(); line.push(`${q.y}:${q.bar ? q.bar[1] : "-"}/${q.top ? q.top[3] : "-"}`); } const rows = await cut(page); let turns = 0, dirc = 0, last = null; for (const r of rows) { const v = r.b?.[1]; if (v == null) continue; if (last !== null && Math.abs(v - last) > 0.6) { const d = Math.sign(v - last); if (d !== dirc) { turns++; dirc = d; } } last = v; } say(`five slow reading drags, roll ${roll}: bar's top / top bar's foot after each: ${line.join("  ")}; the bar turned about ${turns} times`); }
  await t.draw(210, 400, 212, 560, 420, 4); await sleep(600); say("a finger drawn down 160 on purpose", JSON.stringify(await now()));
  await t.draw(210, 780, 214, 200, 90, 4); await sleep(1600); say("a hard swipe on", JSON.stringify(await now()));
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" })); await sleep(700); say("at its top", JSON.stringify(await now()));
  await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" })); await sleep(700); say("at its end", JSON.stringify(await now()));
  await a.ctx.close();
}
await b.close();
