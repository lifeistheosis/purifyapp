#!/usr/bin/env node
// The shop's front page, drawn for his yes (docs/plans/shop/front-page.md). The page itself, from the app's own export,
// with the live shop's pieces, prices and photographs. Only what held.patch changes is new.
//
//   git apply docs/plans/shop/front-page/held.patch
//   node scripts/gate/export.mjs --platform android --allow-dirty   (a bare build:android has no stores to make pages for)
//   node docs/plans/shop/front-page/mock.mjs [export]            writes img/after*.jpg
//   node docs/plans/shop/front-page/mock.mjs [export] --before   the same screens of an export without the patch
//   node docs/plans/shop/front-page/mock.mjs [export] --others   the shop's other pages, which share its plates (with
//                                                                --before, as they stand without the patch)
//   node docs/plans/shop/front-page/mock.mjs [export] --ruler    every space on the page against its one scale, on every width
//   node docs/plans/shop/front-page/mock.mjs [export] --check    checkMock with pixels, every size, English and Arabic
//   node docs/plans/shop/front-page/mock.mjs [export] --every    the same on all palettes and Plus looks, at two sizes
//   node docs/plans/shop/front-page/mock.mjs [export] --fold     which prices stand clear of the app's bar on seven phones
//   node docs/plans/shop/front-page/mock.mjs [export] --words    all 21 languages on three widths: none cut, broken or run over
//   node docs/plans/shop/front-page/mock.mjs [export] --still    what moves while the shop answers late, piece by piece
//
// The clock stands at December 26, 2026, noon in New York, so the dates are the ones in the record; --now <time> moves
// it. Nothing is ever sent to the live shop: its catalogue is read by this script, and the page is answered from that.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

import { SCALE, read as measure, rule } from "./ruler.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../../..");
const args = process.argv.slice(2);
const has = (flag) => args.includes(flag);
const NOW = has("--now") ? args[args.indexOf("--now") + 1] : "2026-12-26T17:00:00Z";
const OUT = path.resolve(args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--now") ?? path.join(ROOT, "out"));
const IMG = path.join(HERE, "img");
if (!fs.existsSync(path.join(OUT, "index.html"))) throw new Error(`no app export in ${OUT}`);

const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");
const sharp = require("sharp");
const at = (p) => pathToFileURL(path.join(ROOT, p)).href;
const { NATIVE_UA, ORIGIN, serveLikeTheShell, go } = await import(at("scripts/lib/shell-server.mjs"));
const { EVERY, WORN, checkMock, printMockCheck } = await import(at("scripts/mock-check.mjs"));

// ── The live shop, read once ────────────────────────────────────────────────
const SITE = "https://purifyapp.net";
const read = async (p) => {
  const res = await fetch(`${SITE}/api/shop/catalog/${p}`);
  if (!res.ok) throw new Error(`the live shop did not answer ${p}: ${res.status}`);
  return res.json();
};
const [home, products, config] = await Promise.all([read("home"), read("products?limit=60"), read("config")]);
const ANSWERS = { home, products, config };
const photos = new Map();
/** A photograph as the shop serves it. The website keeps some in its own folder, which an app export leaves out. */
const photo = (url) => {
  const from = url.replace(/^https:\/\/(purifyapp\.onrender\.com|localhost)(?=\/)/, SITE);
  if (!photos.has(from)) photos.set(from, fetch(from).then(async (r) => (r.ok ? { type: r.headers.get("content-type") ?? "image/png", body: Buffer.from(await r.arrayBuffer()) } : null)));
  return photos.get(from);
};

// ── A reader in the shop ────────────────────────────────────────────────────
const DESK = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";
const kept = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(kept) ? { executablePath: kept } : {});

/**
 * `desk`: the page as a computer's browser shows it, with the website's bar and foot. That is in English alone: on the
 * website the server chooses the language, and an export has none, so every other language is drawn in the app's frame.
 * `inset`: a phone's notch and home bar. `late`: how many milliseconds the shop takes to answer each question.
 */
async function reader({ w = 390, h = 844, l = "en", desk = false, scale = 2, inset = null, cart = [], late = {} }) {
  const ctx = await browser.newContext({
    viewport: { width: w, height: h },
    deviceScaleFactor: scale,
    colorScheme: "dark",
    locale: l === "en" ? "en-US" : l,
    timezoneId: "America/New_York",
    isMobile: !desk,
    hasTouch: !desk,
    userAgent: desk ? DESK : NATIVE_UA,
  });
  await ctx.addInitScript(([lang, lines]) => {
    const set = {
      "purify:shop.cart": JSON.stringify(lines),
      "purify:onboarded": "99",
      "purify:whatsNewSeen": "99",
      "purify:language": lang,
      "CapacitorStorage.purify_locale": lang,
      "purify.motion.notice": "1",
      "purify.motion.device": "ok",
      "purify.motion.device.at": String(Date.now()),
    };
    for (const [k, v] of Object.entries(set)) localStorage.setItem(k, v);
  }, [l, cart]);
  // The shell answers for the app's own files and refuses the rest; then the shop's three questions and its photographs.
  await serveLikeTheShell(ctx, OUT, {});
  const headers = { "access-control-allow-origin": ORIGIN, "access-control-allow-credentials": "true", "access-control-allow-headers": "*" };
  await ctx.route(/\/api\/shop\/catalog\//, async (r) => {
    const asked = r.request().url().split("/api/shop/catalog/")[1];
    const what = asked.match(/^\w+/)[0];
    if (late[what]) await new Promise((go) => setTimeout(go, late[what]));
    return r.fulfill({ json: ANSWERS[what] ?? (ANSWERS[asked] ??= await read(asked)), headers });
  });
  await ctx.route(/^https:\/\/([\w-]+\.supabase\.co\/storage\/|(purifyapp\.onrender\.com|purifyapp\.net|localhost)\/shop\/media\/)/, async (r) => {
    const p = await photo(r.request().url());
    return p ? r.fulfill({ contentType: p.type, body: p.body, headers }) : r.abort();
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.clock.setFixedTime(new Date(NOW));
  if (inset) {
    const cdp = await ctx.newCDPSession(page);
    const [top, bottom] = inset;
    await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: { top, topMax: top, bottom, bottomMax: bottom, left: 0, leftMax: 0, right: 0, rightMax: 0 } });
  }
  return { ctx, page, errors };
}

/** The page open, every photograph in, at its top. */
async function open({ to = "/shop/", ...who }) {
  const { ctx, page, errors } = await reader(who);
  await go(page, to);
  await page.locator(to === "/shop/" ? "main li h3" : "main .shop-vitrine img").first().waitFor({ state: "attached", timeout: 60000 });
  // Every photograph has come: down the page once, and back.
  const tall = () => page.evaluate(() => document.documentElement.scrollHeight);
  if (to !== "/shop/") await page.waitForTimeout(900);
  for (let y = 0; y < (await tall()); y += 700) {
    await page.evaluate((to) => scrollTo({ top: to, behavior: "instant" }), y);
    await page.waitForTimeout(70);
  }
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  // What stands past the screen's side, in a row to be swiped, waits for the finger.
  const shown = () => page.evaluate(() => [...document.querySelectorAll("main img")].filter((i) => {
    const r = i.getBoundingClientRect();
    return r.width > 0 && r.left < innerWidth && r.right > 0 && !(i.complete && i.naturalWidth);
  }).map((i) => i.currentSrc || i.src));
  let missing = await shown();
  for (let i = 0; i < 100 && missing.length; i++) {
    await page.waitForTimeout(200);
    missing = await shown();
  }
  if (missing.length) throw new Error(`${missing.length} photographs did not come: ${missing[0]}`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(700);
  return { ctx, page, errors };
}

/** Three readers at a time, in the order named. */
async function each(list, work) {
  const left = [...list];
  const said = new Map();
  await Promise.all([0, 1, 2].map(async () => { while (left.length) { const one = left.shift(); said.set(one, await work(one)); } }));
  return list.map((one) => said.get(one));
}
const name = ({ w, l = "en", desk = false }) => `${desk ? "a computer" : "the app"}, ${w} wide, ${l === "ar" ? "Arabic" : "English"}`;

// ── The pictures ────────────────────────────────────────────────────────────
const kind = has("--before") ? "before" : "after";
const PICTURES = [
  { file: kind, w: 390, h: 844, whole: 4 },
  { file: `${kind}-computer`, w: 1280, h: 800, desk: true, whole: 1 },
  { file: `${kind}-ar`, w: 390, h: 844, l: "ar" },
  { file: `${kind}-tablet`, w: 800, h: 1100 },
];
const jpg = (img, file) => sharp(img).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(IMG, `${file}.jpg`));

async function draw(o) {
  const { ctx, page, errors } = await open(o);
  const lang = await page.evaluate(() => document.documentElement.lang);
  if (lang !== (o.l ?? "en")) throw new Error(`${o.file} is in "${lang}", not "${o.l ?? "en"}"`);
  // The closed cart waits just past the page's edge, where a picture of a computer's page has the scroll bar's place.
  await page.addStyleTag({ content: "aside[inert]{visibility:hidden!important}" });
  const first = await page.screenshot({ type: "png" });
  await jpg(o.w === 390 ? first : await sharp(first).resize({ width: 1600 }).png().toBuffer(), o.file);
  let whole = null;
  if (o.whole) {
    // The page whole. A phone's is long, so it is laid out in columns, as a book's page is.
    if (!o.desk) await page.addStyleTag({ content: "nav:not(main nav){visibility:hidden!important}" });
    const full = await page.screenshot({ type: "png", fullPage: true });
    const m = await sharp(full).metadata();
    whole = Math.round(m.height / 2);
    if (o.whole === 1) await jpg(await sharp(full).resize({ width: 1100 }).png().toBuffer(), `${o.file}-whole`);
    else {
      const tall = Math.ceil(m.height / o.whole);
      const cut = await Promise.all(Array.from({ length: o.whole }, async (_, i) => ({
        input: await sharp(full).extract({ left: 0, top: i * tall, width: m.width, height: Math.min(tall, m.height - i * tall) }).png().toBuffer(),
        left: i * (m.width + 40),
        top: 0,
      })));
      const sheet = await sharp({ create: { width: o.whole * (m.width + 40) - 40, height: tall, channels: 3, background: "#4a4a52" } }).composite(cut).png().toBuffer();
      await jpg(await sharp(sheet).resize({ width: 1800 }).png().toBuffer(), `${o.file}-whole`);
    }
  }
  await ctx.close();
  return `${o.file}: ${name(o)}${whole ? `, the page ${whole}px long` : ""}${errors.length ? `, ERRORS ${errors.join(" | ")}` : ""}`;
}

// The shop has one plate for every photograph, so the front page's flat plates come to its other pages too: a piece's own
// page, its photographs, the whole list and the cart, side by side.
const goods = products.products ?? products;
const PIECE = goods.find((p) => /vladimir/i.test(p.title)) ?? goods[0];
const line = (p) => ({ slug: p.slug, title: p.title, priceCents: p.price_cents, currency: p.currency ?? "usd", imageUrl: p.media[0]?.media_url, imageAlt: p.media[0]?.alt_text, quantity: 1 });
const OTHERS = [
  { to: `/shop/icons/detail/?slug=${PIECE.slug}` },
  { to: `/shop/icons/detail/?slug=${PIECE.slug}`, down: true },
  { to: "/shop/category/all/" },
  { to: "/shop/cart/", cart: [PIECE, goods.find((p) => /rope/i.test(p.title)) ?? goods[1]].map(line) },
];
async function other(o) {
  const { ctx, page, errors } = await open(o);
  if (o.down) await page.evaluate(() => scrollBy({ top: document.querySelector("main .shop-vitrine").getBoundingClientRect().top - 122, behavior: "instant" }));
  await page.waitForTimeout(600);
  const shot = await page.screenshot({ type: "png" });
  await ctx.close();
  if (errors.length) throw new Error(`${o.to}: ${errors[0]}`);
  return shot;
}

// ── The checks ──────────────────────────────────────────────────────────────
const SIZES = [
  { w: 360, h: 780 }, { w: 390, h: 844 }, { w: 412, h: 915 }, { w: 744, h: 1133 }, { w: 800, h: 1100 }, { w: 1032, h: 800 }, { w: 1280, h: 800, desk: true },
].flatMap((s) => [s, { ...s, desk: false, l: "ar" }]);
const LOOKS = [{ w: 390, h: 844 }, { w: 1280, h: 800, l: "ar" }];

const check = (palettes) => async (o) => {
  const { ctx, page, errors } = await open({ ...o, scale: 1 });
  const [lang, side] = await page.evaluate(() => [document.documentElement.lang, document.documentElement.scrollWidth - document.documentElement.clientWidth]);
  const result = await checkMock(page, "main", { pixels: true, palettes });
  if (result.failures.length) printMockCheck(result, name(o));
  await ctx.close();
  const right = lang === (o.l ?? "en") && side <= 0 && !errors.length && !result.failures.length;
  return { right, say: `${right ? "ok  " : "FAIL"} ${name(o)}: ${result.failures.length} failures on ${palettes.length} palettes${side > 0 ? `, ${side}px past the side` : ""}${errors.length ? `, ${errors[0]}` : ""}` };
};

// Every width a phone, a tablet and a computer has, and a few of them in Arabic.
const WIDTHS = [
  ...[360, 375, 390, 412, 430].map((w) => ({ w, h: 844 })),
  ...[744, 768, 800, 834, 1032].map((w) => ({ w, h: 1100 })),
  ...[1024, 1280, 1440, 1920].map((w) => ({ w, h: 900, desk: true })),
  ...[360, 390, 744, 800, 1032].map((w) => ({ w, h: 1000, l: "ar" })),
];
async function ruler(o) {
  const { ctx, page } = await open({ ...o, scale: 1 });
  const { all, off, open: left } = measure(await rule(page));
  await ctx.close();
  const count = SCALE.map((s) => [s, all.filter((r) => r.step === s).length]).filter(([, n]) => n);
  const say = [`${off.length ? "FAIL" : "ok  "} ${name(o)}: ${all.length} spaces, ${count.map(([s, n]) => `${n} of ${s}`).join(", ")}; between the title and the button ${left?.toFixed(0) ?? "nothing"}`];
  for (const r of off) say.push(`       ${r.size.toFixed(1)} from "${r.from}" to ${r.to.kind} "${r.to.say}", at ${Math.round(r.to.x0)}, ${Math.round(r.to.top)}`);
  return { right: !off.length, say: say.join("\n") };
}

const PHONES = [
  { say: "iPhone 14", w: 390, h: 844, inset: [47, 34] }, { say: "iPhone 15", w: 393, h: 852, inset: [59, 34] }, { say: "iPhone 17", w: 402, h: 874, inset: [62, 34] }, { say: "iPhone 15 Pro Max", w: 430, h: 932, inset: [59, 34] },
  { say: "iPhone SE", w: 375, h: 667, inset: [20, 0] }, { say: "Android, small", w: 360, h: 800, inset: [24, 20] }, { say: "Android, large", w: 412, h: 915, inset: [24, 20] },
];
async function fold(o) {
  const { ctx, page } = await open({ ...o, scale: 1 });
  const r = await page.evaluate(() => {
    const bar = [...document.querySelectorAll("a")].filter((a) => a.closest("nav") && getComputedStyle(a.closest("nav")).position === "fixed").map((a) => a.closest("nav").getBoundingClientRect().top)[0];
    const words = (e) => { const range = document.createRange(); range.selectNodeContents(e); return Math.round(range.getBoundingClientRect().bottom); };
    const prices = [...document.querySelectorAll("main *")].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && /^\$\d+\.\d\d$/.test(n.textContent.trim())) && e.getClientRects().length).map(words);
    return { bar: Math.round(bar ?? innerHeight), prices };
  });
  await ctx.close();
  return `${o.say.padEnd(18)} ${o.w}x${o.h}: the bar at ${r.bar}, prices end at ${r.prices.slice(0, 3).join(", ")}; ${r.prices.filter((y) => y < r.bar).length} clear of it`;
}

const TONGUES = fs.readdirSync(path.join(ROOT, "lib/i18n/messages")).filter((f) => /^[\w-]+\.json$/.test(f)).map((f) => f.slice(0, -5));
async function words(o) {
  const { ctx, page } = await open({ ...o, scale: 1 });
  const bad = await page.evaluate(() => {
    const said = [];
    const side = document.documentElement.scrollWidth - document.documentElement.clientWidth;
    if (side > 0) said.push(`the page is ${side}px too wide`);
    const walk = document.createTreeWalker(document.querySelector("main"), NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) {
      const node = walk.currentNode;
      const box = node.parentElement;
      if (!node.textContent.trim() || !box.getClientRects().length || getComputedStyle(box).visibility === "hidden" || box.closest(".sr-only, [role=dialog], aside")) continue;
      let block = box;
      while (getComputedStyle(block).display.startsWith("inline")) block = block.parentElement;
      const edge = block.getBoundingClientRect();
      // A word is broken when it stands on two lines and holds no hyphen of its own.
      for (const m of node.textContent.matchAll(/[^\s\u00a0/-]+/g)) {
        const range = document.createRange();
        range.setStart(node, m.index);
        range.setEnd(node, m.index + m[0].length);
        const lines = [...range.getClientRects()].filter((r) => r.width > 0);
        if (new Set(lines.map((r) => Math.round(r.top / 6))).size > 1) said.push(`"${m[0]}" is broken`);
        for (const r of lines) if (r.right > edge.right + 1 || r.left < edge.left - 1) said.push(`"${m[0]}" runs over by ${Math.round(Math.max(r.right - edge.right, edge.left - r.left))}px`);
      }
      for (let e = box; e.tagName !== "MAIN"; e = e.parentElement) if (getComputedStyle(e).textOverflow === "ellipsis" && e.scrollWidth > e.clientWidth + 1) said.push(`"${node.textContent.trim().slice(0, 24)}" is cut`);
    }
    return [document.documentElement.lang, parseFloat(getComputedStyle(document.querySelector("main h1")).fontSize), said];
  });
  await ctx.close();
  const [lang, size, said] = bad;
  if (lang !== o.l) said.unshift(`it is in "${lang}"`);
  return { ...o, size, said };
}

/** The pieces come after a second and the settings a second and a half later: how far anything on the page moves then. */
async function still(o) {
  const { ctx, page } = await reader({ ...o, h: 3200, scale: 1, late: { home: 1000, products: 1000, config: 2500 } });
  await page.addInitScript(() => {
    window.moves = [];
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) for (const { node, previousRect: a, currentRect: b } of e.sources) {
        const el = node?.nodeType === 3 ? node.parentElement : node;
        if (a.height && b.height && el?.closest?.("main")) window.moves.push([Math.max(Math.abs(a.top - b.top), Math.abs(a.left - b.left)), (el.textContent ?? "").trim().slice(0, 28) || `${el.tagName.toLowerCase()} ${el.getAttribute("class") ?? ""}`.slice(0, 60)]);
      }
    }).observe({ type: "layout-shift", buffered: true });
  });
  await go(page, "/shop/");
  await page.locator("main li h3").first().waitFor({ state: "attached", timeout: 60000 });
  await page.waitForTimeout(2800);
  const moves = await page.evaluate(() => window.moves);
  await ctx.close();
  // Each thing once, by how far it went.
  const most = [...new Map(moves.sort((a, b) => a[0] - b[0]).map(([by, what]) => [what, by]))].sort((a, b) => b[1] - a[1]);
  const far = most[0]?.[1] ?? 0;
  const l = new Intl.DisplayNames("en", { type: "language" }).of(o.l ?? "en");
  return { right: far <= 1, say: `${far <= 1 ? "ok  " : "FAIL"} ${o.desk ? "a computer" : "the app"}, ${o.w} wide, ${l}: ${far > 1 ? most.filter(([, by]) => by > 1).slice(0, 6).map(([what, by]) => `"${what}" moves ${by.toFixed(1)}px`).join("; ") : far ? `the most anything moves is ${far.toFixed(1)}px` : "nothing moves"}` };
}
const LATE = [...[360, 390, 412, 800, 1032].flatMap((w) => [{ w }, { w, l: "ar" }]), { w: 1280, desk: true }, { w: 390, l: "ru" }, { w: 1280, l: "de" }];

let ok = true;
try {
  if (has("--check") || has("--every")) {
    const said = await each(has("--every") ? LOOKS : SIZES, check(has("--every") ? EVERY : WORN));
    for (const { right, say } of said) { console.log(say); ok &&= right; }
  } else if (has("--ruler")) {
    for (const { right, say } of await each(WIDTHS, ruler)) { console.log(say); ok &&= right; }
  } else if (has("--fold")) {
    for (const say of await each(PHONES, fold)) console.log(say);
  } else if (has("--words")) {
    const all = TONGUES.flatMap((l) => [360, 390, 1032].map((w) => ({ w, h: 900, l })));
    const said = await each(all, words);
    for (const r of said.filter((one) => one.said.length)) { ok = false; console.log(`FAIL ${r.l}, ${r.w} wide: ${[...new Set(r.said)].slice(0, 4).join("; ")}`); }
    const least = said.sort((a, b) => a.size - b.size)[0];
    console.log(`${ok ? "ok  " : "    "} ${TONGUES.length} languages on 3 widths: ${said.filter((one) => !one.said.length).length} of ${said.length} clean; the smallest title is ${least.size.toFixed(0)}px, in ${least.l} at ${least.w}`);
  } else if (has("--still")) {
    for (const { right, say } of await each(LATE, still)) { console.log(say); ok &&= right; }
  } else if (has("--others")) {
    const shots = await each(OTHERS, other);
    const { width, height } = await sharp(shots[0]).metadata();
    const sheet = sharp({ create: { width: shots.length * (width + 40) - 40, height, channels: 3, background: "#4a4a52" } });
    await jpg(await sharp(await sheet.composite(shots.map((input, i) => ({ input, left: i * (width + 40), top: 0 }))).png().toBuffer()).resize({ width: 1800 }).png().toBuffer(), `${kind}-others`);
    console.log(`${kind}-others: a piece's own page, its photographs, the whole list and the cart, 390 wide`);
  } else {
    fs.mkdirSync(IMG, { recursive: true });
    for (const say of await each(PICTURES, draw)) console.log(say);
  }
} finally {
  await browser.close();
}
process.exit(ok ? 0 : 1);
