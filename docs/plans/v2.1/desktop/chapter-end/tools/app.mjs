// The end in the app's own export. node app.mjs measure|shots|pull   (OUT = the export)
import { createRequire } from "node:module";
import fs from "node:fs";
const { serveLikeTheShell, go, NATIVE_UA, IPAD_UA } = await import(process.env.B + "/copy/scripts/lib/shell-server.mjs");
const { chromium } = createRequire("/opt/node22/lib/node_modules/")("playwright");
const OUT = process.env.OUT ?? process.env.B + "/copy/out";
const [what = "measure", dir] = process.argv.slice(2);
const b = await chromium.launch();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const d = new Date(), today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const plan = { "purify:plans.session": JSON.stringify({ planId: "john", day: 0, items: [{ book: "john", chapter: 1 }, { book: "john", chapter: 2 }], at: 0, on: today }) };
const walk = (range) => ({ "purify:readings.walk": JSON.stringify({ day: today, items: [{ places: [{ book: "john", chapter: 1, ranges: [range] }], label: "John", kind: "gospel" }, { places: [{ book: "acts", chapter: 1, ranges: [[1, 8]] }], label: "Acts 1:1-8", kind: "epistle" }], at: 0, part: 0 }) });
export async function open(at, { w = 390, h = 844, l, set = {}, session = {}, posts = 0, scale = 1, reduce } = {}) {
  const pad = w >= 700;
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale, isMobile: true, hasTouch: true, colorScheme: "dark", userAgent: pad ? IPAD_UA : NATIVE_UA, reducedMotion: reduce ? "reduce" : "no-preference" });
  await ctx.addInitScript(([s, ss]) => { for (const [k, v] of Object.entries(s)) if (localStorage.getItem(k) === null) localStorage.setItem(k, v); for (const [k, v] of Object.entries(ss)) if (sessionStorage.getItem(k) === null) sessionStorage.setItem(k, v);
    window.__log = []; const push = history.pushState; history.pushState = function (...a) { window.__log.push(["push", performance.now()]); return push.apply(this, a); };
    for (const t of ["touchstart", "touchmove", "touchend"]) addEventListener(t, () => window.__log.push([t, performance.now()]), { passive: true, capture: true });
    new MutationObserver((ms) => { for (const m of ms) window.__log.push([(m.attributeName === "data-held" ? "held " : m.attributeName + " ") + m.target.hasAttribute(m.attributeName), performance.now()]); }).observe(document, { subtree: true, attributes: true, attributeFilter: ["data-held", "data-moment"] });
  }, [{ "purify:onboarded": "99", "purify:whatsNewSeen": "99", "purify.motion.device": "ok", "purify.motion.device.at": String(Date.now()), ...(l ? { "CapacitorStorage.purify_locale": l } : {}), ...set }, session]);
  await serveLikeTheShell(ctx, OUT, {});
  await ctx.route("**/api/community/posts**", (r) => r.fulfill({ json: { posts: [] }, headers: { "access-control-allow-origin": "https://localhost", "access-control-allow-credentials": "true", "access-control-allow-headers": "*" } }));
  if (l) await ctx.addCookies([{ name: "purify_locale", value: l, url: "https://localhost" }]);
  const page = await ctx.newPage();
  await go(page, `/bible/${at}/`);
  await page.waitForSelector("[data-verse]", { timeout: 20000 });
  await page.waitForTimeout(1500);
  const cdp = await ctx.newCDPSession(page);
  const touch = (type, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: y === null ? [] : [{ x: w / 2, y: Math.round(y) }] });
  const drag = async (from, by, { steps = 10, rest = 0 } = {}) => { await touch("touchStart", from); for (let i = 1; i <= steps; i++) { await touch("touchMove", from + (by * i) / steps); await sleep(16); } await sleep(rest); await touch("touchEnd", null); };
  return { ctx, page, drag, w, h };
}
const facts = (page) => page.evaluate(() => { const v = [...document.querySelectorAll("[data-verse]")].at(-1).getBoundingClientRect(); const H = document.documentElement.scrollHeight; const last = document.querySelector("#chapter-end")?.getBoundingClientRect(); const row = document.querySelector("[data-way-on]")?.getBoundingClientRect(); return { room: H - innerHeight, lastVerseEndsAt: +(v.bottom / innerHeight).toFixed(2), lastVerseStartsAt: +(v.top / innerHeight).toFixed(2), kept: JSON.parse(localStorage.getItem("purify:bible:last") ?? "{}").verse, of: document.querySelectorAll("[data-verse]").length, finishAt: last ? Math.round(last.top) : null, rowAt: row ? Math.round(row.top) : null, side: document.documentElement.scrollWidth - innerWidth, says: document.querySelector("[data-running-line]")?.textContent ?? null }; });
const pool = async (jobs, n = 3) => { let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < jobs.length) { const j = jobs[i++]; try { await j(); } catch (e) { console.log("ERR", String(e).slice(0, 300)); } } })); };
const C = { "john/1": {}, "revelation/22": {}, "psalms/116": {}, "psalms/133": {}, "plan": { at: "john/1", session: plan }, "readings to the end": { at: "john/1", session: walk([35, 51]) }, "readings mid": { at: "john/1", session: walk([1, 17]) } };
const SIZES = [[390, 844], [440, 956], [507, 1180], [820, 1180], [1180, 820], [1024, 1366], [1366, 1024]];
if (what === "measure") await pool(SIZES.flatMap(([w, h]) => Object.entries(C).map(([n, { at = n, session }]) => async () => {
  const r = await open(at, { w, h, session }); await r.page.evaluate(() => scrollTo({ top: 1e6, behavior: "instant" })); await sleep(1500);
  console.log(`${w}x${h}`.padEnd(10), n.padEnd(20), JSON.stringify(await facts(r.page))); await r.ctx.close(); })), 4);
if (what === "shots") { fs.mkdirSync(dir, { recursive: true });
  const S = { "app-phone": ["john/1", {}], "app-rest": ["john/1", { rest: 1 }], "app-ar": ["john/1", { l: "ar", rest: 1 }], "app-short": ["psalms/116", { rest: 1 }], "app-short2": ["psalms/133", { rest: 1 }], "app-last": ["revelation/22", { rest: 1 }], "app-plan": ["john/1", { session: plan, rest: 1 }], "app-readings": ["john/1", { session: walk([35, 51]), rest: 1 }], "app-tablet": ["john/1", { w: 1024, h: 1366, rest: 1 }], "app-tablet-short": ["psalms/116", { w: 1024, h: 1366, rest: 1 }], "app-carried": ["john/1", { set: { "purify.bible.onwardSeen": "1" }, rest: 1 }] };
  await pool(Object.entries(S).map(([n, [at, o]]) => async () => { const r = await open(at, { ...o, scale: 2 }); await r.page.evaluate((rest) => { const v = [...document.querySelectorAll("[data-verse]")].at(-1).getBoundingClientRect(); scrollBy({ top: rest ? 1e6 : v.bottom - innerHeight * 0.235, behavior: "instant" }); }, o.rest); await sleep(2400); await r.page.screenshot({ path: `${dir}/${n}.jpg`, type: "jpeg", quality: 85 }); console.log(n.padEnd(18), JSON.stringify(await facts(r.page))); await r.ctx.close(); })); }
if (what === "pull") { const T = (n, at, o, f) => async () => { const r = await open(at, o); await r.page.evaluate(() => scrollTo({ top: 1e6, behavior: "instant" })); await sleep(o.settle ?? 2600); await r.page.evaluate(() => { window.__log = []; }); await f(r); await sleep(1800); const x = await r.page.evaluate(() => ({ log: window.__log, at: location.pathname, y: Math.round(scrollY) })); const t0 = x.log.find((e) => e[0] === "touchmove")?.[1] ?? x.log[0]?.[1]; const w = (k) => { const e = x.log.find((e) => e[0] === k); return e ? Math.round(e[1] - t0) : null; }; console.log(n.padEnd(46), JSON.stringify({ at: x.at, y: x.y, held: w("held true"), letgo: w("held false"), pushed: w("push") })); await r.ctx.close(); };
  await pool([
    T("john 1, a pull held", "john/1", {}, (r) => r.drag(r.h * 0.6, -200, { rest: 900 })),
    T("john 1, a pull let go", "john/1", {}, (r) => r.drag(r.h * 0.6, -200)),
    T("john 1, 20px", "john/1", {}, (r) => r.drag(r.h * 0.6, -20, { steps: 3 })),
    T("john 1, down again", "john/1", {}, (r) => r.drag(r.h * 0.3, 250)),
    T("john 1, runs out at the end", "john/1", {}, async (r) => { await r.page.evaluate(() => scrollBy({ top: -150, behavior: "instant" })); await sleep(400); await r.drag(r.h * 0.8, -400); }),
    T("john 1, keep scrolling off", "john/1", { set: { "purify.reader.keepScrolling": "0" } }, (r) => r.drag(r.h * 0.6, -200, { rest: 900 })),
    T("revelation 22, a pull held", "revelation/22", {}, (r) => r.drag(r.h * 0.6, -200, { rest: 900 })),
    T("a plan's day, a pull held", "john/1", { session: plan }, (r) => r.drag(r.h * 0.6, -200, { rest: 900 })),
    T("the day's readings, a pull held", "john/1", { session: walk([35, 51]) }, (r) => r.drag(r.h * 0.6, -200, { rest: 900 })),
    T("psalm 116 from its top, one swipe", "psalms/116", {}, async (r) => { await r.page.evaluate(() => scrollTo({ top: 0, behavior: "instant" })); await sleep(500); await r.drag(r.h * 0.7, -300); }),
    T("psalm 116 on a tablet, from its top, one swipe", "psalms/116", { w: 1024, h: 1366 }, async (r) => { await r.page.evaluate(() => scrollTo({ top: 0, behavior: "instant" })); await sleep(500); await r.drag(r.h * 0.7, -300); }),
  ]); }
if (process.argv[1].endsWith("app.mjs")) await b.close();
