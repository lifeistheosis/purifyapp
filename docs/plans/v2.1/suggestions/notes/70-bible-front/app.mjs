// The Bible's front page inside the apps' own build, opened the way a phone opens it: a cold start at the front door, then the
// router, and nothing outside the build answers, so this is also the app with no signal.
//
//   npm run build:android, or node scripts/gate/export.mjs --platform android
//   node docs/plans/v2.1/suggestions/notes/70-bible-front/app.mjs <out folder> [folder for the pictures]
//
// Each line ends in "ok", or in "<<<" where it is not as it should be.
import { createRequire } from "node:module";
const root = process.env.ROOT ? new URL(`file://${process.env.ROOT}/`) : new URL("../../../../../../", import.meta.url);
const { chromium } = createRequire(new URL("package.json", root))("playwright");
const { IPAD_UA, NATIVE_UA, go, serveLikeTheShell } = await import(new URL("scripts/lib/shell-server.mjs", root));
const [out, shots] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
// The router's own small files, which the apps' build leaves out of every page on purpose (scripts/native-build.mjs, ROUTER_FILES).
const real = (list) => list.filter((a) => !a.endsWith("__next._tree.txt"));
const say = (what, good, more = "") => console.log(`${what}: ${more}${more ? " " : ""}${good ? "ok" : "<<<"}`);
const DAYS = [["an ordinary day", "2026-12-27"], ["a Lenten weekday", "2027-03-17"], ["six readings", "2027-03-24"], ["Holy Thursday", "2027-04-29"]];
for (const [screen, w, h, ua] of [["a phone", 390, 844, NATIVE_UA], ["a small phone", 360, 740, NATIVE_UA], ["a tablet on its side", 1180, 820, IPAD_UA]]) {
  for (const [name, day] of screen === "a small phone" ? DAYS.slice(0, 1) : DAYS) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: ua, colorScheme: "dark", timezoneId: "America/New_York", serviceWorkers: "block" });
    const log = await serveLikeTheShell(ctx, out);
    await ctx.addInitScript((place) => {
      window.androidBridge = { postMessage() {} }; window.Capacitor = { getPlatform: () => "android", isNativePlatform: () => true };
      for (const k of ["purify:onboarded", "purify:whatsNewSeen"]) localStorage.setItem(k, "99");
      localStorage.setItem("purify.motion.notice", "1"); localStorage.setItem("purify:bible:last", place);
      window.__moved = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__moved.push([Math.round(e.startTime), +e.value.toFixed(4), (e.sources[0]?.node?.className ?? "").toString().slice(0, 40)]); }).observe({ type: "layout-shift", buffered: true });
    }, JSON.stringify({ book: "john", bookName: "John", chapter: 6, verse: 27, totalVerses: 71, ts: Date.parse(`${day}T01:00:00Z`) }));
    const page = await ctx.newPage(); const errors = [];
    page.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));
    await page.clock.setFixedTime(new Date(`${day}T13:00:00Z`));
    await go(page, "/"); await page.waitForFunction(() => document.documentElement.dataset.launch === "ready", null, { timeout: 20_000 }).catch(() => {}); await page.waitForTimeout(1200);
    const from = await page.evaluate(() => performance.now()), asked = log.asked.length, missing = log.missing.length;
    // What the page holds in the frame in which it first stands: all of the day's readings, and the reader's own place?
    await page.evaluate(() => { window.__first = null; const look = () => { const at = document.querySelector(".bf-head"); if (at && !window.__first) window.__first = { readings: at.querySelectorAll(".bf-readings li").length, begin: !!at.querySelector("[data-bible-begin]"), place: at.querySelector(".bf-place-name")?.textContent.trim() }; else requestAnimationFrame(look); }; look(); });
    await go(page, "/bible/"); await page.waitForSelector(".bf-place[data-known]", { timeout: 20_000 }); await page.waitForTimeout(1200);
    const seen = await page.evaluate((from) => ({ first: window.__first, readings: [...document.querySelectorAll(".bf-readings li")].map((l) => l.textContent.trim()), pic: (() => { const i = document.querySelector(".bf-pic img"); return i ? `${i.naturalWidth} wide` : "none"; })(), moved: window.__moved.filter(([t]) => t > from), wide: document.documentElement.scrollWidth - innerWidth }), from);
    say(`${screen}, ${name}: all of it in its first frame`, seen.first?.readings === seen.readings.length && seen.first.begin && /6/.test(seen.first.place ?? ""), `${seen.first?.readings} of ${seen.readings.length} readings, ${seen.first?.place};`);
    say(`   nothing moves`, seen.moved.reduce((n, [, v]) => n + v, 0) < 0.005, JSON.stringify(seen.moved));
    say(`   his picture is in the build`, /^1024/.test(seen.pic) && log.asked.slice(asked).some((a) => /bible\.(avif|webp)/.test(a)), seen.pic);
    say(`   nothing is missing, no error, nothing off its side`, !real(log.missing.slice(missing)).length && !errors.length && seen.wide <= 0, [...real(log.missing.slice(missing)), ...errors, seen.wide > 0 ? `${seen.wide} too wide` : ""].filter(Boolean).join(" | "));
    if (shots) await page.screenshot({ path: `${shots}/app-${w}-${day}.png` });
    if (name === "an ordinary day") {
      await page.locator("[data-bible-begin]").tap(); await page.waitForFunction(() => location.pathname.startsWith("/bible/") && location.pathname.length > 8, null, { timeout: 20_000 }).catch(() => {}); await page.waitForTimeout(1200);
      const at = await page.evaluate(() => ({ path: location.pathname + location.hash, walk: JSON.parse(sessionStorage.getItem("purify:readings.walk") || "null")?.items?.length, verses: document.querySelectorAll("[data-verse]").length }));
      say(`   Begin opens the first reading with no signal`, /^\/bible\/[a-z0-9-]+\/\d+\/?#v\d+/.test(at.path) && at.walk === seen.readings.length && at.verses > 5, `${at.path}, a walk of ${at.walk}, ${at.verses} verses`);
    }
    await ctx.close();
  }
}
await b.close();
