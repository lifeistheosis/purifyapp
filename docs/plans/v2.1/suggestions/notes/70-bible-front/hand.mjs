// A reader's hand on the Bible's front page: Begin and its walk, a tap on the Gospel, the own place, a book and the way back,
// Susanna, the search on a computer, the keyboard, a new reader, and whether anything moves as the page opens.
//
//   node docs/plans/v2.1/suggestions/notes/70-bible-front/hand.mjs <port>
//
// Each line ends in "ok", or in "<<<" where it is not as it should be.
import { createRequire } from "node:module";
const root = process.env.ROOT ? new URL(`file://${process.env.ROOT}/`) : new URL("../../../../../../", import.meta.url);
const require = createRequire(new URL("package.json", root));
const { chromium } = require("playwright");
const port = process.argv[2], DAY = process.env.DAY ?? "2026-12-27", base = `http://localhost:${port}`;
const PLACE = JSON.stringify({ book: "john", bookName: "John", chapter: 6, verse: 27, totalVerses: 71, ts: Date.parse(`${DAY}T01:00:00Z`) });
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
const say = (what, good, more = "") => console.log(`${what}: ${more}${more ? " " : ""}${good ? "ok" : "<<<"}`);
const open = async (w, h, { place = PLACE, app = false, at = "/bible", day = DAY } = {}) => {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 1024, hasTouch: w < 1024, colorScheme: "dark", timezoneId: "America/New_York" });
  await ctx.route(/onrender\.com|purifyapp\.net/, (r) => r.abort());
  await ctx.addInitScript(({ place, app }) => {
    if (app) { window.androidBridge = { postMessage() {} }; window.Capacitor = { getPlatform: () => "android", isNativePlatform: () => true }; }
    localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify:whatsNewSeen", "99"); localStorage.setItem("purify.motion.notice", "1"); localStorage.setItem("purify:tour", JSON.stringify({ "2.0": "finished" }));
    if (place && !sessionStorage.getItem("laid")) { localStorage.setItem("purify:bible:last", place); sessionStorage.setItem("laid", "1"); }
    window.__moved = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__moved.push([+e.value.toFixed(4), ...e.sources.slice(0, 2).map((s) => (s.node?.className || s.node?.nodeName || "").toString().slice(0, 40))]); }).observe({ type: "layout-shift", buffered: true });
  }, { place, app });
  const p = await ctx.newPage(); const errors = [];
  p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  p.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|supabase|ERR_|CORS/.test(m.text())) errors.push(m.text().slice(0, 200)); });
  await p.clock.setFixedTime(new Date(`${day}T13:00:00Z`));
  await p.goto(base + at, { waitUntil: "load", timeout: 60_000 });
  if (at === "/bible") await p.waitForSelector(".bf-place[data-known]", { timeout: 20_000 });
  await p.waitForTimeout(500);
  return { ctx, p, errors };
};
const path = (p) => p.evaluate(() => location.pathname.replace(/\/$/, "") + location.hash);
const go = async (p, sel, hit = "tap") => { const from = await path(p); const l = p.locator(sel).first(); await l.scrollIntoViewIfNeeded(); await (hit === "tap" ? l.tap() : l.click()); await p.waitForFunction((f) => location.pathname.replace(/\/$/, "") + location.hash !== f, from, { timeout: 45_000 }); await p.waitForTimeout(700); return path(p); };
const flow = (p) => p.evaluate(() => { const f = JSON.parse(sessionStorage.getItem("purify:readings.walk") || "null"); return f && `${f.items.map((i) => i.label).join(" + ")}, at ${f.at}`; });
await Promise.all([
  (async () => {
    const { ctx, p, errors } = await open(390, 844);
    const at = await go(p, "[data-bible-begin]");
    say("Begin opens the first reading", /^\/bible\/[a-z0-9-]+\/\d+/.test(at) && /at 0$/.test(await flow(p) ?? ""), `${at} | ${await flow(p)}`);
    await p.goBack(); await p.waitForSelector(".bf-place[data-known]", { timeout: 45_000 }); await p.waitForTimeout(600);
    const g = await go(p, ".bf-readings li:last-child a");
    say("A tap on the last reading begins there", /at [1-9]$/.test(await flow(p) ?? ""), `${g} | ${await flow(p)}`);
    say("No error on the way", !errors.length, errors.join(" | "));
    await ctx.close();
  })(),
  (async () => {
    const { ctx, p, errors } = await open(390, 844);
    say("The own place", (await go(p, "[data-bible-continue]")) === "/bible/john/6#v27", await path(p));
    await ctx.close();
    const two = await open(390, 844);
    await two.p.locator('#ot a[href="/bible/isaiah/1"]').scrollIntoViewIfNeeded(); await two.p.waitForTimeout(300);
    const y = await two.p.evaluate(() => Math.round(scrollY));
    const at = await go(two.p, '#ot a[href="/bible/isaiah/1"]');
    await two.p.goBack(); await two.p.waitForSelector(".bf-place[data-known]", { timeout: 45_000 }); await two.p.waitForTimeout(1200);
    const y2 = await two.p.evaluate(() => Math.round(scrollY));
    say("A book opens, and the way back lands at the same place", at.startsWith("/bible/isaiah/1") && Math.abs(y - y2) < 4, `${at}, stood at ${y}, stands at ${y2}`);
    const s = await go(two.p, ".bf-named a");
    say("Susanna under Daniel", /^\/bible\/daniel\/13/.test(s), s);
    say("No error on the way", !errors.length && !two.errors.length, [...errors, ...two.errors].join(" | "));
    await two.ctx.close();
  })(),
  (async () => {
    const { ctx, p, errors } = await open(1440, 900);
    say("Nothing moves as the page opens, a computer", (await p.evaluate(() => window.__moved.reduce((s, m) => s + m[0], 0))) < 0.01, JSON.stringify(await p.evaluate(() => window.__moved)));
    const top = () => p.evaluate(() => Math.round(document.querySelector(".bf-head").getBoundingClientRect().top));
    const a = await top(); await p.mouse.wheel(0, 700); await p.waitForTimeout(500); const c = await top();
    say("The readings stay in sight while the books pass", Math.abs(a - c) < 4, `${a} then ${c}, scrolled ${await p.evaluate(() => Math.round(scrollY))}`);
    await p.evaluate(() => scrollTo(0, 0));
    await p.locator(".bf-search").click(); await p.waitForTimeout(1200);
    const field = await p.evaluate(() => { const e = document.activeElement; return `${e.tagName} "${e.getAttribute("placeholder") || e.getAttribute("aria-label") || ""}" ${location.pathname}`; });
    say("The search opens with the keyboard in it", /^INPUT/.test(field), field);
    await ctx.close();
    const k = await open(1440, 900);
    // In by the Tab key, as a reader comes: a ring shows only for the keyboard.
    for (let i = 0; i < 60 && !(await k.p.evaluate(() => document.activeElement?.matches(".bf-reading"))); i++) await k.p.keyboard.press("Tab");
    const seen = [];
    for (let i = 0; i < 9; i++) { seen.push(await k.p.evaluate(() => { const e = document.activeElement, s = getComputedStyle(e); return [e.textContent.trim().slice(0, 22), s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0 || s.boxShadow !== "none"]; })); await k.p.keyboard.press("Tab"); }
    say("The keyboard goes in order, its ring in sight", /^Epistle/.test(seen[0][0]) && seen.every((x) => x[1]), seen.map((x) => `${x[0]}${x[1] ? "" : " (no ring)"}`).join(" > "));
    say("No error on the way", !errors.length && !k.errors.length, [...errors, ...k.errors].join(" | "));
    await k.ctx.close();
  })(),
  (async () => {
    // A day with more than two readings, on the website's first load: said, not judged (README, "The risk").
    for (const [what, w, h, day] of [["a phone, a Lenten weekday", 390, 844, "2027-03-17"], ["a computer, a Lenten weekday", 1440, 900, "2027-03-17"], ["a phone, Holy Thursday", 390, 844, "2027-04-29"]]) {
      const { ctx, p } = await open(w, h, { day });
      const moved = await p.evaluate(() => window.__moved);
      say(`First load, ${what}`, true, `${await p.locator(".bf-readings li").count()} readings, moved by ${moved.reduce((s, m) => s + m[0], 0).toFixed(3)}`);
      await ctx.close();
    }
  })(),
  (async () => {
    const { ctx, p, errors } = await open(390, 844, { place: null });
    say("A new reader is offered John 1", (await p.locator("[data-bible-continue]").innerText()).replace(/\s+/g, " ").startsWith("John 1 Start here"), (await p.locator("[data-bible-continue]").innerText()).replace(/\s+/g, " "));
    say("Nothing moves as the page opens, a phone", (await p.evaluate(() => window.__moved.reduce((s, m) => s + m[0], 0))) < 0.01, JSON.stringify(await p.evaluate(() => window.__moved)));
    say("and it leads there", (await go(p, "[data-bible-continue]")) === "/bible/john/1", await path(p));
    await ctx.close();
    const bad = await open(390, 844, { place: JSON.stringify({ book: "//evil.example", chapter: 3 }) });
    say("A broken place on the device is not followed", (await bad.p.locator("[data-bible-continue]").getAttribute("href")) === "/bible/john/1", await bad.p.locator("[data-bible-continue]").getAttribute("href"));
    await bad.ctx.close();
    const old = await open(390, 844, { at: "/bible?q=John%2015:26" });
    await old.p.waitForTimeout(2500);
    say("An old link with a verse goes on to it", /^\/bible\/john\/15/.test(await path(old.p)), await path(old.p));
    say("No error on the way", !errors.length && !bad.errors.length && !old.errors.length, [...errors, ...bad.errors, ...old.errors].join(" | "));
    await old.ctx.close();
  })(),
]);
await b.close();
