// back-on.mjs <page>... : at the end of a part of a long text the reader goes on (by the pull, by a tap on the next part's words, by the pill's arrow, by the contents), then steps back with the phone's Back: where does the page stand, beside where it stood?
import { launch, his, sleep } from "./lib.mjs"; const b = await launch(); const tag = process.env.TAG ?? "new"; const WAYS = (process.env.WAYS ?? "pull,words,arrow").split(",");
for (const path of process.argv.slice(2)) for (const way of WAYS) {
  const a = await his(b, path, { wait: 2600 }); const { page, t } = a; const at = () => page.evaluate(() => ({ y: Math.round(scrollY), max: Math.round(document.documentElement.scrollHeight - innerHeight), hash: location.pathname + location.hash, ch: document.querySelector("[data-chapter]")?.dataset.chapter ?? document.querySelector("h1")?.textContent?.slice(0, 30) }));
  await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight - innerHeight - 260, behavior: "instant" })); await sleep(700); await t.draw(210, 700, 212, 400, 700, 0); await sleep(1000); let did = way;
  if (way === "arrow") { await t.draw(210, 420, 212, 520, 260, 0); await sleep(900); }
  const from = await at();
  if (way === "pull") { await t.down(210, 780); await t.to(212, 380, 420); await t.hold(500); await t.up(4); }
  else { const p = await page.evaluate((w) => { const e = w === "words" ? document.querySelector("[data-keep-on], [data-way-on] a") : [...document.querySelectorAll("button, a")].filter((q) => /^Next:/.test(q.getAttribute("aria-label") ?? "") && q.getClientRects().length).at(-1); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, n: (e.getAttribute("aria-label") ?? e.textContent).slice(0, 40) }; }, way); if (!p) { console.log(tag, path, way, "| no such way here"); await a.ctx.close(); continue; } did = `${way} "${p.n}"`; await t.down(p.x, p.y); await sleep(70); await t.up(2); }
  await sleep(2200); const there = await at(); await page.evaluate(() => scrollBy({ top: 300, behavior: "instant" })); await sleep(500); await page.evaluate(() => history.back()); await sleep(2600); const back = await at();
  console.log(Math.abs(back.y - from.y) < 60 ? "ok " : "NO ", tag, path, did, `| stood at ${from.y} of ${from.max} (part ${from.ch}); went to ${there.hash} (part ${there.ch}) at ${there.y}; Back: ${back.hash} (part ${back.ch}) at ${back.y} of ${back.max}`); await a.ctx.close();
}
await b.close();
