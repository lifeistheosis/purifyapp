// sideways.mjs <sheet>... : in an open sheet, everything a thumb draws sideways (a slider, a row that scrolls), by a thumb that drifts as thumbs do:
// 0, 8 and 16 px down and 12 px up over some 160 px sideways. Does the slider or the row follow to the end, and does the sheet stand still meanwhile?
import { launch, his, sleep, film, cut, SHEET } from "./lib.mjs"; import { OPEN, tapOn } from "./open.mjs"; const tag = process.env.TAG ?? "new"; const b = await launch();
const dlg = "[role=dialog] ";
const MORE = {
  sound: { page: OPEN.ambience.page, how: { ...(OPEN.ambience.how ?? {}), reader: "plus" }, open: async (a) => { await OPEN.ambience.open(a); await tapOn(a, dlg + "button[aria-pressed]", { nth: 1, wait: 1200 }); } },
  soundtwo: { page: OPEN.ambience.page, how: { ...(OPEN.ambience.how ?? {}), reader: "plus" }, open: async (a) => { await OPEN.ambience.open(a); await tapOn(a, dlg + "button[aria-pressed]", { nth: 1, wait: 1200 }); await tapOn(a, dlg + "button[aria-pressed]", { nth: 5, wait: 1400 }); } },
  words: { page: OPEN.share.page, how: OPEN.share.how, open: async (a) => { await OPEN.share.open(a); await tapOn(a, dlg + "[role=tab], " + dlg + "button", { text: /^(Text|Words)$/, wait: 700 }); } },
  eras: { page: "/history/", how: {}, open: async (a) => { await a.page.evaluate(() => { const e = document.querySelector("#timeline, .history-line h2, .history-line [aria-haspopup=dialog]"); e?.scrollIntoView({ block: "start", behavior: "instant" }); scrollBy(0, 500); }); await sleep(900); await tapOn(a, ".history-line button:not([aria-label])", { nth: 1, wait: 1200 }); } },
};
for (const name of process.argv.slice(2)) {
  const o = MORE[name] ?? OPEN[name]; const say = (good, ...m) => console.log(good ? "ok " : "NO ", tag, name, "|", ...m); let a = null;
  try {
    a = await his(b, o.page, { ...(o.how ?? {}), wait: 1800 }); const { page, t } = a; await o.open(a); await sleep(500); if (process.env.SHOT) await a.shot(`side-${name}`);
    const list = await page.evaluate(() => {
      const d = [...document.querySelectorAll("[role=dialog]")].filter((e) => e.getClientRects().length).at(-1); if (!d) return [];
      const all = [...d.querySelectorAll("[role=slider], input[type=range]")].map((e) => ({ e, kind: "slider" }));
      for (const e of d.querySelectorAll("*")) { const s = getComputedStyle(e); if (/auto|scroll/.test(s.overflowX) && e.scrollWidth > e.clientWidth + 12 && e.clientHeight > 8) all.push({ e, kind: "row" }); }
      window.__side = all.map((q) => q.e); return all.map((q, i) => { const r = q.e.getBoundingClientRect(); return { i, kind: q.kind, name: q.e.getAttribute("aria-label") || q.e.innerText?.slice(0, 26).replace(/\s+/g, " ") || q.e.className.toString().slice(0, 40), seen: r.bottom > 60 && r.top < innerHeight - 40 && r.width > 0, action: getComputedStyle(q.e).touchAction }; });
    });
    console.log(`${name}: ${list.length} go sideways: ${list.map((q) => `${q.kind} "${q.name}"${q.seen ? "" : " (below)"}`).join(", ")}`);
    for (const q of list.slice(0, 5)) {
      await page.evaluate((i) => { const e = window.__side[i], r = e.getBoundingClientRect(); if (r.top < 100 || r.bottom > innerHeight - 60) e.scrollIntoView({ block: "center", behavior: "instant" }); }, q.i); await sleep(300);
      for (const drift of [0, 8, 16, -12]) {
        const read = () => page.evaluate((i) => { const e = window.__side[i], r = e.getBoundingClientRect(); return { l: r.left, w: r.width, y: r.top + r.height / 2, v: +(e.value ?? e.getAttribute("aria-valuenow") ?? e.scrollLeft), min: +(e.min || e.getAttribute("aria-valuemin") || 0), max: +(e.max || e.getAttribute("aria-valuemax") || 1), top: document.querySelector("[data-sheet-panel], [role=dialog]")?.getBoundingClientRect().top }; }, q.i);
        if (q.kind === "row") { await page.evaluate((i) => { window.__side[i].scrollLeft = 0; }, q.i); await sleep(120); }
        const s = await read(); const x0 = q.kind === "slider" ? s.l + s.w * 0.25 : s.l + s.w * 0.8, x1 = q.kind === "slider" ? s.l + s.w * 0.75 : s.l + s.w * 0.8 - 160;
        await film(page, { p: SHEET.panel }); await t.down(x0, s.y, true); const n = 26; for (let i = 1; i <= n; i++) { const k = i / n; t.x = x0 + (x1 - x0) * k; t.y = s.y + drift * Math.sin((k * Math.PI) / 2); await t.send("touchMove"); await sleep(15); } t.way = [Math.sign(x1 - x0), 0]; await sleep(60); await t.heard(); const mid = await read(); await t.up(4); await sleep(650); const rows = await cut(page); const end = await read();
        const tops = rows.map((r) => r.p?.[1]).filter((v) => v != null); const moved = tops.length ? Math.max(...tops) - Math.min(...tops) : 0;
        if (q.kind === "slider") { const want = s.min + (s.max - s.min) * 0.75, back = s.min + (s.max - s.min) * (1 - 0.75); const off = Math.min(Math.abs(mid.v - want), Math.abs(mid.v - back)) / (s.max - s.min); say(off < 0.12 && moved < 1, `slider "${q.name}" (${q.action}), drift ${drift}: ${mid.v} where ${+want.toFixed(2)} was drawn (${s.min} to ${s.max}), after the roll ${end.v}; the sheet moved ${moved.toFixed(1)}`); }
        else say(Math.abs(mid.v - s.v) > 70 && moved < 1, `row "${q.name}" (${q.action}), drift ${drift}: went ${Math.round(mid.v - s.v)} of 160, then ${Math.round(end.v)}; the sheet moved ${moved.toFixed(1)}`);
      }
    }
  } catch (e) { say(false, "the walk itself", String(e).replace(/\s+/g, " ").slice(0, 240)); if (a) await a.shot(`fail-side-${name}`); }
  if (a) await a.ctx.close();
}
await b.close();
