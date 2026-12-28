// pull.mjs <name>... : each sheet by a thumb: does it follow, what is under it past its top, is it caught where it is, does a roll undo a flick,
// does a small pull come back, does the list keep its own scroll, and what one move costs at a quarter of the processor. A line for each, "NO" where it fails.
import { launch, his, sleep, film, cut, SHEET, sheetNow, cost, says, follow, steps, PICS, points } from "./lib.mjs"; import { OPEN } from "./open.mjs"; 
const b = await launch(); const tag = process.env.TAG ?? "new"; const skip = new Set((process.env.SKIP ?? "").split(","));
const ears = (a) => a.page.evaluate((src) => { window.__panel = new Function(`return (${src})`)(); if (window.__ears) return; window.__ears = true; const top = () => window.__panel()?.getBoundingClientRect().top ?? null;
  for (const n of ["pointerdown", "touchstart"]) { window.addEventListener(n, () => { window.__before = top(); }, { capture: true, passive: true }); window.addEventListener(n, () => { window.__after = top(); }, { passive: true }); } }, SHEET.panel);
const jumped = (a) => a.page.evaluate(() => [window.__before, window.__after]);
const top = (a) => a.page.evaluate(() => window.__panel()?.getBoundingClientRect().top ?? null);
const say = (name, what, good, more) => console.log(`${good ? "ok" : "NO"} | ${tag} | ${name} | ${what} | ${more}`);
/** The colours of the strip between the sheet's foot and the screen's, and of the sheet's own last points. */
async function strip(a, file) {
  const r = await a.page.evaluate(() => { const q = window.__panel().getBoundingClientRect(); return { b: q.bottom, h: innerHeight, l: q.left, r: q.right }; });
  const f = `${PICS}/${file}.png`; await a.page.screenshot({ path: f }); const im = await points(f); const at = im.at;
  const far = (p, q) => Math.max(...p.map((v, i) => Math.abs(v - q[i]))); const own = at((r.l + r.r) / 2, r.b - 3); let worst = 0, where = null;
  for (let y = Math.ceil(r.b) + 1; y < r.h; y += 2) for (let x = Math.max(1, r.l + 1); x < Math.min(im.width - 1, r.r - 1); x += 7) { const d = far(at(x, y), own); if (d > worst) { worst = d; where = [Math.round(x), y, at(x, y)]; } }
  return { gap: +(r.h - r.b).toFixed(1), own, worst, where };
}
for (const name of process.argv.slice(2)) {
  const o = OPEN[name]; const a = await his(b, o.page, { ...(process.env.PALETTE ? { palette: process.env.PALETTE } : {}), ...(process.env.READER ? { reader: process.env.READER } : {}), ...(process.env.LANG2 ? { lang: process.env.LANG2 } : {}), ...o.how, wait: o.wait ?? 2200 }); const t = a.t; const x = 217; const t00 = Date.now();
  try {
    await o.open(a); await sleep(400); await ears(a); let s = await sheetNow(a.page); const rest = s.top, full = 964 - s.h > 0 ? +(964 - s.h).toFixed(1) : s.top, half = s.bottom > 966;
    say(name, "opens", s.grounded && s.scrim !== 0, `"${s.name}" top ${s.top}, ${s.h} high${half ? ", at half" : ""}, list ${s.room ?? "-"} long, scrim ${s.scrim}`);
    const grab = () => top(a).then((y) => y + 13);
    const ensure = async () => { let e = await sheetNow(a.page); if (!e) { await o.open(a); await sleep(350); await ears(a); e = await sheetNow(a.page); } return e; };
    // It follows: down 90, back up, still, and a roll of 4.
    await film(a.page, { p: SHEET.panel }); await t.down(x, await grab()); await sleep(40); await t.to(x + 6, t.y + 90, 380); await t.to(x, t.y - 90, 380); await t.hold(160); await t.up(4); await sleep(560); let rows = await cut(a.page); let f = follow(rows, "p"); s = await sheetNow(a.page);
    say(name, "follows the finger, comes back to rest", f.worst < 2 && f.drift < 2 && s && Math.abs(s.top - rest) < 1, `worst step off the finger ${f.worst} px, drift ${f.drift}, over ${f.frames} frames; rests at ${s?.top}`);
    // Caught on its way: a pull of 100 down let go gently, and a finger on it 70 ms later; then let go with no pull.
    s = await ensure();
    { await t.down(x, await grab()); await t.to(x, t.y + (half ? -120 : 90), 420); await t.hold(140); await t.up(0); await sleep(60); await t.down(x, (await top(a)) + (half ? 44 : 10)); const [b4, af] = await jumped(a); await t.hold(220); const held = await top(a); await t.up(0); await sleep(650); s = await sheetNow(a.page);
      const goal = half ? [rest, full] : [rest]; say(name, "caught on its way, let go: goes on", Math.abs(b4 - af) < 1.5 && Math.abs(held - af) < 1.5 && s && goal.some((g) => Math.abs(s.top - g) < 1), `drawn at ${b4?.toFixed(1)}, held at ${af?.toFixed(1)} and ${held?.toFixed(1)} after; ends at ${s?.top}`); }
    // Past its top: the finger to the screen's top edge.
    s = await ensure();
    if (s.bottom > 966) { await t.down(x, await grab()); await t.to(x, t.y - 200, 220); await t.up(4); await sleep(560); s = await sheetNow(a.page); say(name, "a pull up from half opens it", s && Math.abs(s.top - full) < 1, `top ${s?.top}`); }
    s = await ensure();
    { const y0 = await grab(); await t.down(x, y0); await t.to(x, 58, 420); await t.hold(100); const q = await strip(a, `past-${tag}-${name}`); const up = await top(a); await film(a.page, { p: SHEET.panel }); await t.up(4); await sleep(600); rows = await cut(a.page); s = await sheetNow(a.page); const low = Math.max(...rows.map((r) => r.p?.[1] ?? 0));
      say(name, "past its top, its own ground under it", q.worst <= 6 && s && Math.abs(s.top - full) < 1, `finger up ${(y0 - 58).toFixed(0)}, top ${up?.toFixed(1)}, foot ${q.gap} px off, the strip differs by ${q.worst}${q.worst > 6 ? " at " + JSON.stringify(q.where) + " own " + q.own : ""}; back at ${s?.top}, never lower than ${low.toFixed(1)}`); }
    // A small slow pull, let go with a roll.
    s = await ensure();
    { await t.down(x, await grab()); await t.to(x, t.y + 48, 420); await t.hold(80); await t.up(4); await sleep(600); const e = await sheetNow(a.page); say(name, "a small slow pull comes back", !!e, e ? `rests at ${e.top}` : "it closed"); s = await ensure(); }
    // The list: keeps its own scroll.
    if (s.room > 60) { const cx = 60, cy = Math.min(900, s.top + s.h * 0.6); if (s.bottom > 966) { await t.down(x, await grab()); await t.to(x, t.y - 200, 220); await t.up(0); await sleep(500); } await film(a.page, { p: SHEET.panel }); await t.down(cx, cy); await t.to(cx, cy - 180, 260); await t.up(4); await sleep(700); await t.down(cx, cy - 150); await t.to(cx, cy - 90, 260); await t.up(4); await sleep(700); rows = await cut(a.page); const st = steps(rows, "p"); const e = await sheetNow(a.page);
      say(name, "its list scrolls, the sheet stays", !!e && st.biggest < 1 && e.scroll > 0, `list at ${e?.scroll}, sheet moved ${st.biggest}`); if (!e) { await o.open(a); await sleep(300); } else { await a.page.evaluate(() => { for (const q of window.__panel().querySelectorAll("*")) if (q.scrollTop) q.scrollTop = 0; }); await sleep(200); } }
    // From its body, down: follows and leaves.
    { let e = await sheetNow(a.page); if (!e) { await o.open(a); await sleep(300); e = await sheetNow(a.page); } const cx = 24, cy = Math.min(860, e.top + 110); await film(a.page, { p: SHEET.panel }); await t.down(cx, cy); await t.to(cx, cy + 190, 420); await t.up(4); await sleep(650); rows = await cut(a.page); const during = rows.filter((r) => r.fy != null); const moved = during.length ? (during.at(-1).p?.[1] ?? 0) - during[0].p?.[1] : 0; const i0 = rows.findIndex((r) => r.p && rows[0].p && Math.abs(r.p[1] - rows[0].p[1]) > 0.5); f = follow(rows.slice(Math.max(0, i0)).filter((r) => r.fy != null), "p"); const g = await sheetNow(a.page);
      say(name, "pulled down by its body, it follows and leaves", moved > 150 && f.worst < 2 && (!g || (half && Math.abs(g.top - rest) < 1)), `moved ${moved.toFixed(0)} of 190, worst step ${f.worst}, ${g ? "still open at " + g.top : "closed"}`); if (g) { await a.page.keyboard.press("Escape"); await sleep(500); } }
    // A flick of 60 with a roll of 0, 4 and 8.
    const rolls = []; for (const roll of [0, 4, 8]) { await o.open(a); await sleep(300); await ears(a); await t.down(x, await grab()); await t.to(x, t.y + 60, 80); await t.up(roll, 24); await sleep(700); const g = await sheetNow(a.page); rolls.push(g ? "stays" : "leaves"); if (g) { await a.page.keyboard.press("Escape"); await sleep(500); } }
    say(name, "a flick of 60 px, roll 0, 4, 8", rolls.every((r) => r === "leaves"), rolls.join(", "));
    // What a move costs, four times slower.
    await o.open(a); await sleep(500); await ears(a); await a.slow(4); const y1 = await grab(); let c; await t.down(x, y1); c = await cost(a.cdp, async () => { await t.to(x, y1 + 120, 700); await t.to(x, y1 + 10, 700); }); await sleep(200); await t.up(0); await a.slow(1); say(name, "one move, four times slower", c.ms < 8 && c.elements < 150, says(c));
  } catch (e) { say(name, "the walk itself", false, String(e).replace(/\s+/g, " ").slice(0, 260)); await a.shot(`fail-${tag}-${name}`); }
  const bad = a.said.filter((q) => /THROWN/.test(q) && !/not implemented on android/.test(q)); if (bad.length) say(name, "no error", false, bad.join(" ").slice(0, 200)); console.log(`   (${name}: ${((Date.now() - t00) / 1000).toFixed(0)} s)`); await a.ctx.close();
}
await b.close();
