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
  return { work: Math.round(s.mainAll), stop: Math.round(s.long[0] ?? 0), draw: Math.round(s.screen), perSecond: (v) => Math.round(v / s.secs), frames: frames(ev, s.t0, s.t1), secs: s.secs, at: ev.filter((e) => e.name === "Display::DrawAndSwap" && e.ts >= s.t0 && e.ts <= s.t1).map((e) => Math.round((e.ts - s.t0) / 1000)).sort((x, y) => x - y) };
}
const finger = (cdp) => (type, p) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: p ? [p] : [] });
/**
 * A finger that moves every 16 ms whatever the page is doing, as a true one does: waiting for the page to take each move in
 * makes the finger as slow as the page, and a picture can then come no oftener.
 */
async function swipe(touch, from, way, steps = 50) {
  const begun = Date.now(), sent = [];
  await touch("touchStart", from);
  for (let i = 1; i <= steps; i++) {
    await sleep(Math.max(0, begun + i * 16 - Date.now()));
    sent.push(touch("touchMove", { x: from.x, y: from.y + way(i / steps) }));
  }
  await Promise.all(sent);
  await touch("touchEnd");
}
/** Pictures a second while the finger is well on its way, of the sixty the screen can show. */
const aSecond = (at) => Math.round(at.filter((t) => t >= 200 && t < 800).length / 0.6);
/** The app a while after its start: what it reads ahead once is read (lib/nav/readyAhead.ts). */
const settled = (page) => page.waitForFunction(() => performance.now() > 9000, null, { timeout: 30000 });

// ── A member's sheet ─────────────────────────────────────────────────────────────────────────────────────────────
/** Community with the member's name in the middle of the screen, ready to be tapped, the processor slowed. */
async function beforeTheTap(cosmetics) {
  const { page, cdp, ctx } = await opened("/community/", { day: sheetDay, answers: answers({ ...MUCH, cosmetics }) });
  await ctx.route(/\/api\/community\/(profile|relation)/, async (r) => { await sleep(LATE); return r.fallback(); });
  const l = page.locator('article button:has-text("Anastasia")').first();
  await settled(page);
  await l.evaluate((e) => e.scrollIntoView({ block: "center" })); await sleep(700);
  const box = await l.boundingBox(), at = { x: box.x + 20, y: box.y + box.height / 2 }, touch = finger(cdp), ask = await beside(cdp);
  await ask(() => {
    window.__tap = [];
    new PerformanceObserver((list) => list.getEntries().forEach((e) => window.__tap.push([e.name, e.startTime, e.duration]))).observe({ type: "event", durationThreshold: 16 });
  });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: SLOW });
  const tap = async () => { await touch("touchStart", at); await touch("touchEnd"); };
  const answered = () => ask(() => window.__tap.filter((e) => /click|pointerup|touchend/.test(e[0])).sort((x, y) => y[2] - x[2])[0]);
  return { page, ctx, touch, ask, tap, answered };
}
// Enough to read in either build: the older one shows what stands under its first tab alone.
const MUCH = {
  bio: "Mother of three, baker of too much bread.\nI read the Psalms before the house wakes.\nAsk me about prosphora.\nI sing in the choir, badly.\nGlory to God for all things.", parish: "St. Nicholas Orthodox Church",
  nowReading: { label: "John 6", href: "/bible/john/6/", at: "2026-12-30T12:00:00Z" },
  links: [["instagram", "anastasia"], ["youtube", "anastasia"], ["x", "anastasia"], ["website", "anastasia.example.com"]].map(([kind, label]) => ({ kind, label, href: `https://${label}/` })),
};
for (const [name, cosmetics] of [["plain", { bannerColor: "#7d1d27" }], ["everything on", DRESSED]]) {
  // Once only looked at, frame by frame: where the sheet and what is on it stand, and the last time anything of it moved.
  // The looking is work for the page too, so nothing is counted here.
  {
    const { ctx, ask, tap, answered } = await beforeTheTap(cosmetics);
    await ask(() => {
      window.__moved = 0; window.__last = "";
      const look = () => {
        const d = document.querySelector("[role=dialog]");
        if (d) {
          const said = [...d.querySelectorAll("[data-profile-card], h2, [data-profile-verse], [data-profile-status]")].map((e) => { const r = e.getBoundingClientRect(); return `${Math.round(r.top)},${Math.round(r.height)}`; }).join(" ");
          if (said !== window.__last) { window.__last = said; window.__moved = performance.now(); }
        }
        requestAnimationFrame(look);
      };
      requestAnimationFrame(look);
    });
    await tap(); await sleep(2600);
    const t = await answered();
    row[`${name}: the last thing that moves, ms after the tap`] = Math.round((await ask(() => window.__moved)) - t[1]);
    await ctx.close();
  }
  // And once more, counted.
  const { page, ctx, touch, ask, tap, answered } = await beforeTheTap(cosmetics);
  const A = await during(page, ask, async () => { await tap(); await sleep(2400); });
  const tapped = Date.now() - 2400, t = await answered();
  row[`${name}: first picture after the tap, ms`] = t ? Math.round(t[2]) : null;
  row[`${name}: the page's work as it opens, ms`] = A.work;
  row[`${name}: its longest stop, ms`] = A.stop;
  row[`${name}: drawing as it opens, ms`] = A.draw;
  for (const at of [4, 13]) {
    await sleep(tapped + at * 1000 - Date.now());
    const B = await during(page, ask, () => sleep(1500));
    row[`${name}: standing, ${at} s after the tap: drawing of each 1,000 ms`] = B.perSecond(B.draw);
    row[`${name}: standing, ${at} s after the tap: the page's work of each 1,000 ms`] = B.perSecond(B.work);
  }
  const top = () => document.querySelector("[data-profile-card]").getBoundingClientRect().top;
  const stood = await ask(top);
  await ask(() => { window.__low = 0; window.__pull = setInterval(() => { window.__low = Math.max(window.__low, document.querySelector("[data-profile-card]").getBoundingClientRect().top); }, 100); });
  const C = await during(page, ask, async () => { await swipe(touch, { x: 217, y: stood + 14 }, (p) => 220 * Math.min(p, 1 - p)); await sleep(250); });
  const low = await ask(() => { clearInterval(window.__pull); return window.__low; });
  row[`${name}: pulled down and back, drawing of each 1,000 ms`] = C.perSecond(C.draw);
  row[`${name}: pulled down and back, the page's work of each 1,000 ms`] = C.perSecond(C.work);
  row[`${name}: pulled down and back, pictures a second`] = aSecond(C.at);
  // How far each went: a sheet that does not move, and one with nothing more to read, cost nothing.
  row[`${name}: pulled down, px`] = Math.round(low - stood);
  const stands = () => [...document.querySelectorAll("[role=dialog] *")].reduce((most, e) => Math.max(most, e.scrollTop), 0);
  const from = await ask(stands);
  const D = await during(page, ask, async () => { await swipe(touch, { x: 217, y: 800 }, (p) => -420 * p); await sleep(400); });
  row[`${name}: read down, drawing of each 1,000 ms`] = D.perSecond(D.draw);
  row[`${name}: read down, the page's work of each 1,000 ms`] = D.perSecond(D.work);
  row[`${name}: read down, pictures a second`] = aSecond(D.at);
  row[`${name}: read down, px`] = Math.round((await ask(stands)) - from);
  if (process.env.GAPS) console.error(name, "pulled, pictures at", C.at.join(" "), "| read down", D.at.join(" "));
  await ctx.close();
}

// ── The editor ───────────────────────────────────────────────────────────────────────────────────────────────────
{
  const { page, cdp, ctx } = await opened("/account/profile/edit/", {});
  await settled(page);
  // In the quiet after a start the app readies the code of its other pages (lib/nav/readyAhead.ts). That is not the editor's.
  await sleep(14000);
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
