// The last look's own hand: an export opened as Ven's phone (434 by 964 at 2.8125, a status bar of 46, a gesture bar of 24), a thumb with
// real touch events that rolls back as it lifts, and a film of numbers: at every frame, where a thing is drawn and where the finger is.
// It stands on the last gate's app.mjs (docs/plans/v2.1/gate-final/checks), so a page can be opened as a made-up reader too.
//   WEB_PORT  the website that answers for purifyapp.net, APP_OUT  the export (the new one by default)
import fs from "node:fs";
process.env.APP_TREE ??= "/home/user/app-new";
process.env.APP_OUT ??= "/home/user/exports/new-android/out";
const app = await import("/home/user/checks/app.mjs");
export const { launch, go, openApp, sessionOf, life, OUT, TREE } = app;
export const HIS = { w: 434, h: 964, top: 46, foot: 24 };
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const PICS = process.env.PICS ?? "/home/user/122/pics";
fs.mkdirSync(PICS, { recursive: true });

/** One page of the app on his phone. `o` as openApp's, with top, foot, slow (the processor, times slower), wait. */
export async function his(b, path, o = {}) {
  const { top = HIS.top, foot = HIS.foot, slow = 1, wait = 1800, w = HIS.w, h = HIS.h, reduce = false, cold = 1, ...rest } = o;
  // Inside the phone apps the system's "reduce motion" counts for nothing (lib/ui/motionPreference.ts): the app's own setting does.
  const a = await openApp(b, { w, h, reduce, ...rest, store: { ...(reduce || process.env.LESS ? { "purify.motion": "off" } : {}), ...(rest.store ?? {}) } });
  await a.cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: { top, topMax: top, bottom: foot, bottomMax: foot, left: 0, leftMax: 0, right: 0, rightMax: 0 } });
  if (cold > 1) await a.cdp.send("Emulation.setCPUThrottlingRate", { rate: cold }); // slow from the first byte on
  await go(a.page, path);
  await a.page.waitForTimeout(wait);
  a.slow = async (n) => a.cdp.send("Emulation.setCPUThrottlingRate", { rate: n });
  if (slow > 1) await a.slow(slow);
  a.t = new Thumb(a.cdp);
  a.shot = async (name, opt = {}) => { const f = `${PICS}/${name}.png`; await a.page.screenshot({ path: f, ...opt }); return f; };
  return a;
}

/** A thumb. It goes where it is told in steps of a frame, and rolls back `roll` px against its last way before it lifts. It keeps its own time, as a hand
 *  does: a move does not wait for the page to have answered the last one (a script's finger that waits is slowed by a heavy page, and its flick is no
 *  flick any more; WAITS=1 brings that finger back). Where it comes to rest, and once it has lifted, everything it did has been heard. */
export class Thumb {
  constructor(cdp) { this.cdp = cdp; this.x = 0; this.y = 0; this.way = [0, 0]; this.sent = []; }
  async heard() { const s = this.sent; this.sent = []; await Promise.all(s); }
  async send(type) { const p = this.cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x: this.x, y: this.y, id: 1, radiusX: 12, radiusY: 12 }] }); if (process.env.WAITS) await p; else { p.catch(() => {}); this.sent.push(p); } }
  async down(x, y, flow = false) { this.x = x; this.y = y; this.way = [0, 0]; await this.send("touchStart"); if (!flow) await this.heard(); }
  async to(x, y, ms = 200, ease = (t) => t, flow = false) {
    const fx = this.x, fy = this.y, n = Math.max(1, Math.round(ms / 16)), t0 = Date.now();
    for (let i = 1; i <= n; i++) {
      const k = ease(i / n); this.x = fx + (x - fx) * k; this.y = fy + (y - fy) * k; const left = t0 + ((i - 0.5) * ms) / n - Date.now(); if (left > 0) await sleep(left); await this.send("touchMove");
    }
    const d = Math.hypot(x - fx, y - fy) || 1; if (d > 1) this.way = [(x - fx) / d, (y - fy) / d]; const left = t0 + ms - Date.now(); if (left > 0) await sleep(left); if (!flow) await this.heard();
  }
  /** Held still as a thumb is: it never stops telling, a third of a pixel here and there. */
  async hold(ms) { const x = this.x, y = this.y, way = this.way; const till = Date.now() + ms; for (let i = 0; Date.now() < till; i++) { this.x = x + (i % 3 - 1) * 0.3; this.y = y + ((i * 7) % 5 - 2) * 0.15; await this.send("touchMove"); await this.heard(); await sleep(12); } this.x = x; this.y = y; this.way = way; }
  async up(roll = 0, ms = 30) { if (roll) { const w = this.way; await this.to(this.x - w[0] * roll, this.y - w[1] * roll, ms, (t) => t, true); this.way = w; } await this.send("touchEnd"); await this.heard(); }
  /** Down, along, and up with a roll: one way, without a stop. */
  async draw(x0, y0, x1, y1, ms, roll = 4) { await this.down(x0, y0, true); await this.to(x1, y1, ms, (t) => t, true); await this.up(roll); }
}

/** Films: at each frame, for each named thing, where it is drawn, and where the finger was heard last. `things`: name to a function's source that
 *  answers an element (or a number). */
export async function film(page, things) {
  await page.evaluate((things) => {
    const f = (window.__film = { rows: [], on: true, y: null, x: null, downs: 0 });
    if (!window.__filmEars) {
      window.__filmEars = true;
      // The pointer's own events come from the first pixel; a touchmove only once the finger has gone some 15 px (the browser's own patience). Where the
      // browser takes the finger for a scroll the pointer is cancelled, and the touches go on.
      for (const n of ["pointerdown", "pointermove", "touchstart", "touchmove", "touchend", "touchcancel"]) window.addEventListener(n, (e) => {
        const g = window.__film; if (!g) return;
        if (n === "touchstart") g.downs++;
        if (n === "touchend" || n === "touchcancel") { g.x = null; g.y = null; } else { const q = e.touches ? e.touches[0] : e; g.x = q.clientX; g.y = q.clientY; }
      }, { capture: true, passive: true });
    }
    const get = Object.fromEntries(Object.entries(things).map(([k, s]) => [k, new Function(`return (${s})`)()]));
    const t0 = performance.now();
    const look = () => {
      if (!f.on || window.__film !== f) return;
      const row = { t: +(performance.now() - t0).toFixed(1), fx: f.x, fy: f.y };
      for (const [k, fn] of Object.entries(get)) {
        let v = null; try { v = fn(); } catch { v = null; }
        if (v instanceof Element) { const r = v.getBoundingClientRect(); row[k] = [+r.left.toFixed(1), +r.top.toFixed(1), +r.right.toFixed(1), +r.bottom.toFixed(1)]; } else row[k] = v;
      }
      f.rows.push(row); requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  }, things);
}
export const cut = (page) => page.evaluate(() => { const f = window.__film; if (!f) return []; f.on = false; return f.rows; });

/** The top sheet's own parts, as the hook draws them. */
export const SHEET = {
  panel: `() => { const all = [...document.querySelectorAll('[role=dialog]')].filter((d) => d.getClientRects().length); const d = all.at(-1); if (!d) return null; return d.matches('[data-word-sheet]') ? d : d.querySelector('[data-profile-card], [data-confirm-card], .will-change-transform') ?? (d.classList.contains('will-change-transform') ? d : null); }`,
};
export const sheetNow = (page) => page.evaluate((src) => {
  const p = new Function(`return (${src})`)()(); if (!p) return null;
  const r = p.getBoundingClientRect(); const d = p.closest("[role=dialog]"); const scrim = d.querySelector(":scope > button");
  const bodies = [...p.querySelectorAll("*")].filter((e) => /(auto|scroll)/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 1);
  const list = p.querySelector("[class*='overflow-y-auto']"); const b = (list ?? bodies[0]);
  return { name: d.getAttribute("aria-label") || (d.getAttribute("aria-labelledby") && document.getElementById(d.getAttribute("aria-labelledby"))?.textContent?.slice(0, 40)), top: +r.top.toFixed(1), bottom: +r.bottom.toFixed(1), left: +r.left.toFixed(1), width: +r.width.toFixed(1), h: +r.height.toFixed(1), grounded: p.hasAttribute("data-sheet-grounded"), scroll: b ? +b.scrollTop.toFixed(1) : null, room: b ? b.scrollHeight - b.clientHeight : null, over: b ? getComputedStyle(b).overflowY : null, scrim: scrim ? +(+getComputedStyle(scrim).opacity).toFixed(2) : null };
}, SHEET.panel);

/** What the browser's own record says one stretch of work cost: how often it restyled, how many elements each time and how long. */
export async function cost(cdp, run) {
  const events = []; const take = (e) => events.push(...e.value); cdp.on("Tracing.dataCollected", take);
  const done = new Promise((r) => cdp.once("Tracing.tracingComplete", r));
  await cdp.send("Tracing.start", { traceConfig: { includedCategories: ["devtools.timeline"] }, transferMode: "ReportEvents" });
  await run(); await cdp.send("Tracing.end"); await done; cdp.off("Tracing.dataCollected", take);
  const by = {}; for (const e of events) if (e.ph === "X" && (e.name === "UpdateLayoutTree" || e.name === "Layout" || e.name === "Paint" || e.name === "EventDispatch" || e.name === "FunctionCall" || e.name === "RunTask")) (by[`${e.pid}/${e.tid}`] ??= []).push(e);
  const main = Object.values(by).sort((a, z) => z.filter((e) => e.name === "UpdateLayoutTree").length - a.filter((e) => e.name === "UpdateLayoutTree").length)[0] ?? [];
  const pick = (n) => main.filter((e) => e.name === n); const mid = (a) => (a.length ? a.slice().sort((x, y) => x - y)[a.length >> 1] : 0); const sum = (a) => a.reduce((x, y) => x + y, 0);
  const s = pick("UpdateLayoutTree"), l = pick("Layout"), p = pick("Paint"), tasks = pick("RunTask").map((e) => e.dur / 1000);
  const moves = main.filter((e) => e.name === "EventDispatch" && /move$/.test(e.args?.data?.type ?? ""));
  return { moves: moves.length, restyles: s.length, elements: mid(s.map((e) => e.args?.elementCount ?? 0)), most: Math.max(0, ...s.map((e) => e.args?.elementCount ?? 0)), ms: +mid(s.map((e) => e.dur / 1000)).toFixed(2), worst: +Math.max(0, ...s.map((e) => e.dur / 1000)).toFixed(1), all: +sum(s.map((e) => e.dur / 1000)).toFixed(0), layouts: l.length, layoutMs: +mid(l.map((e) => e.dur / 1000)).toFixed(2), paints: p.length, longest: +Math.max(0, ...tasks).toFixed(0), late: tasks.filter((x) => x > 50).length };
}
export const says = (c) => `${c.moves} moves, ${c.restyles} restyles: ${c.elements} elements the middle one (most ${c.most}), ${c.ms} ms (worst ${c.worst}, all ${c.all}); ${c.layouts} layouts ${c.layoutMs} ms; longest task ${c.longest} ms, ${c.late} over 50`;

/** How a followed edge kept to the finger: `k` the thing, `i` the side (1 top, 0 left), `axis` fy or fx; the frames while the finger was down and the
 *  thing had begun to follow. The biggest step of (edge minus finger) between two frames, and how far it drifted in all. */
export function follow(rows, k, i = 1, axis = "fy", share = 1) {
  let worst = 0, at = 0, drift = 0, last = null, base = null, n = 0;
  for (const r of rows) {
    const v = Array.isArray(r[k]) ? r[k][i] : r[k]; const f = r[axis];
    if (v == null || f == null) { last = null; continue; }
    const d = v - f * share; if (base === null) base = d; if (last !== null) { const s = Math.abs(d - last); if (s > worst) { worst = s; at = r.t; } n++; } drift = Math.max(drift, Math.abs(d - base)); last = d;
  }
  return { frames: n, worst: +worst.toFixed(1), at, drift: +drift.toFixed(1) };
}
/** The biggest step a thing took in one frame, and in how long; only frames in [from, to] of the film. */
export function steps(rows, k, i = 1, from = 0, to = Infinity) {
  let j = 0, at = 0, last = null; const seen = [];
  for (const r of rows) { if (r.t < from || r.t > to) continue; const v = Array.isArray(r[k]) ? r[k][i] : r[k]; if (v == null) { last = null; continue; } if (last !== null) { const d = Math.abs(v - last.v); if (d > j) { j = d; at = r.t; } } last = { v, t: r.t }; seen.push(v); }
  return { biggest: +j.toFixed(1), at: Math.round(at), first: seen[0], end: seen.at(-1), n: seen.length };
}
/** A picture's points, read on this machine. */
const sharp = (await import("/home/user/app-new/node_modules/sharp/lib/index.js")).default;
export async function points(file) { const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true }); return { width: info.width, height: info.height, at: (x, y) => { const i = (Math.round(y) * info.width + Math.round(x)) * 4; return [data[i], data[i + 1], data[i + 2]]; } }; }
export { fs, sharp };
