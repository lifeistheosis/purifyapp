// How heavy a profile is (N47): a member's sheet opened from Community by a finger, standing, pulled and read down, and the
// editor at rest, a tool of it opened, and one choice. At his phone's size, the processor six times slower, motion on, the
// server 0.25 s late. Standing is taken twice: while an effect still falls, and when all that moves has had its time.
//
//   node measure.mjs <export before> <export now> [rounds]     both in turn, round by round; the middle of each figure
//   APP_OUT=<export> node measure.mjs one                      one round of one export, as numbers
//
// Nothing else may run beside it. "Drawing" is this computer's processor at work where a phone has a chip for it: it
// compares two builds and is no phone's time. The trace is read as in ../../lag/measure (lib.mjs).
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const [what, other, rounds = "5"] = process.argv.slice(2);
const middle = (a) => { const s = a.filter((x) => x !== null && x !== undefined).sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : null; };

if (what !== "one") {
  const runs = { before: [], now: [] };
  for (let i = 0; i < Number(rounds); i++) {
    // Each goes first as often: a computer warms up, and tires.
    for (const side of i % 2 ? ["now", "before"] : ["before", "now"]) {
      const said = execFileSync(process.execPath, [fileURLToPath(import.meta.url), "one"], { env: { ...process.env, APP_OUT: side === "before" ? what : other }, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
      runs[side].push(JSON.parse(said.trim().split("\n").at(-1)));
    }
  }
  const keys = [...new Set([...runs.before, ...runs.now].flatMap((r) => Object.keys(r)))];
  console.log(`${"the middle of " + rounds + " rounds".padEnd(20)}`.padEnd(64), "before".padStart(8), "now".padStart(8));
  for (const k of keys) console.log(k.padEnd(64), String(middle(runs.before.map((r) => r[k])) ?? "-").padStart(8), String(middle(runs.now.map((r) => r[k])) ?? "-").padStart(8), `   ${runs.before.map((r) => r[k]).join(" ")} | ${runs.now.map((r) => r[k]).join(" ")}`);
  process.exit(0);
}

const { go, launch, openApp, sleep } = await import("../../../system/checks/lib.mjs");
const { sums, frames } = await import("../../lag/measure/lib.mjs");
const { answers, DRESSED, sheetDay } = await import("./sample.mjs");
const CATS = ["devtools.timeline", "toplevel", "viz", "blink.user_timing"];
const LATE = Number(process.env.LATE ?? 250), SLOW = Number(process.env.SLOW ?? 6);
const b = await launch(), row = {};

/**
 * Playwright puts a touch listener of its own on each page, one the browser has to wait for: with it every scroll is driven by
 * the page's own thread, which no reader's is (found January 1, ../../lag/measure/open.mjs). It is taken away in the page's
 * world and in the tool's, and the app is started anew without it.
 */
const withoutTheToolsOwn = () => { const add = EventTarget.prototype.addEventListener; EventTarget.prototype.addEventListener = function (kind, fn, how) { if (/^touch/.test(kind) && String(fn).includes("_hitTargetInterceptor")) return; return add.call(this, kind, fn, how); }; };
async function opened(to, o) {
  const app = await openApp(b, to, { ...o, store: { "purify.motion.device": "ok", "purify.motion.device.at": String(Date.now()) } });
  await app.ctx.addInitScript(withoutTheToolsOwn);
  app.cdp.on("Runtime.executionContextCreated", ({ context }) => { if (/playwright/.test(context.name)) app.cdp.send("Runtime.evaluate", { contextId: context.id, expression: `(${withoutTheToolsOwn})()` }).catch(() => {}); });
  await app.cdp.send("Runtime.enable");
  await go(app.page, to); await sleep(3200);
  return app;
}

/** A script beside the page's own, with the browser's true clock: the checks hold the page's clock still, and its marks with it. */
async function beside(cdp) {
  const { frameTree } = await cdp.send("Page.getFrameTree");
  const { executionContextId: contextId } = await cdp.send("Page.createIsolatedWorld", { frameId: frameTree.frame.id });
  return async (f) => (await cdp.send("Runtime.evaluate", { contextId, expression: `(${f})()`, returnByValue: true })).result.value;
}

/** What a moment costs: the page's own work, its longest stop, the drawing and the widest gap between two pictures. */
async function during(page, ask, f) {
  await b.startTracing(page, { categories: CATS });
  await ask(() => performance.mark("from"));
  await f();
  await ask(() => performance.mark("to"));
  const raw = JSON.parse((await b.stopTracing()).toString("utf8")), ev = Array.isArray(raw) ? raw : raw.traceEvents;
  const s = sums(ev, "from", "to");
  return { work: Math.round(s.mainAll), stop: Math.round(s.long[0] ?? 0), draw: Math.round(s.screen), perSecond: (v) => Math.round(v / s.secs), frames: frames(ev, s.t0, s.t1), secs: s.secs };
}
const finger = (cdp) => (type, p) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: p ? [p] : [] });
/** The app a while after its start: what it reads ahead once is read (lib/nav/readyAhead.ts). */
const settled = (page) => page.waitForFunction(() => performance.now() > 9000, null, { timeout: 30000 });

// ── A member's sheet ─────────────────────────────────────────────────────────────────────────────────────────────
for (const [name, cosmetics] of [["plain", { bannerColor: "#7d1d27" }], ["everything on", DRESSED]]) {
  const { page, cdp, ctx } = await opened("/community/", { day: sheetDay, answers: answers({ cosmetics }) });
  await ctx.route(/\/api\/community\/(profile|relation)/, async (r) => { await sleep(LATE); return r.fallback(); });
  const l = page.locator('article button:has-text("Anastasia")').first();
  await settled(page);
  await l.evaluate((e) => e.scrollIntoView({ block: "center" })); await sleep(700);
  const box = await l.boundingBox(), at = { x: box.x + 20, y: box.y + box.height / 2 }, touch = finger(cdp), ask = await beside(cdp);
  await ask(() => {
    window.__tap = []; window.__moved = 0; window.__last = "";
    new PerformanceObserver((list) => list.getEntries().forEach((e) => window.__tap.push([e.name, e.startTime, e.duration]))).observe({ type: "event", durationThreshold: 16 });
    // Where the sheet and what is on it stand, at each frame: the last time anything of it moved.
    const look = () => {
      const d = document.querySelector("[role=dialog]");
      if (d) {
        const said = [d, ...d.querySelectorAll("[data-profile-card], h2, [data-profile-verse], [data-profile-status]")].map((e) => { const r = e.getBoundingClientRect(); return `${Math.round(r.top)},${Math.round(r.height)}`; }).join(" ");
        if (said !== window.__last) { window.__last = said; window.__moved = performance.now(); }
      }
      requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: SLOW });
  const A = await during(page, ask, async () => { await touch("touchStart", at); await touch("touchEnd"); await sleep(2400); });
  const got = await ask(() => ({ tap: window.__tap.filter((e) => /click|pointerup|touchend/.test(e[0])).sort((x, y) => y[2] - x[2])[0], moved: window.__moved, from: performance.getEntriesByName("from").at(-1).startTime }));
  row[`${name}: first picture after the tap, ms`] = got.tap ? Math.round(got.tap[2]) : null;
  row[`${name}: the last thing that moves, ms after the tap`] = Math.round(got.moved - (got.tap?.[1] ?? got.from));
  row[`${name}: the page's work as it opens, ms`] = A.work;
  row[`${name}: its longest stop, ms`] = A.stop;
  row[`${name}: drawing as it opens, ms`] = A.draw;
  const tapped = Date.now() - 2400;
  for (const at of [4, 13]) {
    await sleep(tapped + at * 1000 - Date.now());
    const B = await during(page, ask, () => sleep(1500));
    row[`${name}: standing, ${at} s after the tap: drawing of each 1,000 ms`] = B.perSecond(B.draw);
    row[`${name}: standing, ${at} s after the tap: the page's work of each 1,000 ms`] = B.perSecond(B.work);
  }
  const card = await page.locator("[role=dialog]").first().boundingBox();
  const C = await during(page, ask, async () => {
    const g = { x: 217, y: card.y + 14 };
    await touch("touchStart", g);
    for (let i = 1; i <= 36; i++) { await touch("touchMove", { x: g.x, y: g.y + (i <= 18 ? i * 6 : 216 - i * 6) }); await sleep(13); }
    await touch("touchEnd"); await sleep(250);
  });
  row[`${name}: pulled, drawing of each 1,000 ms`] = C.perSecond(C.draw);
  const stands = () => [...document.querySelectorAll("[role=dialog] *")].reduce((most, e) => Math.max(most, e.scrollTop), 0);
  const from = await ask(stands);
  const D = await during(page, ask, async () => {
    const g = { x: 217, y: 800 };
    await touch("touchStart", g);
    for (let i = 1; i <= 30; i++) { await touch("touchMove", { x: g.x, y: g.y - i * 14 }); await sleep(13); }
    await touch("touchEnd"); await sleep(400);
  });
  row[`${name}: read down, drawing of each 1,000 ms`] = D.perSecond(D.draw);
  row[`${name}: read down, the widest gap between two pictures, ms`] = D.frames.worstGap;
  // How far it went: a sheet with nothing more to read costs nothing to read.
  row[`${name}: read down, px`] = Math.round((await ask(stands)) - from);
  await ctx.close();
}

// ── The editor ───────────────────────────────────────────────────────────────────────────────────────────────────
{
  const { page, cdp, ctx } = await opened("/account/profile/edit/", {});
  await settled(page);
  const touch = finger(cdp), ask = await beside(cdp), bench = (await page.locator(".pe-tools").count()) > 0;
  for (const [name, old, tool] of [["banner", "Banner color", "banner"], ["frame", "Avatar frame", "frame"], ["effect", "Profile effect", "effect"], ["motion", "Animated banner", "motion"]]) {
    let tile;
    if (bench) {
      const mark = await page.locator(`[data-tool="${tool}"]`).boundingBox(), at = { x: mark.x + mark.width / 2, y: mark.y + mark.height / 2 };
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: SLOW });
      const O = await during(page, ask, async () => { await touch("touchStart", at); await touch("touchEnd"); await sleep(1200); });
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
      row[`editor, ${name}: its choices opened, the page's work, ms`] = O.work;
      row[`editor, ${name}: its choices opened, its longest stop, ms`] = O.stop;
      tile = page.locator(".pe-tile").nth(2);
    } else {
      const group = page.locator(`[role$="group"][aria-label="${old}"]`).first();
      await group.evaluate((e) => e.scrollIntoView({ block: "center" })); await sleep(700);
      tile = group.locator('button,[role="radio"]').nth(2);
    }
    await sleep(900);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: SLOW });
    const R = await during(page, ask, () => sleep(1500));
    row[`editor, ${name}: at rest, the page's work of each 1,000 ms`] = R.perSecond(R.work);
    row[`editor, ${name}: at rest, drawing of each 1,000 ms`] = R.perSecond(R.draw);
    const x = await tile.boundingBox(), at = { x: x.x + x.width / 2, y: x.y + x.height / 2 };
    const T = await during(page, ask, async () => { await touch("touchStart", at); await touch("touchEnd"); await sleep(1200); });
    row[`editor, ${name}: one choice, the page's work, ms`] = T.work;
    row[`editor, ${name}: one choice, its longest stop, ms`] = T.stop;
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  }
  await ctx.close();
}
await b.close();
console.log(JSON.stringify(row));
