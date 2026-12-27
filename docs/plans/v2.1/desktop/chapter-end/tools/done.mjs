// The day's readings and a plan's day, ended with the page still open; and Community's row on a short psalm. node done.mjs <origin>
import { createRequire } from "node:module";
const { chromium } = createRequire("/opt/node22/lib/node_modules/")("playwright");
const [origin] = process.argv.slice(2);
const b = await chromium.launch(); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const d = new Date(), today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const WALK = { "purify:readings.walk": JSON.stringify({ day: today, items: [{ places: [{ book: "hebrews", chapter: 11, ranges: [[1, 8]] }], label: "Hebrews", kind: "epistle" }, { places: [{ book: "matthew", chapter: 2, ranges: [[13, 23]] }], label: "Matthew 2:13-23", kind: "gospel" }], at: 1, part: 0 }) };
const PLAN = { "purify:plans.session": JSON.stringify({ planId: "john", day: 0, items: [{ book: "matthew", chapter: 2 }], at: 0, on: today }) };
const open = async (at, w, h, session = {}, feed = "none", l) => {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 1024, isMobile: w < 1024, colorScheme: "dark" });
  if (l) await ctx.addCookies([{ name: "purify_locale", value: l, url: origin }]);
  await ctx.addInitScript((s) => { for (const [k, v] of Object.entries({ "purify:onboarded": "99", "purify:whatsNewSeen": "99" })) localStorage.setItem(k, v); if (!sessionStorage.getItem("set")) { sessionStorage.setItem("set", "1"); for (const [k, v] of Object.entries(s)) sessionStorage.setItem(k, v); }
    window.__cls = []; new PerformanceObserver((x) => { for (const e of x.getEntries()) window.__cls.push(+e.value.toFixed(4)); }).observe({ type: "layout-shift", buffered: true }); }, session);
  await ctx.route("**/api/community/posts**", async (r) => { await sleep(900); return feed === "fail" ? r.abort() : r.fulfill({ json: { posts: feed === "none" ? [] : [{ id: "1", body: "x", author_name: "A", created_at: new Date().toISOString() }] } }); });
  const p = await ctx.newPage(); await p.goto(`${origin}/bible/${at}`); return { p, ctx };
};
const look = (p) => p.evaluate(() => { const top = (s) => { const e = document.querySelector(s); return e ? Math.round(e.getBoundingClientRect().top) : null; }; return { finish: top("#chapter-end"), way: top("[data-way-on]"), row: top("[data-chapter-discussed]"), src: Math.round([...document.querySelectorAll("[data-chapter-foot] p")].at(-1)?.getBoundingClientRect().top ?? -1), page: document.documentElement.scrollHeight }; });
const end = (p) => p.evaluate(() => scrollTo({ top: 1e6, behavior: "instant" }));
let bad = 0; const say = (ok, n, x) => { if (!ok) bad++; console.log(ok ? "  ok  " : "  FAIL", n, x === undefined ? "" : JSON.stringify(x)); };
for (const [w, h] of [[390, 844], [1440, 900]]) for (const [how, re] of [["Done", /^Done$/], ["the x", /^(Leave|Close|Stop)/]]) {
  const { p, ctx } = await open("matthew/2", w, h, WALK); await sleep(2500); await end(p); await sleep(800);
  const a = await look(p); await p.getByRole("button", { name: re }).filter({ visible: true }).first().click(); await sleep(900); const c = await look(p);
  say(a.finish === null && c.finish === null && c.way === null && c.row === a.row && c.src === a.src, `readings, ${how}, ${w}: nothing comes in or moves`, [a, c]);
  await p.evaluate(() => scrollTo({ top: 0, behavior: "instant" })); await sleep(500); await end(p); await sleep(700); const e = await look(p);
  say(e.finish === null && e.way !== null, `   and up and down again: the way on alone`, e);
  await p.reload(); await sleep(1500); await end(p); await sleep(900); const f = await look(p); say(f.finish !== null && f.way !== null, "   opened again: whole", f); await ctx.close();
}
{ const { p, ctx } = await open("matthew/2", 390, 844, WALK); await sleep(2000); await p.getByRole("button", { name: /^(Leave|Close|Stop)/ }).filter({ visible: true }).first().click(); await sleep(500); await end(p); await sleep(2500); await p.mouse.move(200, 400);
  const cdp = await ctx.newCDPSession(p); const t = (type, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: y ? [{ x: 195, y }] : [] }); await t("touchStart", 500); for (let i = 1; i < 10; i++) { await t("touchMove", 500 - i * 20); await sleep(16); } await sleep(700); await t("touchEnd"); await sleep(1500);
  say(new URL(p.url()).pathname === "/bible/matthew/3", "left at the top, read to the end: a pull still carries on", p.url().slice(-10)); await ctx.close(); }
{ const { p, ctx } = await open("matthew/2", 390, 844, PLAN); await sleep(2000); await end(p); await sleep(900); const a = await look(p); await p.getByRole("button", { name: /^(Leave|Close|Stop)/ }).filter({ visible: true }).first().click(); await sleep(800); const c = await look(p); say(c.way === null && c.row === a.row, "a plan's day left at the end: no way on comes in", [a, c]); await ctx.close(); }
for (const [w, h] of [[1440, 900], [1920, 970], [430, 932], [2560, 1300], [360, 740]]) for (const feed of ["none", "some", "fail"]) {
  const { p, ctx } = await open("psalms/116", w, h, {}, feed); await sleep(700); const a = await look(p); await p.evaluate(() => { window.__cls = []; }); await sleep(1500); const c = await look(p);
  say((feed === "fail" ? c.row === null : c.row !== null) && (feed !== "fail" ? c.src === a.src && c.page === a.page : true) && (await p.evaluate(() => window.__cls)).length === 0, `Psalm 116 ${w}x${h}, feed ${feed}`, [a.src, c.src, c.row, await p.evaluate(() => window.__cls)]); await ctx.close(); }
const wraps = []; for (const l of ["ar", "bg", "de", "el", "es", "fil", "fr", "hu", "id", "it", "ka", "ne", "pl", "pt", "ro", "ru", "sr", "tr", "uk", "ur"]) { const { p, ctx } = await open("psalms/116", 360, 740, {}, "none", l); await sleep(700); const a = await look(p); await sleep(1300); const c = await look(p); if (a.src !== c.src) wraps.push([l, c.src - a.src]); await ctx.close(); }
say(true, "languages whose row is taller than its room at 360", wraps);
await b.close(); console.log("bad", bad);
