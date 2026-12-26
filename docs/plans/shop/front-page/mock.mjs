#!/usr/bin/env node
// The shop's front page, drawn for his yes (docs/plans/shop/front-page.md). The page itself, from the app's own export,
// with the live shop's pieces, prices and photographs. Only what held.patch changes is new.
//
//   git apply docs/plans/shop/front-page/held.patch
//   node scripts/gate/export.mjs --platform android --allow-dirty   (a bare build:android has no stores to make pages for)
//   node docs/plans/shop/front-page/mock.mjs [export]            writes img/after*.jpg
//   node docs/plans/shop/front-page/mock.mjs [export] --before   the same screens of an export without the patch
//   node docs/plans/shop/front-page/mock.mjs [export] --check    checkMock with pixels, every size, English and Arabic
//   node docs/plans/shop/front-page/mock.mjs [export] --every    the same on all palettes and Plus looks, at two sizes
//   node docs/plans/shop/front-page/mock.mjs [export] --fold     which prices stand clear of the app's bar on six phones
//
// The clock stands at December 26, 2026, noon in New York, so the dates are the ones in the record; --now <time> moves
// it. Nothing is ever sent to the live shop: its catalogue is read by this script, and the page is answered from that.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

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
 * `inset`: a phone's notch and home bar.
 */
async function open({ w = 390, h = 844, l = "en", desk = false, scale = 2, inset = null }) {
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
  await ctx.addInitScript((lang) => {
    const set = {
      "purify:onboarded": "99",
      "purify:whatsNewSeen": "99",
      "purify:language": lang,
      "CapacitorStorage.purify_locale": lang,
      "purify.motion.notice": "1",
      "purify.motion.device": "ok",
      "purify.motion.device.at": String(Date.now()),
    };
    for (const [k, v] of Object.entries(set)) localStorage.setItem(k, v);
  }, l);
  // The shell answers for the app's own files and refuses the rest; then the shop's three questions and its photographs.
  await serveLikeTheShell(ctx, OUT, {});
  const headers = { "access-control-allow-origin": ORIGIN, "access-control-allow-credentials": "true", "access-control-allow-headers": "*" };
  await ctx.route(/\/api\/shop\/catalog\/(home|products|config)(\?|\/|$)/, (r) => r.fulfill({ json: ANSWERS[r.request().url().match(/catalog\/(\w+)/)[1]], headers }));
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
  await go(page, "/shop/");
  await page.locator("main li h3").first().waitFor({ state: "attached", timeout: 60000 });
  // Every photograph has come: down the page once, and back.
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 700) {
    await page.evaluate((to) => scrollTo({ top: to, behavior: "instant" }), y);
    await page.waitForTimeout(70);
  }
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  const shown = () => page.evaluate(() => [...document.querySelectorAll("main img")].filter((i) => !(i.complete && i.naturalWidth)).map((i) => i.currentSrc || i.src));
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

// ── The checks ──────────────────────────────────────────────────────────────
const SIZES = [
  { w: 360, h: 780 }, { w: 390, h: 844 }, { w: 412, h: 915 }, { w: 800, h: 1100 }, { w: 1032, h: 800 }, { w: 1280, h: 800, desk: true },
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

const PHONES = [
  { say: "iPhone 14", w: 390, h: 844, inset: [47, 34] }, { say: "iPhone 15", w: 393, h: 852, inset: [59, 34] }, { say: "iPhone 15 Pro Max", w: 430, h: 932, inset: [59, 34] },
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

let ok = true;
try {
  if (has("--check") || has("--every")) {
    const said = await each(has("--every") ? LOOKS : SIZES, check(has("--every") ? EVERY : WORN));
    for (const { right, say } of said) { console.log(say); ok &&= right; }
  } else if (has("--fold")) {
    for (const say of await each(PHONES, fold)) console.log(say);
  } else {
    fs.mkdirSync(IMG, { recursive: true });
    for (const say of await each(PICTURES, draw)) console.log(say);
  }
} finally {
  await browser.close();
}
process.exit(ok ? 0 : 1);
