#!/usr/bin/env node
// The shop's front page on the built website, read, measured and tapped (README.md, "Checked").
//
//   node docs/plans/v2.1/desktop/shop-front/web.mjs <port> --ruler      every space against the page's one scale
//                                                          --check      checkMock with pixels, the seven palettes, English and Arabic
//                                                          --lists      the same on every other page the card and the plate stand on
//                                                          --words      all 21 languages: none cut, broken or run over
//                                                          --still      what moves as the page opens, signed in and out
//                                                          --fold       which prices a phone's browser shows before a scroll
//                                                          --tap        every control, tapped as a reader taps it
//                                                          --cut        "Last one" and "Only 2 left", whole in every list
//                                                          --shots <dir> <name>   pictures, a phone and a computer
//   --reader signs in the made-up reader; --only <text> keeps the cases whose name holds it.
//
// The website is built against stand-in.mjs, so nothing here reaches the live shop, a payment or anybody's account. A
// buy is stopped at the door: the checkout's address is refused.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const ROOT = process.cwd();
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");
const sharp = require("sharp");
const at = (p) => pathToFileURL(path.join(ROOT, p)).href;
const { SCALE, read: measure, rule } = await import(at("docs/plans/shop/front-page/ruler.mjs"));
const { signIn } = await import(at("docs/plans/v2.1/suggestions/notes/reader.mjs"));
const { WORN, checkMock, printMockCheck } = await import(at("scripts/mock-check.mjs"));

const args = process.argv.slice(2);
const PORT = args[0];
const has = (f) => args.includes(f);
const after = (f, n = 1) => args[args.indexOf(f) + n];
const ONLY = has("--only") ? after("--only") : null;
// SITE=https://purifyapp.net takes the pictures of the shop as it stands ("before"). Read only: nothing is tapped there.
const SITE = process.env.SITE ?? `http://localhost:${PORT}`;
const STAND_IN = process.env.STAND_IN ?? "http://127.0.0.1:3199";
// The server's own day: the arrival dates are written on both sides, and a clock set to another day would tell them apart.
const DAY = new Date().toISOString().slice(0, 10);
const PHONE = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });

/** A browser on the website. `desk`: a computer, with a mouse; without it a phone or a tablet, with a finger. */
async function reader({ w = 390, h = 844, l = "en", desk = w >= 1024, scale = 1, signed = has("--reader"), still = false }) {
  const ctx = await browser.newContext({
    viewport: { width: w, height: h }, deviceScaleFactor: scale, colorScheme: "dark", timezoneId: "America/New_York", locale: l === "en" ? "en-US" : l,
    isMobile: !desk, hasTouch: !desk, ...(desk ? {} : { userAgent: PHONE }), bypassCSP: true, reducedMotion: still ? "reduce" : "no-preference",
  });
  await ctx.addCookies([{ name: "purify_locale", value: l, url: SITE }]);
  await ctx.addInitScript((lang) => {
    localStorage.setItem("purify:onboarded", "99");
    localStorage.setItem("purify:whatsNewSeen", "99");
    localStorage.setItem("purify:tour", JSON.stringify({ "2.0": "finished" }));
    localStorage.setItem("purify:language", lang);
    // "Purify is better in the app" steps in once a visit, at a phone's first tap: answered already (AppNudge.tsx).
    sessionStorage.setItem("purify.appNudge.seen", "1");
    // Every View Transition, with the pseudo-elements it ran (scripts/piece-switch-walk.mjs's recorder).
    window.__vt = [];
    const start = Document.prototype.startViewTransition;
    if (start) Document.prototype.startViewTransition = function (...a) {
      const t = start.apply(this, a);
      const rec = { names: [] };
      window.__vt.push(rec);
      t.ready.then(() => { for (const an of document.getAnimations()) { const p = an.effect?.pseudoElement; if (p && !rec.names.includes(p)) rec.names.push(p); } }).catch(() => {});
      return t;
    };
  }, l);
  await ctx.route(/\/api\/(shop\/(checkout|product-view)|analytics|visit)/, (r) => r.abort());
  if (signed) await signIn(ctx, PORT, DAY);
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e.message).slice(0, 160)));
  page.on("console", (m) => { if (m.type() === "error" && /hydrat|did not match|Minified React/i.test(m.text())) errors.push(m.text().slice(0, 160)); });
  await page.clock.setFixedTime(new Date(`${DAY}T12:00:00-05:00`));
  return { ctx, page, errors };
}

/** Every photograph that shows has come; the page at its top. */
async function settled(page) {
  const tall = () => page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < (await tall()); y += 700) { await page.evaluate((to) => scrollTo({ top: to, behavior: "instant" }), y); await page.waitForTimeout(60); }
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  const missing = () => page.evaluate(() => [...document.querySelectorAll("main img")].filter((i) => { const r = i.getBoundingClientRect(); return r.width > 0 && r.left < innerWidth && r.right > 0 && !(i.complete && i.naturalWidth); }).map((i) => i.currentSrc || i.src));
  let left = await missing();
  for (let i = 0; i < 120 && left.length; i++) { await page.waitForTimeout(150); left = await missing(); }
  if (left.length) throw new Error(`${left.length} photographs did not come: ${left[0]}`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(600);
}
async function open({ to = "/shop", ...who }) {
  const got = await reader(who);
  await got.page.goto(`${SITE}${to}`, { waitUntil: "load", timeout: 60_000 });
  await got.page.locator("main .shop-vitrine, main h1").first().waitFor({ state: "attached", timeout: 30_000 });
  await got.page.waitForTimeout(500);
  await settled(got.page);
  return got;
}
const name = ({ to = "/shop", w = 390, l = "en", desk = w >= 1024, signed = has("--reader") }) => `${to === "/shop" ? "" : `${to}, `}${desk ? "a computer" : "a phone's browser"}, ${w} wide, ${l}${signed ? ", signed in" : ""}`;
/** Three at a time, said in their order. */
async function each(list, work) {
  const todo = list.filter((o) => !ONLY || name(o).includes(ONLY));
  const left = [...todo];
  const said = new Map();
  await Promise.all([0, 1, 2].map(async () => { while (left.length) { const o = left.shift(); try { said.set(o, await work(o)); } catch (e) { said.set(o, { right: false, say: `FAIL ${name(o)}: ${String(e.message).split("\n")[0]}` }); } } }));
  let ok = true;
  for (const o of todo) { const r = said.get(o); console.log(r.say); ok &&= r.right; }
  return ok;
}

const WIDTHS = [...[360, 390, 412, 430].map((w) => ({ w })), ...[744, 768, 800, 834].map((w) => ({ w, h: 1100 })), ...[1024, 1032, 1280, 1440, 1920].map((w) => ({ w, h: 900 })), ...[360, 390, 800].map((w) => ({ w, h: 1000, l: "ar" })), ...[1032, 1440].map((w) => ({ w, h: 900, l: "ar" }))];
async function ruler(o) {
  const { ctx, page } = await open(o);
  const { all, off, open: left } = measure(await rule(page));
  await ctx.close();
  const count = SCALE.map((s) => [s, all.filter((r) => r.step === s).length]).filter(([, n]) => n);
  return { right: !off.length, say: [`${off.length ? "FAIL" : "ok  "} ${name(o)}: ${all.length} spaces, ${count.map(([s, n]) => `${n} of ${s}`).join(", ")}; between the title and the button ${left?.toFixed(0) ?? "nothing"}`, ...off.map((r) => `       ${r.size.toFixed(1)} from "${r.from}" to ${r.to.kind} "${r.to.say}", at ${Math.round(r.to.x0)}, ${Math.round(r.to.top)}`)].join("\n") };
}

const SIZES = [[390, 844], [800, 1100], [1032, 900], [1440, 900]].flatMap(([w, h]) => [{ w, h }, { w, h, l: "ar" }]);
async function check(o) {
  const { ctx, page, errors } = await open(o);
  const [lang, side] = await page.evaluate(() => [document.documentElement.lang, document.documentElement.scrollWidth - document.documentElement.clientWidth]);
  const result = await checkMock(page, "main", { pixels: true, palettes: WORN });
  if (result.failures.length) printMockCheck(result, name(o));
  await ctx.close();
  const right = lang === (o.l ?? "en") && side <= 0 && !errors.length && !result.failures.length;
  return { right, say: `${right ? "ok  " : "FAIL"} ${name(o)}: ${result.failures.length} failures on ${WORN.length} palettes${side > 0 ? `, ${side}px past the side` : ""}${lang !== (o.l ?? "en") ? `, in "${lang}"` : ""}${errors.length ? `, ${errors[0]}` : ""}` };
}

const TONGUES = fs.readdirSync(path.join(ROOT, "lib/i18n/messages")).filter((f) => /^[\w-]+\.json$/.test(f)).map((f) => f.slice(0, -5));
/** No word cut, broken across two lines or past its block's edge, and nothing scrolls sideways. */
const wordsOn = (page) => page.evaluate(() => {
  const said = [];
  const side = document.documentElement.scrollWidth - document.documentElement.clientWidth;
  if (side > 0) said.push(`the page is ${side}px too wide`);
  const walk = document.createTreeWalker(document.querySelector("main"), NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const node = walk.currentNode, box = node.parentElement;
    if (!node.textContent.trim() || !box.getClientRects().length || getComputedStyle(box).visibility === "hidden" || box.closest(".sr-only, [role=dialog], aside")) continue;
    let block = box;
    while (getComputedStyle(block).display.startsWith("inline")) block = block.parentElement;
    const edge = block.getBoundingClientRect();
    for (const m of node.textContent.matchAll(/[^\s\u00a0/-]+/g)) {
      const range = document.createRange();
      range.setStart(node, m.index);
      range.setEnd(node, m.index + m[0].length);
      const lines = [...range.getClientRects()].filter((r) => r.width > 0);
      if (new Set(lines.map((r) => Math.round(r.top / 6))).size > 1) said.push(`"${m[0]}" is broken`);
      for (const r of lines) if (r.right > edge.right + 1 || r.left < edge.left - 1) said.push(`"${m[0]}" runs over by ${Math.round(Math.max(r.right - edge.right, edge.left - r.left))}px`);
    }
    for (let e = box; e.tagName !== "MAIN"; e = e.parentElement) {
      const s = getComputedStyle(e);
      if ((s.textOverflow === "ellipsis" && e.scrollWidth > e.clientWidth + 1) || (s.webkitLineClamp !== "none" && e.scrollHeight > e.clientHeight + 4)) said.push(`"${node.textContent.trim().slice(0, 24)}" is cut`);
    }
  }
  return said;
});
async function words(o) {
  const { ctx, page } = await open(o);
  const said = await wordsOn(page);
  const lang = await page.evaluate(() => document.documentElement.lang);
  await ctx.close();
  if (lang !== o.l) said.unshift(`it is in "${lang}"`);
  return { right: !said.length, say: said.length ? `FAIL ${name(o)}: ${[...new Set(said)].slice(0, 5).join("; ")}` : `ok   ${name(o)}` };
}

/** Everything that shifts from the first paint until the page has been still for three seconds. */
async function still(o) {
  const { ctx, page, errors } = await reader({ ...o, h: 3200 });
  await page.addInitScript(() => {
    window.moves = [];
    new PerformanceObserver((list) => { for (const e of list.getEntries()) for (const { node, previousRect: a, currentRect: b } of e.sources) {
      const el = node?.nodeType === 3 ? node.parentElement : node;
      if (a.height && b.height && el?.closest?.("main")) window.moves.push([Math.max(Math.abs(a.top - b.top), Math.abs(a.left - b.left)), (el.textContent ?? "").trim().slice(0, 30) || el.tagName, Math.round(a.top)]);
    } }).observe({ type: "layout-shift", buffered: true });
  });
  await page.goto(`${SITE}/shop`, { waitUntil: "load" });
  await page.waitForTimeout(3500);
  // A signed-in reader's last row comes when the website has said whether they are on the list; only the note under it gives way.
  const note = await page.evaluate(() => document.querySelector("main [data-new-pieces]") && document.querySelector("main .shop-way")?.closest("ul")?.nextElementSibling?.textContent.trim().slice(0, 30));
  const all = (await page.evaluate(() => window.moves)).filter(([by]) => by > 1).sort((a, b) => b[0] - a[0]);
  const moves = all.filter(([, what]) => !note || what !== note);
  const gave = all.length - moves.length;
  await ctx.close();
  return { right: !moves.length && !errors.length, say: `${moves.length || errors.length ? "FAIL" : "ok  "} ${name(o)}: ${moves.length ? moves.slice(0, 5).map(([by, what, top]) => `"${what}", at ${top}, moves ${by.toFixed(1)}`).join("; ") : `nothing moves${gave ? `, but the note under the last row, ${Math.round(Math.max(...all.map(([by]) => by)))}` : ""}`}${errors.length ? `; ${errors[0]}` : ""}` };
}

// What each browser leaves of the screen with its own bars out: an iPhone's Safari, an Android's Chrome, a small laptop.
const FOLDS = [{ say: "iPhone 15, Safari", w: 393, h: 659 }, { say: "iPhone 15 Pro Max, Safari", w: 430, h: 739 }, { say: "iPhone SE, Safari", w: 375, h: 553 }, { say: "Pixel 8, Chrome", w: 412, h: 785 }, { say: "a small Android, Chrome", w: 360, h: 660 }, { say: "a small laptop", w: 1280, h: 632 }, { say: "a laptop", w: 1440, h: 789 }];
async function fold(o) {
  const { ctx, page } = await open(o);
  const prices = await page.evaluate(() => [...document.querySelectorAll("main *")].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && /^\$\d+\.\d\d$/.test(n.textContent.trim())) && e.getClientRects().length).map((e) => { const r = document.createRange(); r.selectNodeContents(e); return Math.round(r.getBoundingClientRect().bottom); }));
  await ctx.close();
  return { right: true, say: `     ${o.say.padEnd(26)} ${o.w}x${o.h}: ${prices.filter((y) => y < o.h).length} prices before a scroll; the first three end at ${prices.slice(0, 3).join(", ")}` };
}

/** "Last one" and "Only 2 left", whole, in every list of the shop. */
async function cut(o) {
  const { ctx, page } = await open(o);
  const bad = await wordsOn(page);
  const found = await page.evaluate(() => [...document.querySelectorAll("main p span")].filter((e) => /^(Last one|Only \d left)$/.test(e.textContent.trim()) && e.getClientRects().length).map((e) => {
    const r = e.getBoundingClientRect(), c = e.closest(".group")?.getBoundingClientRect();
    return { say: e.textContent.trim(), whole: !c || (r.left >= c.left - 1 && r.right <= c.right + 1), lines: e.getClientRects().length };
  }));
  await ctx.close();
  const wrong = found.filter((f) => !f.whole || f.lines > 1);
  const right = found.length > 0 && !wrong.length && !bad.length;
  return { right, say: `${right ? "ok  " : "FAIL"} ${name(o)}: ${found.map((f) => f.say).join(", ") || "none said"}${wrong.length ? `; cut: ${wrong.map((f) => f.say).join(", ")}` : ""}${bad.length ? `; ${[...new Set(bad)].slice(0, 3).join("; ")}` : ""}` };
}

// ── The taps ────────────────────────────────────────────────────────────────
/** A finger, or a mouse, on the middle of a thing, where it shows; what it meets there must be that thing. */
async function tap(page, target, desk) {
  const box = await target.evaluate(async (e) => {
    e.scrollIntoView({ block: "center", behavior: "instant" });
    await new Promise((r) => setTimeout(r, 350));
    const r = e.getBoundingClientRect();
    const [x, y] = [r.left + r.width / 2, r.top + r.height / 2];
    const hit = document.elementFromPoint(x, y);
    return { x, y, met: Boolean(hit && (e === hit || e.contains(hit))), hit: hit?.outerHTML.slice(0, 90) };
  });
  if (!box.met) throw new Error(`the finger meets ${box.hit}`);
  if (desk) await page.mouse.click(box.x, box.y); else await page.touchscreen.tap(box.x, box.y);
}
async function taps(o) {
  const lines = [];
  let right = true;
  const said = (good, what) => { right &&= good; lines.push(`${good ? "ok  " : "FAIL"}   ${what}`); };
  const { ctx, page, errors } = await open(o);
  const desk = o.w >= 1024;
  const where = () => page.evaluate(() => location.pathname + location.search);
  const home = async () => { if ((await where()) !== "/shop") { await page.goto(`${SITE}/shop`, { waitUntil: "load" }); await page.waitForTimeout(700); } };
  const attempt = async (what, work) => { try { await home(); said(true, `${what}: ${(await work()) ?? "done"}`); } catch (e) { said(false, `${what}: ${String(e.message).split("\n")[0]}`); } };
  const must = (good, else_) => { if (!good) throw new Error(else_); };
  const goes = async (target, to) => { await tap(page, target, desk); await page.waitForURL((u) => (to instanceof RegExp ? to.test(u.pathname) : u.pathname === to), { timeout: 12_000 }); await page.waitForTimeout(900); return `opens ${await where()}`; };

  // Every way on that the page shows, in turn.
  await attempt("Browse the shop", () => goes(page.locator("section[aria-labelledby=shop-lead] a").first(), "/shop/category/all"));
  // A piece, opened and gone back from. In, its picture travels to the piece's own. The browser's own Back is left as the
  // platform has it (lib/ui/routeMotion.ts), so what is asked of it is the reader's place on the page. Its picture
  // travels back by the apps' way back, which walk.mjs tries on the apps' own files.
  const vts = () => page.evaluate(() => window.__vt.flatMap((v) => v.names));
  const travels = async (link, slug, href, what) => attempt(what, async () => {
    const mark = link();
    await mark.evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" }));
    await page.waitForTimeout(300);
    const stood = await page.evaluate(() => { window.__vt = []; return scrollY; });
    await tap(page, mark, desk);
    await page.waitForURL((u) => u.pathname === href, { timeout: 12_000 });
    await page.waitForTimeout(1300);
    const into = await vts();
    must(into.includes("::view-transition-old(carried)") && into.includes("::view-transition-new(carried)"), `its picture did not travel in (${into.join(" ") || "no transition"})`);
    must(await page.locator(`[data-carry-into="piece:${slug}"]`).count(), "the piece's own picture is not there to take it");
    await page.evaluate(() => history.back());
    await page.waitForURL((u) => u.pathname === "/shop", { timeout: 12_000 });
    await page.waitForTimeout(700);
    const back = await page.evaluate(() => scrollY);
    must(Math.abs(back - stood) < 3, `Back puts the page at ${back}, and it stood at ${stood}`);
    return `its picture travels in, and Back returns to the same place`;
  });
  await home();
  const slugs = await page.evaluate(() => [...document.querySelectorAll("main [data-carry^='piece:']")].map((e) => ({ slug: e.dataset.carry.slice(6), part: e.closest("section")?.getAttribute("aria-labelledby"), href: (e.closest("a") ?? e.closest(".group")?.querySelector("a") ?? e.closest("li, article")?.querySelector("a"))?.getAttribute("href") })));
  const seen = slugs.filter((s, i) => slugs.findIndex((x) => x.slug === s.slug && x.part === s.part) === i);
  for (const { slug, part, href } of seen) await travels(() => page.locator(`section[aria-labelledby="${part}"] a[href="${href}"]`).first(), slug, href, `${part}: ${slug.slice(0, 28)}`);
  // The hearts and the carts.
  const cartLines = () => page.evaluate(() => JSON.parse(localStorage.getItem("purify:shop.cart") ?? "[]"));
  await attempt("every heart", async () => {
    const hearts = page.locator("main .shop-vitrine button[aria-pressed]");
    const n = await hearts.count();
    for (let i = 0; i < n; i++) {
      await tap(page, hearts.nth(i), desk);
      must((await hearts.nth(i).getAttribute("aria-pressed")) === "true", `heart ${i + 1} did not take the tap`);
      must((await where()) === "/shop", `heart ${i + 1} opened ${await where()}`);
    }
    const count = await page.locator("main a[href='/saved'] span").innerText();
    must(Number(count) === n, `Saved says ${count}, of ${n}`);
    await tap(page, hearts.first(), desk);
    must((await hearts.first().getAttribute("aria-pressed")) === "false", "a second tap did not take it back");
    return `${n} saved, one taken back, and Saved counts them`;
  });
  await attempt("Saved", () => goes(page.locator("main a[href='/saved']"), "/saved"));
  await attempt("every cart", async () => {
    const buttons = page.locator("main .shop-vitrine button:not([aria-pressed])");
    const n = await buttons.count();
    for (let i = 0; i < n; i++) {
      const had = (await cartLines()).length;
      await tap(page, buttons.nth(i), desk);
      await page.waitForTimeout(500);
      must((await cartLines()).length === had + 1, `cart ${i + 1} added nothing`);
      must((await where()) === "/shop", `cart ${i + 1} opened ${await where()}`);
      if (await page.locator("aside:not([inert])").count()) { await page.keyboard.press("Escape"); await page.waitForTimeout(450); }
    }
    return `${n} added, one line each`;
  });
  await attempt("the set, with a part of it in the cart already", async () => {
    await page.evaluate(() => localStorage.removeItem("purify:shop.cart"));
    await page.reload({ waitUntil: "load" });
    await page.waitForTimeout(700);
    const add = page.locator("section[aria-labelledby=set-offer] button");
    if (!(await add.count())) return "no set to offer in this state";
    await tap(page, add, desk);
    await page.waitForTimeout(700);
    must((await cartLines()).length === 3, `the cart holds ${(await cartLines()).length}`);
    must(await page.locator("aside:not([inert])").count(), "the cart did not open");
    await page.keyboard.press("Escape");
    await page.waitForTimeout(2200);
    must(await add.isDisabled(), "the button still offers what is in the cart");
    return "adds its three, opens the cart, and then rests";
  });
  // The ways on, each from the page itself, the last row and the reader's own among them.
  const ways = await page.evaluate(() => [...document.querySelectorAll("main .shop-way a")].map((a) => a.getAttribute("href")));
  for (const to of ways) await attempt(`the way to ${to}`, () => goes(page.locator(`main .shop-way a[href="${to}"]`), to));
  for (const [i, to] of (await (await home(), page.evaluate(() => [...document.querySelectorAll("section[aria-labelledby=shop-saints] a, section h2 + span a")].map((a) => a.getAttribute("href"))))).entries()) if (i < 3) await attempt(`the way to ${to}`, () => goes(page.locator(`main a[href="${to}"]`).first(), to.split("?")[0]));
  if (o.signed) {
    await fetch(`${STAND_IN}/list/off`, { method: "POST" });
    await attempt("New pieces, by email", async () => {
      await page.goto(`${SITE}/shop`, { waitUntil: "load" });
      const row = page.locator("[data-new-pieces]");
      await row.waitFor({ timeout: 8000 });
      must(!(await page.locator("main .shop-way a[href='/signup']").count()), "a signed-in reader is asked to make an account");
      const last = await page.evaluate(() => document.querySelector("main ul:has(> .shop-way) > li:last-child").hasAttribute("data-new-pieces"));
      must(last, "it is not the last row");
      const tall = async () => (await row.boundingBox()).height;
      const before = await tall();
      await tap(page, row.locator("button"), desk);
      await page.waitForTimeout(1200);
      const told = await row.innerText();
      must(/Done\. We will write/.test(told), `it says "${told.replace(/\n/g, " ")}"`);
      must(Math.abs((await tall()) - before) < 1, "it changed its height");
      await page.reload({ waitUntil: "load" });
      await page.waitForTimeout(1800);
      must(!(await row.count()), "the row is still there for a reader on the list");
      return "one tap joins, it says so in its place, and a reader on the list has no row";
    });
    await attempt("New pieces, by email, when the answer fails", async () => {
      await fetch(`${STAND_IN}/list/off`, { method: "POST" });
      await page.route("**/api/email/preferences", (r) => (r.request().method() === "PUT" ? r.fulfill({ status: 503, json: { error: "no" } }) : r.continue()));
      await page.goto(`${SITE}/shop`, { waitUntil: "load" });
      const row = page.locator("[data-new-pieces]");
      await row.waitFor({ timeout: 8000 });
      await tap(page, row.locator("button"), desk);
      await page.waitForTimeout(900);
      must(/did not save/.test(await row.innerText()), "it does not say so");
      await page.unroute("**/api/email/preferences");
      await tap(page, row.locator("button"), desk);
      await page.waitForTimeout(1200);
      must(/Done\. We will write/.test(await row.innerText()), "a second tap did not join");
      return "it says so, and a second tap joins";
    });
    await fetch(`${STAND_IN}/list/off`, { method: "POST" });
  }
  await ctx.close();
  if (errors.length) said(false, `an error on the page: ${errors[0]}`);
  return { right, say: `${right ? "ok  " : "FAIL"} ${name(o)}, tapped\n${lines.join("\n")}` };
}

let ok = true;
try {
  if (process.env.SITE && args.some((a) => a.startsWith("--") && !["--shots", "--only"].includes(a))) throw new Error("only pictures are taken of the live website");
  if (has("--ruler")) ok &&= await each(WIDTHS, ruler);
  if (has("--check")) ok &&= await each(SIZES, check);
  const PIECE = process.env.PIECE ?? "/shop/icons/virgin-of-vladimir-icon-with-engraved-frame";
  const LISTS = ["/shop/category/all", "/shop/category/crosses", PIECE, "/shop/eikon", "/shop/stores", "/shop/cart"];
  if (has("--lists")) ok &&= await each(LISTS.flatMap((to) => [{ to, w: 390 }, { to, w: 390, l: "ar" }, { to, w: 1440, h: 900 }]), check);
  if (has("--words")) ok &&= await each(TONGUES.flatMap((l) => [360, 390, 1032].map((w) => ({ w, l }))), words);
  if (has("--still")) ok &&= await each([360, 390, 800, 1032, 1440].flatMap((w) => [{ w, signed: false }, { w, signed: true }]).concat([{ w: 390, l: "ar", signed: true }, { w: 1440, l: "ar", signed: true }, { w: 390, l: "ru", signed: false }]), still);
  if (has("--fold")) ok &&= await each(FOLDS, fold);
  if (has("--cut")) ok &&= await each(["/shop", "/shop/category/all", "/shop/category/crosses", "/shop/category/all?q=cross", PIECE].flatMap((to) => [360, 390, 412, 800, 1440].map((w) => ({ to, w }))), cut);
  if (has("--tap")) ok &&= await each([{ w: 390 }, { w: 1440, h: 900 }].map((o) => ({ ...o, signed: has("--reader") })), taps);
  if (has("--shots")) {
    const [dir, as] = [after("--shots"), after("--shots", 2)];
    fs.mkdirSync(dir, { recursive: true });
    const LOOK = [{ file: `${as}-phone`, w: 390, h: 844 }, { file: `${as}-phone-ar`, w: 390, h: 844, l: "ar" }, { file: `${as}-computer`, w: 1440, h: 900 }, { file: `${as}-computer-ar`, w: 1440, h: 900, l: "ar" }, { file: `${as}-tablet`, w: 800, h: 1100 }, { file: `${as}-list`, w: 390, h: 844, to: "/shop/category/all" }, { file: `${as}-list-computer`, w: 1440, h: 900, to: "/shop/category/all" }];
    ok &&= await each(LOOK, async (o) => {
      const { ctx, page } = await open({ ...o, scale: 2 });
      await page.addStyleTag({ content: "aside[inert]{visibility:hidden!important}" });
      // How many of a piece were sold stands on the shop, but goes into no file of ours: that line is left out of the pictures.
      await page.evaluate(() => { for (const e of document.querySelectorAll("main p, main span")) if (!e.children.length && /^(\d+ sold|بيعت?\b.*|بيعت? .*)$/.test(e.textContent.trim())) e.style.visibility = "hidden"; });
      const first = await page.screenshot({ type: "png" });
      await sharp(first).resize({ width: Math.min(o.w * 2, 1600) }).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(dir, `${o.file}.jpg`));
      // The page whole, on a screen as long as it is: a full-page picture let go of photographs already read.
      await page.evaluate(() => { for (const e of document.querySelectorAll("body, body *")) if (parseFloat(getComputedStyle(e).minHeight) >= innerHeight * 0.6) e.style.setProperty("min-height", "0", "important"); });
      await page.setViewportSize({ width: o.w, height: await page.evaluate(() => document.documentElement.scrollHeight) });
      await page.evaluate(() => Promise.all([...document.querySelectorAll("main img")].map((i) => i.decode().catch(() => {}))));
      await page.waitForTimeout(900);
      const full = await page.screenshot({ type: "png", fullPage: true });
      const m = await sharp(full).metadata();
      await sharp(full).resize({ width: o.w >= 800 ? 1100 : 600 }).jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(dir, `${o.file}-whole.jpg`));
      await ctx.close();
      return { right: true, say: `     ${o.file}: the page ${Math.round(m.height / 2)}px long` };
    });
  }
} finally {
  await browser.close();
}
process.exit(ok ? 0 : 1);
