// eras.mjs : the centuries' slider in the eras' sheet (History), drawn by a thumb that drifts: which century it says as the thumb lifts, and which one the page goes to
import { launch, his, sleep, sheetNow } from "./lib.mjs"; import { tapOn } from "./open.mjs"; const tag = process.env.TAG ?? "new"; const b = await launch();
for (const drift of [0, 8, 16, -12]) {
  const a = await his(b, "/history/", { wait: 2200 }); const { page, t } = a;
  await page.evaluate(() => { const e = document.querySelector(".history-era-head"); e?.scrollIntoView({ block: "center", behavior: "instant" }); }); await sleep(900); await tapOn(a, ".history-era-head button", { nth: 0, wait: 1100 });
  const s0 = await sheetNow(page); if (s0 && s0.top > 200) { await t.draw(217, s0.top + 30, 217, 160, 260, 0); await sleep(700); }
  await page.evaluate(() => { const e = document.querySelector("[role=dialog] input[type=range]"); e.scrollIntoView({ block: "end", behavior: "instant" }); }); await sleep(400); if (process.env.SHOT && drift === 0) await a.shot("eras-sheet");
  const read = () => page.evaluate(() => { const e = document.querySelector("[role=dialog] input[type=range]"); if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, w: r.width, y: r.top + r.height / 2, v: +e.value, max: +e.max, said: e.getAttribute("aria-valuetext"), top: document.querySelector("[data-sheet-panel]")?.getBoundingClientRect().top }; });
  const s = await read(); const x0 = s.l + s.w * 0.12, x1 = s.l + s.w * 0.72; await t.down(x0, s.y, true); for (let i = 1; i <= 26; i++) { const k = i / 26; t.x = x0 + (x1 - x0) * k; t.y = s.y + drift * Math.sin((k * Math.PI) / 2); await t.send("touchMove"); await sleep(15); } await sleep(80); await t.heard(); const mid = await read(); t.way = [1, 0]; await t.up(4); await sleep(1500);
  const after = await page.evaluate(() => ({ open: !!document.querySelector("[role=dialog] input[type=range]"), era: [...document.querySelectorAll(".history-era-head")].filter((e) => { const r = e.getBoundingClientRect(); return r.top < 200 && r.bottom > 0; }).at(-1)?.innerText.replace(/\s+/g, " ").slice(0, 60), y: Math.round(scrollY) }));
  const want = Math.round(s.max * 0.72); console.log(`${Math.abs(mid.v - want) <= 1 ? "ok " : "NO "} ${tag} eras | drift ${drift}: the slider said ${mid.said} (${mid.v}) where stop ${want} of ${s.max} was drawn; the sheet moved ${(mid.top - s.top).toFixed(1)}; then the sheet ${after.open ? "stands" : "closed"}, the page at ${after.y}, under "${after.era}"`); await a.ctx.close();
}
await b.close();
