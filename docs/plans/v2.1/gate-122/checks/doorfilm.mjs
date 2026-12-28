import { launch, his, sleep, film, cut } from "./lib.mjs"; import { tapOn } from "./open.mjs"; const b = await launch(); const a = await his(b, "/discover/", { wait: 2400 }); const { page, t } = a; await tapOn(a, "button", { text: /Arrange sections/, wait: 1100 });
for (const roll of [0, 4, 8]) {
  await page.evaluate(() => { const e = document.querySelectorAll("[data-door]")[1]; window.__held = e; scrollBy({ top: e.getBoundingClientRect().top - 300, behavior: "instant" }); }); await sleep(500);
  const q = await page.evaluate(() => { const r = window.__held.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, h: r.height, id: window.__held.dataset.door }; });
  await film(page, { h: "() => window.__held", y: "() => scrollY", c: "() => [...document.querySelectorAll('[data-door]')][2]" }); await t.down(q.x, q.y); await t.hold(700); await t.to(q.x + 5, q.y + q.h * 1.35, 620); await t.hold(160); await t.up(roll); await sleep(700); const rows = await cut(page); const i = rows.findLastIndex((r) => r.fy != null); console.log(`roll ${roll}, ${q.id}:`, rows.slice(i - 6, i + 24).map((r) => `${Math.round(r.t)}:${r.h?.[1]}${r.fy != null ? "*" : ""}`).join(" "));
}
await b.close();
