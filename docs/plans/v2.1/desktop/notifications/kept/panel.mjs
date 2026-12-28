// The bell's panel, walked: its pictures, its measure on the seven palettes, and all that opens and closes it. Run in a
// copy that holds the patch, beside reader.mjs (../../../suggestions/notes/) and a built website.
//   node panel.mjs <port> <outDir> shots <name=WxH[:key,key]> ...    keys: hover, few, none, many, long, video, light, black, next (January 2), reduce, check, dpr2, a locale (ar, de, el)
//   node panel.mjs <port> <outDir> walk [WxH]
//   node panel.mjs <port> <outDir> mends                             what round 2's checker found, once more
import fs from "node:fs";
import { createRequire } from "node:module";
const root = new URL("../../../../../../", import.meta.url);
const { chromium } = createRequire(new URL("package.json", root))("playwright");
const { signIn } = await import("../../../suggestions/notes/reader.mjs");
const { checkMock, printMockCheck } = await import(new URL("scripts/mock-check.mjs", root).href);
const [PORT, out, what, ...specs] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const LOCALES = ["ar", "bg", "de", "el", "es", "fil", "fr", "hu", "id", "it", "ka", "ne", "pl", "pt", "ro", "ru", "sr", "tr", "uk", "ur"];
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });

/** A page on /discover for a made-up reader with made-up notices, the bell not yet pressed. */
async function page(w, h, k, extra = {}) {
  const now = Date.parse(k.has("next") ? "2027-01-02T18:20:00-05:00" : "2026-12-27T18:20:00-05:00");
  const ago = (m) => new Date(now - m * 60_000).toISOString();
  const n = (id, kind, actor_name, minutes, more = {}) => ({ id, kind, actor_name, actor_handle: "sample", post_id: "p1", reply_id: null, excerpt: null, read_at: minutes > 400 ? ago(minutes - 5) : null, created_at: ago(minutes), ...more });
  let rows = [n("n1", "like", "Maria", 20), n("n3", "like", "John", 70), n("n4", "like", "Anna", 95), n("n2", "reply", "Elias", 45, { excerpt: "Thank you, this helped me pray this morning." }), n("n6", "prayed", "Anna", 60 * 21, { post_id: null }), n("n8", "reply", "Sophia", 60 * 23, { post_id: "p2", excerpt: "We begin with the Psalms too." }), n("n7", "follow", "Paul", 60 * 70, { post_id: null }), n("n9", "mention", "Nicholas", 60 * 92, { post_id: "p3", excerpt: "You asked about the Creed last week." })];
  if (k.has("few")) rows = rows.slice(0, 1);
  if (k.has("none")) rows = [];
  if (k.has("many")) rows = Array.from({ length: 40 }, (_, i) => n(`m${i}`, i % 3 ? "reply" : "follow", ["Maria", "Elias", "Anna", "Paul"][i % 4], 30 + i * 200, { post_id: `p${i}`, excerpt: i % 3 ? "Thank you, this helped me pray this morning." : null }));
  if (k.has("unread")) rows = Array.from({ length: 12 }, (_, i) => n(`u${i}`, "reply", "Maria", 20 + i, { post_id: `p${i}`, excerpt: "Thank you." }));
  if (k.has("notes")) rows = ["threat", "privacy", "spam", "other"].map((reason, i) => n(`r${i}`, "removed", "", 20 + i, { post_id: null, excerpt: reason, reason, detail: reason }));
  if (k.has("long")) rows = [n("l1", "reply", "Konstantinos Papadopoulos of the Monastery of the Holy Transfiguration", 20, { excerpt: "Thank you for this. ".repeat(30) }), n("l2", "reply", "W".repeat(60), 40, { excerpt: "x".repeat(300) }), n("l3", "reply", "محمد", 60, { excerpt: "شكرا جزيلا على هذا" }), ...rows];
  const locale = [...k].find((x) => LOCALES.includes(x));
  const ctx = await b.newContext({ colorScheme: "dark", timezoneId: "America/New_York", locale: "en-US", viewport: { width: w, height: h }, deviceScaleFactor: k.has("dpr2") ? 2 : 1, reducedMotion: k.has("reduce") ? "reduce" : "no-preference", ...extra });
  if (k.has("app")) await ctx.addInitScript(() => { window.androidBridge = { postMessage() {} }; });
  await ctx.addInitScript(({ quiet }) => {
    localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify.motion.notice", "1");
    if (!localStorage.getItem("purify:whatsNewSeen")) localStorage.setItem("purify:whatsNewSeen", "2.0");
    localStorage.setItem("purify:tour", JSON.stringify({ "2.0": "finished", "2.1": "finished" }));
    if (!quiet) localStorage.setItem("purify:notificationsKept", JSON.stringify({ user: "00000000-0000-4000-8000-000000000031", reminders: { kind: "subscribed", times: { morning: "07:00", evening: "21:00" } }, community: true }));
  }, { quiet: k.has("none") || k.has("few") });
  if (locale) await ctx.addCookies([{ name: "purify_locale", value: locale, url: `http://localhost:${PORT}` }]);
  await signIn(ctx, PORT, k.has("next") ? "2027-01-02" : "2026-12-27", "1");
  const json = (r, body) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(body) });
  await ctx.route("**/api/community/notifications*", (r) => json(r, { notifications: rows, unread: rows.filter((x) => !x.read_at).length }));
  await ctx.route("**/api/notifications/videos*", (r) => json(r, { videos: k.has("video") ? [{ id: "sample-1", title: "What the Creed says, line by line", published: ago(180), picture: "/art/councils.v2.webp" }] : [] }));
  await ctx.route("**/api/shop/new*", (r) => json(r, { pieces: k.has("few") || k.has("none") ? [] : [{ slug: "sample-rope", name: "Wool prayer rope, 100 knots", published: ago(60 * 25) }] }));
  await ctx.route("**/api/notifications/removed*", (r) => json(r, { keys: [] }));
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  await p.clock.install({ time: new Date(now) });
  await p.goto(`http://localhost:${PORT}/discover`, { waitUntil: "load", timeout: 90_000 });
  await p.clock.runFor(1500); await p.waitForTimeout(700); await p.clock.runFor(1500);
  const go = async (ms = 700) => { await p.clock.runFor(ms); await p.waitForTimeout(250); await p.clock.runFor(200); };
  return { ctx, p, go, errors, bell: p.locator("[data-tour=bell]").filter({ visible: true }).first() };
}
const mode = (p, m) => p.evaluate((x) => (x ? document.documentElement.setAttribute("data-reading-mode", x) : document.documentElement.removeAttribute("data-reading-mode")), m);
const box = (p) => p.evaluate(() => { const e = document.querySelector("[data-bell-panel]"); if (!e) return null; const r = e.getBoundingClientRect(); const l = e.querySelector("[data-bell-list]"); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), foot: Math.round(innerHeight - r.bottom), side: document.documentElement.scrollWidth - innerWidth, rows: l.querySelectorAll("li").length, listScrolls: l.scrollHeight - l.clientHeight, listSide: l.scrollWidth - l.clientWidth, pinned: e.querySelector("a")?.textContent.slice(0, 40) }; });
let bad = 0;

if (what === "shots") for (const spec of specs) {
  const [name, rest] = spec.split("="); const [size, keys = ""] = rest.split(":"); const [w, h] = size.split("x").map(Number); const k = new Set(keys.split(",").filter(Boolean));
  const { ctx, p, go, bell, errors } = await page(w, h, k);
  const count = await bell.locator("[data-bell-count]").textContent().catch(() => null);
  await bell.click(); await go(); await go();
  await mode(p, k.has("light") ? "parchment" : k.has("black") ? "black" : ""); await go();
  await p.evaluate(() => Promise.all([...document.querySelectorAll("[data-bell-panel] img")].map((i) => i.decode().catch(() => {}))));
  if (k.has("hover")) await p.locator("[data-bell-panel] li").nth(1).hover(); else await p.mouse.move(4, h - 4);
  await go();
  await p.screenshot({ path: `${out}/${name}.png` });
  console.log(name, "count", count, JSON.stringify(await box(p)), errors.join(" ") || "");
  if (k.has("check")) for (const m of ["", "parchment", "black", "candlelight", "monastery", "councils", "cappadocian"]) { await mode(p, m); await go(500); if (!printMockCheck(await checkMock(p, "[data-bell-panel]", { pixels: true }), `${name} ${m || "app"}`)) { bad++; console.log("== FAIL", name, m); } else console.log("== PASS", name, m || "app"); }
  await ctx.close();
}

if (what === "walk") {
  const [w, h] = (specs[0] ?? "1440x900").split("x").map(Number);
  const say = (ok, line) => { console.log(ok ? "  ok  " : "  FAIL", line); if (!ok) bad++; };
  const up = (p) => p.locator("[data-bell-panel]").count();
  const at = (p) => p.evaluate(() => { const a = document.activeElement; return a?.matches("[data-tour=bell]") ? "bell" : a?.matches("[data-bell-panel]") ? "panel" : a?.closest("[data-bell-panel]") ? `in: ${(a.textContent || "").trim().slice(0, 34)}` : `out: ${a?.tagName} ${(a?.getAttribute("aria-label") || "").slice(0, 20)}`; });
  const fresh = async (keys = "", extra) => { const x = await page(w, h, new Set(keys.split(",").filter(Boolean)), extra); return x; };
  { const { ctx, p, go, bell, errors } = await fresh();
    await bell.focus(); await p.keyboard.press("Enter"); await go();
    say((await up(p)) === 1 && (await at(p)) === "panel", `Enter on the bell opens it and the focus goes in (${await at(p)})`);
    const path = []; for (let i = 0; i < 4; i++) { await p.keyboard.press("Tab"); path.push(await at(p)); }
    say(path.every((x) => x.startsWith("in")), `Tab walks it: ${path.join(" | ")}`);
    const seen = await p.evaluate(() => { const li = document.activeElement.closest("li"); return li ? { remove: getComputedStyle(li.querySelector("div > button")).opacity, time: getComputedStyle(li.querySelector("span.shrink-0.text-caption")).opacity } : null; });
    await go(300); say(!!seen, "a row in the keyboard's hands");
    const vis = await p.evaluate(() => { const li = document.activeElement.closest("li"); const o = (s) => Number(getComputedStyle(li.querySelector(s)).opacity); return [o(":scope > div > button"), o("span.shrink-0.text-caption")]; });
    say(vis[0] === 1 && vis[1] === 0, `Remove shows and the time gives way (${vis})`);
    await p.keyboard.press("Escape"); await go();
    say((await up(p)) === 0 && (await at(p)) === "bell", `Escape closes it and the bell has the focus (${await at(p)})`);
    await p.keyboard.press("Space"); await go(); say((await up(p)) === 1, "Space opens it"); await p.keyboard.press("Shift+Tab"); say((await at(p)) === "bell" && (await up(p)) === 1, "Shift and Tab goes back to the bell, the panel still there");
    await p.keyboard.press("Enter"); await go(); say((await up(p)) === 0, "Enter on the bell closes it"); say(!errors.length, `no page error ${errors}`); await ctx.close(); }
  { const { ctx, p, go, bell } = await fresh("few"); await bell.focus(); await p.keyboard.press("Enter"); await go(); let i = 0; while (i++ < 14 && !(await at(p)).startsWith("out")) await p.keyboard.press("Tab"); await go(); say((await up(p)) === 0, `the keyboard walked out of its end closes it, and keeps its own place (${await at(p)})`); await ctx.close(); }
  { const { ctx, p, go, bell } = await fresh(); await bell.click(); await go(); say((await up(p)) === 1, "a click opens it"); await bell.click(); await go(); say((await up(p)) === 0, "a second click on the bell closes it"); await bell.click(); await go(); await p.mouse.click(60, h - 60); await go(); say((await up(p)) === 0, `a click beside it closes it (${new URL(p.url()).pathname})`);
    await bell.click(); await go(); await p.mouse.move(w / 2, h - 30); await p.mouse.wheel(0, 500); await go(); const b1 = await box(p); say(b1 && b1.y < 120, `the page scrolled behind it, it stays under the bar (${JSON.stringify(b1)}, page at ${await p.evaluate(() => scrollY)})`); await ctx.close(); }
  { const { ctx, p, go, bell } = await fresh(); await bell.click(); await go(); const r = p.locator("[data-bell-panel] li"); const before = await r.count(); await r.nth(1).hover(); await go(300); await r.nth(1).locator("> div > button").click(); await go(900); say((await r.count()) === before - 1, `Remove takes a row away (${before} to ${await r.count()})`); const undo = p.locator("[data-bell-undo]"); say((await undo.count()) === 1, "Undo stands at its foot"); await undo.click(); await go(); say((await r.count()) === before, "Undo brings it back");
    await p.keyboard.press("Escape"); await go(); await bell.focus(); await p.keyboard.press("Enter"); await go(); await p.keyboard.press("Tab"); await p.keyboard.press("Tab"); await p.keyboard.press("Tab"); const was = await at(p); await p.keyboard.press("Enter"); await go(900); say((await at(p)).startsWith("in"), `Remove by keyboard (${was}) leaves the focus on the next row (${await at(p)})`); await p.clock.runFor(6000); await go(); say((await undo.count()) === 0, "Undo goes after its time"); await ctx.close(); }
  { const { ctx, p, go, bell } = await fresh(); await bell.click(); await go(); await p.locator("[data-bell-panel] a").first().click(); await p.waitForTimeout(2500); await go(1500); say((await up(p)) === 0 && new URL(p.url()).pathname === "/whats-new", `the picture leads to What's new (${new URL(p.url()).pathname})`); await bell.click(); await go(); await p.goBack(); await p.waitForTimeout(1500); await go(1200); say((await up(p)) === 0 && new URL(p.url()).pathname === "/discover", "Back closes it with its page"); await bell.click(); await go(); await p.locator("[data-bell-panel] li a").first().click(); await p.waitForTimeout(2000); await go(1000); say((await up(p)) === 0, `a row leads on and closes it (${p.url().replace(/^.*?\/\/[^/]*/, "")})`); await ctx.close(); }
  { const { ctx, p, go, bell } = await fresh(); await p.evaluate(() => { for (const x of Object.keys(localStorage)) if (/^sb-/.test(x)) localStorage.removeItem(x); document.cookie.split(";").forEach((c) => { const nm = c.split("=")[0].trim(); if (/^sb-/.test(nm)) document.cookie = `${nm}=;max-age=0;path=/`; }); }); await bell.click(); await go(); const words = (await p.locator("[data-bell=sign-in]").allInnerTexts()).join(" ").replace(/\s+/g, " "); const gone = (await p.locator("header [data-tour=bell]").filter({ visible: true }).count()) === 0;
    // The top bar takes its bell away once it hears the session ended, and the panel goes with it, as the sheet does today.
    say(words ? words.includes("Sign in") : gone && (await up(p)) === 0, `signed out while the page was up: ${words ? `"${words}"` : "the bar has taken its bell away, and the panel with it"}`); await p.screenshot({ path: `${out}/out.png` }); await ctx.close(); }
  { const { ctx, p, go, bell } = await fresh("none"); await bell.click(); await go(); const r = p.locator("[data-bell-panel] li"); let n = await r.count(); const n0 = n; while (n-- > 0) { await r.first().hover(); await go(300); await r.first().locator("> div > button").click(); await go(900); } await p.clock.runFor(6000); await go(); say((await r.count()) === 0, `every row removed (${n0}): "${(await p.locator("[data-bell-list]").innerText()).replace(/\s+/g, " ")}"`); await p.screenshot({ path: `${out}/empty.png` }); await ctx.close(); }
  { const { ctx, p, go, bell } = await fresh("", { hasTouch: true }); await bell.tap(); await go(); const r = p.locator("[data-bell-panel] li"); const n0 = await r.count(); const q = await r.nth(1).boundingBox(); const c = await ctx.newCDPSession(p); const T = (type, x) => c.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y: q.y + q.height / 2 }] }); await T("touchStart", q.x + q.width - 60); for (let i = 1; i <= 10; i++) await T("touchMove", q.x + q.width - 60 - i * q.width * 0.06); await T("touchEnd"); await go(900); say((await r.count()) === n0 - 1, `a finger still swipes a row away (${n0} to ${await r.count()})`); await ctx.close(); }
  { const { ctx, p, go, bell } = await fresh(); await bell.click(); await go(); await p.setViewportSize({ width: 700, height: h }); await go(1200); say((await up(p)) === 0 && (await p.locator("[role=dialog]").filter({ visible: true }).count()) === 1, "made narrow while open, it is the phone's sheet"); await p.keyboard.press("Escape"); await go(900); say((await p.locator("[role=dialog]").filter({ visible: true }).count()) === 0, "and Escape closes that"); await ctx.close(); }
  { const { ctx, p, go } = await fresh("", { viewport: { width: 390, height: 844 } }); await p.locator("[data-tour=bell]").filter({ visible: true }).first().click(); await go(1200); say((await up(p)) === 0 && (await p.locator("[role=dialog]").filter({ visible: true }).count()) === 1, "a phone's width: today's sheet"); await p.screenshot({ path: `${out}/phone.png` }); await ctx.close(); }
  { const { ctx, p, go, bell } = await fresh("unread"); const c = await bell.locator("[data-bell-count]").textContent(); say(c === "9+", `twelve unread: the bell says ${c}`); await p.screenshot({ path: `${out}/count.png`, clip: { x: w / 2, y: 0, width: w / 2, height: 90 } }); await bell.click(); await go(); await go(); say((await bell.locator("[data-bell-count]").count()) === 0, "and nothing once it was opened"); await ctx.close(); }
  { const { ctx, p, go, bell } = await fresh("app"); await bell.click(); await go(1200); say((await up(p)) === 0 && (await p.locator("[role=dialog]").filter({ visible: true }).count()) === 1, "in an app this wide (a stand-in for its bridge): the sheet"); await ctx.close(); }
  { const { ctx, p, go, bell } = await fresh(); await bell.click(); await go(); await p.locator("header [aria-haspopup]").filter({ visible: true }).last().hover(); await go(900); await p.screenshot({ path: `${out}/menu.png` }); say((await up(p)) === 0 && (await p.locator("header [aria-expanded=true]").count()) === 1, "another menu opened by a passing pointer: the panel gives way, one stands"); await p.mouse.move(60, h - 60); await go(900); await bell.click(); await go(); await p.locator("header [aria-haspopup]").filter({ visible: true }).last().click(); await go(900); await p.screenshot({ path: `${out}/menu2.png` }); say((await up(p)) === 0, "pressed, the panel gives way to it"); await ctx.close(); }
  { const { ctx, p, go, bell } = await fresh("reduce"); await p.evaluate(() => (document.documentElement.dataset.motion = "reduce")); await bell.click(); await p.clock.runFor(40); const t = await p.evaluate(() => { const e = document.querySelector("[data-bell-panel]"); return e ? getComputedStyle(e).transitionProperty : "none yet"; }); say(t === "none", `less motion: nothing slides (${t})`); await ctx.close(); }
}
if (what === "mends") {
  const say = (ok, line) => { console.log(ok ? "  ok  " : "  FAIL", line); if (!ok) bad++; };
  const up = (p) => p.locator("[data-bell-panel]").filter({ visible: true }).count();
  const at = (p) => p.evaluate(() => { const a = document.activeElement; return a?.matches("[data-bell-panel]") ? "panel" : a?.matches("[data-bell-undo]") ? "undo" : a?.matches("[data-bell-row]") ? a.dataset.bellRow : a?.closest("[data-bell-panel]") ? (a.textContent || "").trim().slice(0, 20) : a?.matches("[data-tour=bell]") ? "bell" : `out: ${a?.tagName}`; });
  const fresh = (w, h, keys = "", extra) => page(w, h, new Set(keys.split(",").filter(Boolean)), extra);
  const byKey = async ({ p, go, bell }) => { await bell.focus(); await p.keyboard.press("Enter"); await go(); };
  for (const w of [768, 820, 1024]) for (const l of ["", "fr", "el", "fil"]) { const x = await fresh(w, 1000, `notes,long${l ? `,${l}` : ""}`); await x.bell.click(); await x.go(); await x.go();
    const cut = await x.p.evaluate(() => [...document.querySelectorAll("[data-bell-list] [data-bell-row] .flex-1 .flex-1, [data-bell-list] li .text-\\[15px\\]")].filter((e) => e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1).length); const words = await x.p.locator("[data-bell-list] li").first().innerText();
    say(cut === 0, `1. ${w} ${l || "en"}: every line whole ("${words.replace(/\s+/g, " ").slice(0, 110)}")`); if (w === 768 && l === "fr") await x.p.screenshot({ path: `${out}/notes.png` }); await x.ctx.close(); }
  { const x = await fresh(1440, 900); await x.ctx.unroute("**/api/streak*"); await x.ctx.route("**/api/streak*", (r) => r.fulfill({ json: { state: "ok", current: 5, best: 23, keptToday: true, lastKept: "2026-12-27", saved: true, strip: [], today: "2026-12-27" } }));
    await x.p.clock.runFor(100); await x.p.goto(`http://localhost:${PORT}/calendar`, { waitUntil: "load" }); await x.p.waitForTimeout(400); await x.bell.click(); await x.go(300); for (let i = 0; i < 8; i++) await x.go(800);
    const modal = () => x.p.locator("[aria-modal=true]").filter({ visible: true }).count(); say((await up(x.p)) === 1 && (await modal()) === 0, "2. a saved streak is due: nothing comes over the open panel"); await x.p.keyboard.press("Escape"); for (let i = 0; i < 6; i++) await x.go(800); console.log(`       after it is put away: ${await modal()} window`); await x.ctx.close(); }
  { const x = await fresh(1440, 900, "many"); await byKey(x); await x.p.keyboard.press("Tab"); await x.go(300); say((await x.p.evaluate(() => getComputedStyle(document.activeElement, "::after").opacity)) === "1", "3. the great picture's ring stands inside it"); await x.p.screenshot({ path: `${out}/ring-picture.png` });
    let low = 0; for (let i = 0; i < 44; i++) { await x.p.keyboard.press("Tab"); await x.go(20); const over = await x.p.evaluate(() => { const r = document.activeElement.closest("li")?.getBoundingClientRect(), l = document.querySelector("[data-bell-list]").getBoundingClientRect(); return r ? r.bottom - (l.bottom - 44) : 0; }); low = Math.max(low, over); if (i === 12 || i === 13) await x.p.screenshot({ path: `${out}/ring-row-${i}.png` }); }
    say(low <= 0.5, `4. forty lines by Tab: none under the soft edge at the foot (${low.toFixed(1)})`); await x.ctx.close(); }
  { const x = await fresh(1440, 700, "many"); await byKey(x); const read = () => x.p.evaluate(() => [Math.round(scrollY), Math.round(document.querySelector("[data-bell-list]").scrollTop)]); const got = [];
    for (const key of ["PageDown", "Space", "ArrowDown", "End", "Home"]) { await x.p.keyboard.press(key); await x.go(900); await x.p.waitForTimeout(500); got.push([key, ...(await read())]); }
    const pic = await x.p.locator("[data-bell-picture]").boundingBox(); await x.p.mouse.move(pic.x + 60, pic.y + 60); await x.p.mouse.wheel(0, 300); await x.go(500); got.push(["wheel on the picture", ...(await read())]);
    say(got.every((g) => g[1] === 0) && got.slice(0, 4).every((g, i) => g[2] > (i ? got[i - 1][2] : 0)) && got[4][2] < 40 && got[5][2] > 200, `5. the keys and the wheel move the list, never the page: ${got.map((g) => g.join(" ")).join(" | ")}`); await x.ctx.close(); }
  { const x = await fresh(1180, 820); await x.bell.click(); await x.go(); const n = await x.p.locator("[data-bell-list] li .text-paper").count(); await x.p.setViewportSize({ width: 820, height: 1180 }); await x.p.waitForTimeout(400); await x.go(900); const one = await up(x.p); const bell = () => x.p.locator("[data-tour=bell]").filter({ visible: true }).first(); const said = await bell().getAttribute("aria-expanded"); await x.p.setViewportSize({ width: 1180, height: 820 }); await x.p.waitForTimeout(400); await x.go(900); const two = await up(x.p); await x.p.keyboard.press("Escape"); await x.go(900);
    say(one === 1 && said === "true" && two === 1 && (await x.p.locator("[data-bell-panel]").count()) === 0, `6. a tablet turned and turned back: the panel stays with the bell in sight (${one}, ${said}, ${two}), and one Escape closes it (${n} bright words)`); await x.ctx.close(); }
  { const x = await fresh(1440, 900); await byKey(x); for (let i = 0; i < 3; i++) await x.p.keyboard.press("Tab"); const row = await x.p.evaluate(() => document.activeElement.closest("li")?.querySelector("[data-bell-row]")?.dataset.bellRow); await x.p.keyboard.press("Enter"); await x.go(900); const next = await at(x.p); await x.p.keyboard.press("Tab"); const u = await at(x.p); await x.p.keyboard.press("Shift+Tab"); const back = await at(x.p); await x.p.keyboard.press("Tab"); await x.p.keyboard.press("Tab"); const on = await at(x.p); await x.p.keyboard.press("Shift+Tab"); await x.p.keyboard.press("Tab"); await x.p.keyboard.press("Enter"); await x.go(500); const restored = await at(x.p);
    say(u === "undo" && back === next && on === "Remove" && restored === row, `7. Undo by keyboard: from ${next} one Tab to ${u}, back to ${back}, on to ${on}; undone, the focus is on the line that came back (${restored})`);
    await x.p.keyboard.press("Tab"); await x.p.keyboard.press("Enter"); await x.go(900); const n2 = await at(x.p); const word = await x.p.locator("[data-bell-panel] > div [role=status]").textContent(); await x.p.keyboard.press("Tab"); await x.p.clock.runFor(6000); await x.go(); say((await at(x.p)) === n2 && word === "Removed", `   out of time while on Undo, the focus is on ${await at(x.p)}; the line said "${word}"`); await x.ctx.close(); }
  for (const w of [768, 844, 1024, 1150, 1230, 1440, 1920]) { const x = await fresh(w, 900); await x.bell.click(); await x.go(); await x.go(); const e = await x.p.evaluate(() => { const pr = document.querySelector("[data-bell-panel]").getBoundingClientRect().right; const bar = Math.max(...[...document.querySelectorAll("header a, header button")].filter((q) => !q.closest("[data-bell-panel]") && q.getClientRects().length).map((q) => q.getBoundingClientRect().right)); return [Math.round(pr), Math.round(bar)]; }); say(Math.abs(e[0] - e[1]) <= 3, `   ${w} wide: the panel ends at ${e[0]}, the bar at ${e[1]}`); await x.ctx.close(); }
  { const x = await fresh(1440, 900); await x.bell.click(); await x.go(); const d = await x.p.locator("[data-door-tiles] a, [data-door-grid] a").filter({ visible: true }).last().boundingBox(); await x.p.mouse.click(d.x + 20, Math.min(880, d.y + 20)); await x.p.waitForTimeout(900); await x.go(900); say((await up(x.p)) === 0 && new URL(x.p.url()).pathname === "/discover", `   a click on a card beside it closes it and opens nothing (${new URL(x.p.url()).pathname})`);
    const door = x.p.locator("[data-door-tiles] a, [data-door-grid] a").filter({ visible: true }).first(); await door.click(); await x.p.waitForTimeout(1800); await x.go(900); say(new URL(x.p.url()).pathname !== "/discover", `   the next click is the reader's (${new URL(x.p.url()).pathname})`); await x.bell.click(); await x.go(); await x.p.locator("header nav a").filter({ visible: true }).first().click(); await x.p.waitForTimeout(1800); await x.go(900); say((await up(x.p)) === 0 && new URL(x.p.url()).pathname === "/prayers/today", `   the bar's own links open at once (${new URL(x.p.url()).pathname})`); await x.ctx.close(); }
  for (const [w, h] of [[1440, 900], [390, 844]]) { const x = await fresh(w, h); const said = []; x.p.on("console", (m) => { if (/view-transition|ViewTransition/i.test(m.text())) said.push(m.text().slice(0, 120)); }); await x.bell.click(); await x.go(900); await x.p.locator('[data-bell-panel] a[href*="whats-new"], [role=dialog] a[href*="whats-new"]').first().click(); await x.p.waitForTimeout(2500); await x.go(1500); say(!said.length && /whats-new/.test(x.p.url()), `9. ${w}: the picture goes into What's new with nothing to say about two of one name ${said[0] ?? ""}`); await x.ctx.close(); }
}
await b.close();
console.log(bad ? `${bad} FAILED` : "all well");
process.exit(bad ? 1 : 0);
