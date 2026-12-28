// slide.mjs <name>... : every slider a reader draws, by a thumb: its dot under the finger, a finger that drifts 24 px down as it goes, a roll as it lifts,
// the sheet and the page still, and a finger that begins on it to scroll. SLIDERS says where each stands.
import { launch, his, sleep, film, cut, cost, says, SHEET, life } from "./lib.mjs"; import { OPEN, tapOn } from "./open.mjs"; const tag = process.env.TAG ?? "new"; const b = await launch();
const S = "[role=slider], input[type=range]"; const dlg = "[role=dialog] ";
const SLIDERS = {
  size: { page: "/settings/", open: async () => {}, sel: "main [role=slider]" },
  ambience: { page: "/bible/john/1/", open: async (a) => { await OPEN.ambience.open(a); await tapOn(a, dlg + "button", { nth: 3, wait: 900 }); }, sel: dlg + S },
  readersize: { page: "/bible/john/1/", open: async (a) => { await OPEN.settings.open(a); await a.t.draw(217, 420, 217, 180, 200, 0); await sleep(600); }, sel: dlg + S },
  crop: { page: OPEN.crop.page, how: OPEN.crop.how, open: (a) => OPEN.crop.open(a), sel: dlg + "input[type=range]" },
  century: { page: "/history/", open: async () => {}, sel: "main input[type=range]" },
  picture: { page: "/today/", open: async (a) => { await OPEN.share.open(a); }, sel: dlg + "input[type=range]" },
};
for (const name of process.argv.slice(2)) {
  const o = SLIDERS[name]; const a = await his(b, o.page, { ...(o.how ?? {}), wait: 2400 }); const { page, t } = a; const say = (good, ...m) => console.log(good ? "ok " : "NO ", tag, name, "|", ...m);
  try {
    await o.open(a); await sleep(500); const n = await page.locator(o.sel).filter({ visible: true }).count(); console.log(`${name}: ${n} sliders`); if (process.env.SHOT) await a.shot(`slide-${name}`);
    for (let i = 0; i < Math.min(n, 4); i++) {
      const l = page.locator(o.sel).filter({ visible: true }).nth(i); await l.evaluate((e) => { e.scrollIntoView({ block: "center", behavior: "instant" }); window.__slider = e; }); await sleep(450);
      const read = () => page.evaluate(() => { const e = window.__slider, r = e.getBoundingClientRect(); return { v: +(e.value ?? e.getAttribute("aria-valuenow")), min: +(e.min || e.getAttribute("aria-valuemin") || 0), max: +(e.max || e.getAttribute("aria-valuemax") || 1), name: e.getAttribute("aria-label") ?? "", said: e.getAttribute("aria-valuetext"), l: r.left, w: r.width, y: r.top + r.height / 2, h: r.height, page: Math.round(scrollY), action: getComputedStyle(e).touchAction }; });
      const s = await read(); const x0 = s.l + s.w * 0.3, x1 = s.l + s.w * 0.75; const at = (q) => q.l + q.w * ((q.v - q.min) / (q.max - q.min || 1));
      await film(page, { p: SHEET.panel, v: "() => +(window.__slider.value ?? window.__slider.getAttribute('aria-valuenow'))" }); await t.down(x0, s.y); await t.to(x1, s.y + 24, 520); await t.hold(80); const mid = await read(); await t.up(4); await sleep(400); const rows = await cut(page); const end = await read(); const tops = rows.map((r) => r.p?.[1]).filter((v) => v != null); const moved = tops.length ? Math.max(...tops) - Math.min(...tops) : 0; const seen = new Set(rows.map((r) => r.v)).size;
      const off = Math.abs(at(mid) - x1); const stepw = s.w / Math.max(1, (s.max - s.min) / (name === "size" || name === "readersize" ? 1 : 0.0001)); say(off < Math.max(14, stepw * 0.6) && moved < 1 && end.page === s.page, `"${s.name}" ${s.v} to ${end.v} of ${s.min} to ${s.max} (${end.said ?? ""}), ${s.h} high, ${s.action}: the dot ${off.toFixed(0)} px off the finger, ${seen} values on the way, sheet moved ${moved.toFixed(1)}, page ${end.page - s.page}`);
      if (Math.abs(end.v - mid.v) > (s.max - s.min) * 0.05) say(false, `the roll moved it from ${mid.v} to ${end.v}`);
      // The finger comes on it on its way down the page.
      const was = await read(); await t.draw(x0 + 20, was.y, x0 + 26, was.y - 170, 240, 4); await sleep(700); const now = await read(); say(Math.abs(now.v - was.v) < (s.max - s.min) * 0.02 || s.action === "none", `a scroll that begins on it: ${was.v} to ${now.v}, the page went ${now.page - was.page}`);
    }
  } catch (e) { say(false, "the walk itself", String(e).replace(/\s+/g, " ").slice(0, 240)); await a.shot(`fail-slide-${name}`); }
  await a.ctx.close();
}
await b.close();
