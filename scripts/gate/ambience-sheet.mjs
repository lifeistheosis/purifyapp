// The ambience sheet on the native export, at phone size with real touch taps and the app's motion on. From build 95,
// note 11 (a reader's report: the ambient sounds "do not currently work"); for the sheet drawn anew in 2.1 (notes N36
// and N37) since January 2027.
//
//   play    each sound tapped, and each must really play: its file asked of the bundle and answered, decoded, and
//           started on a running AudioContext (the page's own Web Audio calls are watched), the sheet saying that it
//           plays, no failure line; tapped again, it stops. Nothing may move under the finger.
//   taps    every control of the sheet tapped as a reader taps it: the sounds (one, two, a third in the place of the
//           first), the round button (all of it stops, and comes back), the volume, each sound's own volume while two
//           play, the sleep timer's four choices, and Close. Each tap must change something, and nothing may move more
//           than 1px under the finger (the pre-build gate's part 1, docs/1.9-build/notes/build-93.md, asks for 4).
//   guard   checkMock with pixels (scripts/mock-check.mjs) on the sheet at 390, 800 and 1032 wide, on the five palettes
//           and every look, in English and in Arabic: with two sounds playing (every control drawn), and quiet with a
//           sound that could not play ("Try again").
//   lock    with SELLS_PLUS=1 (the export sells Plus; the page says it is the Android shell) the reader has no Plus: the
//           mark stands by the title and the padlock on the round button, either a sound's tap or the button's opens the
//           upgrade sheet, its preview plays Rain, and when the preview's sound fails the ambience sheet never shows
//           the failure line in the lock's place. The locked sheet is held to checkMock too, in English and in Arabic.
//
//   NEXT_PUBLIC_PLUS_ENFORCED_ANDROID=1 NEXT_PUBLIC_REVENUECAT_ANDROID_KEY=walk npm run build:android
//   node scripts/gate/ambience-sheet.mjs [shots dir]
//   SELLS_PLUS=1 node scripts/gate/ambience-sheet.mjs [shots dir]
//
// The whole of it is long. Its parts are independent, so they can run side by side: PART=play,taps,stills,guard (or,
// with SELLS_PLUS=1, lock,preview), AT=390,800,1032 and IN=en,ar each name what one run takes.
//
// A build for Ven's own phone has ten sounds and carries the four the website does not serve yet; any other has the six
// it has always had (lib/ambience/ambience.ts). The walk takes what the sheet shows, and asks for one or the other.
//
// Chromium starts audio only from a tap here (--autoplay-policy=user-gesture-required, a phone browser's
// rule; the apps' shells waive it), so a sound that plays was started by the tap. The iPhone app's own
// answer for a bundled sound (no HTTP status) cannot be drawn by Chromium; lib/ambience/__tests__/
// starts.test.ts holds the player to it.
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { EARNED, EVERY, LOOKS, PALETTES, checkMock } from "../mock-check.mjs";
import { NATIVE_UA, go, serveLikeTheShell } from "../lib/shell-server.mjs";
import { SELLS_PLUS, asAndroidShell, checkSells, readerWords } from "../lib/sells-plus.mjs";

const OWN = "/opt/pw-browsers/chromium";
const OUT = new URL("../../out", import.meta.url).pathname;
const SHOTS = process.argv[2] ? path.resolve(process.argv[2]) : null;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const WORDS = {
  en: JSON.parse(fs.readFileSync("lib/i18n/messages/en.json", "utf8")),
  ar: JSON.parse(fs.readFileSync("lib/i18n/messages/ar.json", "utf8")),
};
/** In the sheet's order: each sound's file, and the four that stand in a test build alone until Ven has heard them. */
const FILES = {
  bell: "/audio/ambience/bell.mp3",
  peal: "/audio/ambience/peal.mp3",
  board: "/audio/ambience/web/board.mp3",
  fire: "/audio/ambience/web/fire.mp3",
  night: "/audio/ambience/web/night.mp3",
  rain: "/audio/ambience/rain.mp3",
  stream: "/audio/ambience/web/stream.mp3",
  sea: "/audio/ambience/sea.mp3",
  wind: "/audio/ambience/wind.mp3",
  birds: "/audio/ambience/birds.mp3",
};
const HEARD = Object.keys(FILES).filter((id) => !FILES[id].includes("/web/"));
const list = (name, all) => (process.env[name] ? process.env[name].split(",").map((x) => x.trim()) : all);
const PARTS = list("PART", ["play", "taps", "stills", "guard", "lock", "preview"]);
const LANGS = list("IN", ["en", "ar"]);
const SIZES = [
  [390, 844],
  [800, 1280],
  [1032, 1366],
];
const WIDTHS = SIZES.filter(([w]) => list("AT", SIZES.map(([x]) => String(x))).includes(String(w)));
const ALL = EVERY;
// PREVIEW_ONLY=390[,800,...] runs the Plus preview alone at those widths (Updates 79, 2026-11-15, for the one
// contrast fail at 390 that moved between runs): it also says when checkMock ran against the preview's minute
// (TRY_MINUTE_MS, lib/premium/plusTry.ts) and reads a failing line's box against the window's own clip.
const PREVIEW_ONLY = process.env.PREVIEW_ONLY ? process.env.PREVIEW_ONLY.split(",").map(Number) : null;
checkSells(OUT);
// The five palettes, the two earned by reading and every look the registry holds (seventeen until build 95 note 16 took the sea's two).
if (PALETTES.length !== 5 || EARNED.length !== 2 || LOOKS.length < 1) throw new Error(`expected the five palettes, the two earned and the looks, found ${PALETTES.length}, ${EARNED.length} and ${LOOKS.length}`);
for (const s of HEARD) if (!fs.existsSync(path.join(OUT, FILES[s]))) throw new Error(`the export does not carry ${FILES[s]}`);

// The page's Web Audio, watched: every context and its state, each decoding and how it ended, each
// source started and the state of its context at that moment.
const WATCH = () => {
  const log = (window.__ambience = { contexts: [], decoded: [], started: [] });
  const AC = window.AudioContext;
  if (!AC) return;
  const decode = AC.prototype.decodeAudioData;
  AC.prototype.decodeAudioData = function (data, ...rest) {
    const bytes = data?.byteLength ?? 0;
    const p = decode.call(this, data, ...rest);
    p?.then?.(
      (b) => log.decoded.push({ bytes, seconds: b.duration }),
      (e) => log.decoded.push({ bytes, error: String(e) }),
    );
    return p;
  };
  const start = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function (...a) {
    log.started.push({ state: this.context.state, seconds: this.buffer?.duration ?? null, loop: this.loop });
    return start.apply(this, a);
  };
  window.AudioContext = function (...a) {
    const c = new AC(...a);
    log.contexts.push(c);
    return c;
  };
  window.AudioContext.prototype = AC.prototype;
};

let fails = 0;
const fail = (what) => {
  fails += 1;
  console.log(`  ✗ ${what}`);
};
const ok = (what) => console.log(`  ✓ ${what}`);

const browser = await chromium.launch({ ...(fs.existsSync(OWN) ? { executablePath: OWN } : {}), args: ["--autoplay-policy=user-gesture-required"] });

async function open(lang, [width, height], { blocked = [], scale = 1 } = {}) {
  const ctx = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: scale,
    colorScheme: "dark",
    reducedMotion: "no-preference",
    isMobile: width < 700,
    hasTouch: true,
    userAgent: NATIVE_UA,
    // The reader's language as the tap walk sets it (scripts/tap-walk.mjs, --lang): the key the app
    // keeps, the browser's language and the cookie, so the Android shell's lane reads it too.
    ...(lang !== "en" ? { locale: lang } : {}),
  });
  if (lang !== "en") await ctx.addCookies([{ name: "purify_locale", value: lang, url: "https://localhost" }]);
  await ctx.addInitScript((l) => {
    try {
      localStorage.setItem("purify:onboarded", "99");
      localStorage.setItem("purify:whatsNewSeen", "99");
      localStorage.setItem("CapacitorStorage.purify_locale", l);
    } catch {}
  }, lang);
  await ctx.addInitScript(WATCH);
  if (SELLS_PLUS) await asAndroidShell(ctx);
  const asked = {};
  await serveLikeTheShell(ctx, OUT, asked);
  // A sound whose file cannot be had (to draw the failure line): the shell answers nothing for it.
  for (const s of blocked) await ctx.route(`**${FILES[s]}`, (r) => r.abort());
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await go(page, "/bible/john/1/", { timeout: 30000 });
  await page.waitForTimeout(2500);
  return { ctx, page, asked, errors };
}

const t = (lang, key) => WORDS[lang][key] ?? WORDS.en[key];
const sheetSel = (lang) => `[role="dialog"][aria-label="${t(lang, "ambience.title")}"]`;

/** Tap at the middle of what a locator names, with the finger (the DevTools protocol's touch). */
async function tapAt(page, locator) {
  const box = await locator.boundingBox();
  if (!box) throw new Error("nothing to tap");
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  return box;
}

async function openSheet(page, lang) {
  const button = page.locator(`button[aria-label="${t(lang, "ambience.title")}"]`).filter({ visible: true }).first();
  await button.waitFor({ timeout: 20000 });
  await tapAt(page, button);
  await page.locator(sheetSel(lang)).waitFor({ timeout: 10000 });
  await page.waitForTimeout(900);
}

/** A sound in the sheet's row. */
const tileOf = (page, lang, s) => page.locator(`${sheetSel(lang)} button[data-ambience-tile="${s}"]`).first();
/** The round button: plays what stands on the stage, and stops it. */
const roundOf = (page, lang) => page.locator(`${sheetSel(lang)} [data-ambience-play]`).first();
/** What the sheet says: which sounds play, and its words. */
const said = (page, lang) =>
  page.evaluate((sel) => {
    const el = document.querySelector(`${sel} [data-ambience-said]`);
    const shown = [...(el?.children ?? [])].filter((c) => !c.hasAttribute("aria-hidden")).map((c) => c.innerText).join(" ");
    return { playing: (el?.dataset.playing ?? "").split(" ").filter(Boolean), words: shown.replace(/\s+/g, " ").trim() };
  }, sheetSel(lang));

/** Waits until the sheet says that `id` plays, or that it could not. */
async function heard(page, lang, id, ms = 12000) {
  let now = await said(page, lang);
  const failed = (w) => w.includes(t(lang, "ambience.failed")) || w.includes(t(lang, "ambience.needsConnection"));
  for (let waited = 0; waited < ms && !now.playing.includes(id) && !failed(now.words); waited += 200) {
    await page.waitForTimeout(200);
    now = await said(page, lang);
  }
  return { ...now, plays: now.playing.includes(id), failed: failed(now.words) };
}

async function waitText(locator, want, ms = 12000) {
  for (let waited = 0; waited < ms; waited += 200) {
    const text = (await locator.innerText().catch(() => "")).replace(/\s+/g, " ");
    if (want(text)) return text;
    await locator.page().waitForTimeout(200);
  }
  return (await locator.innerText().catch(() => "")).replace(/\s+/g, " ");
}

/** The sounds of this export, as its sheet shows them: the ten, or the six. */
async function soundsOf(page, lang) {
  const there = await page.evaluate((sel) => [...document.querySelectorAll(`${sel} button[data-ambience-tile]`)].map((b) => b.dataset.ambienceTile), sheetSel(lang));
  const want = there.length > HEARD.length ? Object.keys(FILES) : HEARD;
  if (JSON.stringify(there) !== JSON.stringify(want)) fail(`the sheet's sounds are ${there.join(", ")}, not ${want.join(", ")}`);
  return there;
}

/** What a tap is measured by: the sheet's words and states, the sliders' values, the scroll, the dialogs. */
const state = (page) =>
  page.evaluate(() => {
    const ds = [...document.querySelectorAll('[role="dialog"]')].map((d) => d.getAttribute("aria-label"));
    const marks = [...document.querySelectorAll('[role="dialog"] [aria-pressed], [role="dialog"] [role="slider"]')].map((e) => `${e.getAttribute("aria-pressed") ?? ""}${e.getAttribute("aria-valuenow") ?? ""}`);
    const words = [...document.querySelectorAll('[role="dialog"]')].map((d) => d.innerText).join("|");
    return JSON.stringify({ ds, marks, words });
  });

/** A tap by the finger that must change something, with what stood under the finger kept in place. */
async function tapMust(page, locator, what, { settle = 700, at = null } = {}) {
  const before = await state(page);
  const box0 = await locator.boundingBox();
  if (!box0) return fail(`${what}: not drawn`);
  const x = at ? box0.x + box0.width * at : box0.x + box0.width / 2;
  const y = box0.y + box0.height / 2;
  await page.touchscreen.tap(x, y);
  await page.waitForTimeout(settle);
  const after = await state(page);
  if (after === before) return fail(`${what}: the tap changed nothing`);
  const box1 = await locator.boundingBox().catch(() => null);
  if (box1) {
    const moved = Math.max(Math.abs(box1.y - box0.y), Math.abs(box1.x - box0.x));
    if (moved > 1) return fail(`${what}: moved ${Math.round(moved)}px under the finger`);
  }
  ok(what);
}

async function guard(page, lang, size, label) {
  const result = await checkMock(page, sheetSel(lang), { palettes: ALL, pixels: true });
  const n = result.failures.length;
  if (n) {
    fail(`checkMock ${label} at ${size[0]} in ${lang}: ${n} failure(s)`);
    for (const f of result.failures.slice(0, 12)) console.log(`      ${f.check} on ${f.palette}: ${f.what} ${f.detail ?? ""}`);
  } else ok(`checkMock ${label} at ${size[0]} in ${lang}: passes on ${ALL.length} palettes and looks`);
  if (result.allowed?.length) for (const a of result.allowed) console.log(`      allowed: ${a}`);
}

async function shot(page, name) {
  if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${name}.png`) });
}

console.log(`The ambience sheet on the export, ${readerWords()}, motion on.`);

if (PREVIEW_ONLY) {
  console.log(`PREVIEW_ONLY: the Plus preview alone, at ${PREVIEW_ONLY.join(", ")}`);
} else if (!SELLS_PLUS) {
  // ---- play: each sound, from the bundle, by a tap.
  if (PARTS.includes("play")) {
    const lang = "en";
    const { ctx, page, asked, errors } = await open(lang, SIZES[0]);
    await openSheet(page, lang);
    const sounds = await soundsOf(page, lang);
    console.log(`\nplay: each of the ${sounds.length} sounds by a tap, at 390`);
    for (const s of sounds) {
      const tile = tileOf(page, lang, s);
      const startedBefore = await page.evaluate(() => window.__ambience.started.length);
      const box0 = await tapAt(page, tile);
      const now = await heard(page, lang, s);
      const log = await page.evaluate((n) => ({ started: window.__ambience.started.slice(n), states: window.__ambience.contexts.map((c) => c.state) }), startedBefore);
      const fromBundle = (asked.asked ?? []).some((a) => String(a).includes(FILES[s])) && !(asked.missing ?? []).some((a) => String(a).includes(FILES[s]));
      const started = log.started.find((x) => x.state === "running" && x.loop && x.seconds > 20);
      const box1 = await tile.boundingBox();
      const moved = Math.max(Math.abs(box1.y - box0.y), Math.abs(box1.x - box0.x));
      if (now.plays && !now.failed && started && fromBundle) ok(`${s}: asked of the bundle, decoded (${started.seconds.toFixed(1)}s), started on a running context, looped; "${now.words}"`);
      else fail(`${s}: "${now.words}", from the bundle ${fromBundle}, started ${JSON.stringify(log.started)}, contexts ${JSON.stringify(log.states)}`);
      if (moved > 1) fail(`${s}: it moved ${Math.round(moved)}px under the finger as the sound began`);
      if (s === "rain") await shot(page, "play-rain-390");
      await tapAt(page, tile);
      await page.waitForTimeout(1200);
      if ((await tile.getAttribute("aria-pressed")) !== "false" || (await said(page, lang)).playing.length) fail(`${s}: tapped again, it did not stop`);
    }
    const bad = (await page.evaluate(() => window.__ambience.decoded)).filter((d) => d.error);
    if (bad.length) fail(`decoding failed: ${JSON.stringify(bad)}`);
    if (errors.length) fail(`page errors: ${errors.join(" | ")}`);
    await ctx.close();
  }

  // ---- taps: every control of the sheet, motion on.
  if (PARTS.includes("taps")) {
    const lang = "en";
    const { ctx, page } = await open(lang, SIZES[0]);
    await openSheet(page, lang);
    console.log("\ntaps: every control of the sheet, at 390, motion on");
    const sheet = page.locator(sheetSel(lang));
    await tapMust(page, tileOf(page, lang, "rain"), "Rain: plays", { settle: 2500 });
    await tapMust(page, sheet.locator(`[role="slider"][aria-label="${t(lang, "ambience.volume")}"]`), "Volume: set by a tap", { at: 0.25 });
    for (const key of ["15", "30", "60", "off"]) {
      const name = key === "off" ? t(lang, "common.off") : t(lang, "today.minRead").replace(/\{count(?:, *plural,[^}]*\})?\}/, key);
      const choice = sheet.locator(`[role="group"][aria-label="${t(lang, "player.sleep")}"] button`).filter({ hasText: key === "off" ? name : key }).first();
      await tapMust(page, choice, `Sleep timer: ${key === "off" ? "Off" : `${key} minutes`}`);
    }
    await tapMust(page, tileOf(page, lang, "bell"), "Bell and stillness: joins Rain", { settle: 2500 });
    await tapMust(page, sheet.locator(`[role="slider"][aria-label="${t(lang, "ambience.rain")}"]`), "Rain's own volume: set by a tap", { at: 0.3 });
    await tapMust(page, sheet.locator(`[role="slider"][aria-label="${t(lang, "ambience.bell")}"]`), "Bell's own volume: set by a tap", { at: 0.7 });
    await tapMust(page, tileOf(page, lang, "sea"), "The sea: takes Rain's place", { settle: 2500 });
    const two = async (what) => {
      const lit = await page.evaluate((sel) => [...document.querySelectorAll(`${sel} button[data-ambience-tile][aria-pressed="true"]`)].map((b) => b.dataset.ambienceTile), sheetSel(lang));
      const { playing } = await said(page, lang);
      const both = (x) => x.length === 2 && x.includes("bell") && x.includes("sea");
      if (both(lit) && both(playing)) ok(`${what}: ${lit.join(" and ")}`);
      else fail(`${what}: lit ${lit.join(", ") || "none"}, playing ${playing.join(", ") || "none"}`);
    };
    await two("two play after a third sound");
    await tapMust(page, roundOf(page, lang), "The round button: all of it stops", { settle: 1400 });
    const quiet = await said(page, lang);
    if (quiet.playing.length) fail(`the round button left ${quiet.playing.join(" and ")} playing`);
    await tapMust(page, roundOf(page, lang), "The round button: both come back", { settle: 2500 });
    await two("the same two play again");
    await tapMust(page, tileOf(page, lang, "bell"), "Bell and stillness: stops", { settle: 1400 });
    await tapMust(page, tileOf(page, lang, "sea"), "The sea: stops", { settle: 1400 });
    await shot(page, "taps-quiet-390");
    await tapMust(page, sheet.locator(`button[aria-label="${t(lang, "common.close")}"]`).filter({ visible: true }).last(), "Close: the sheet goes", { settle: 900 });
    await ctx.close();
  }

  // ---- stills for his yes, at twice the pixels: 390 on Dark with one sound playing and with two, and
  // the same on a light look (Stone, a clean neutral; never the parchment ground in a design).
  if (SHOTS && PARTS.includes("stills")) {
    console.log("\nstills: 390, at twice the pixels");
    const lang = "en";
    const { ctx, page } = await open(lang, SIZES[0], { scale: 2 });
    await openSheet(page, lang);
    await shot(page, "still-0-quiet-dark");
    await tapAt(page, tileOf(page, lang, "rain"));
    await heard(page, lang, "rain");
    await page.waitForTimeout(900);
    await shot(page, "still-1-one-playing-dark");
    await tapAt(page, tileOf(page, lang, "peal"));
    await heard(page, lang, "peal");
    await page.waitForTimeout(900);
    await shot(page, "still-2-two-playing-dark");
    await page.evaluate(() => {
      document.documentElement.setAttribute("data-reading-mode", "parchment");
      document.documentElement.setAttribute("data-look", "stone");
    });
    await page.waitForTimeout(900);
    await shot(page, "still-3-two-playing-light");
    ok("stills taken");
    await ctx.close();
  }

  // ---- guard: checkMock with pixels, three widths, 22 palettes and looks, English and Arabic.
  for (const lang of PARTS.includes("guard") ? LANGS : []) {
    for (const size of WIDTHS) {
      console.log(`\nguard: ${size[0]} wide, ${lang}`);
      {
        const { ctx, page } = await open(lang, size);
        await openSheet(page, lang);
        await tapAt(page, tileOf(page, lang, "rain"));
        await heard(page, lang, "rain");
        await tapAt(page, tileOf(page, lang, "bell"));
        await heard(page, lang, "bell");
        await page.waitForTimeout(800);
        // The first begun stands where the language begins: on the left in English, on the right in Arabic.
        const sides = await page.evaluate((sel) => Object.fromEntries([...document.querySelectorAll(`${sel} [data-pane]`)].map((p) => [p.dataset.pane, Math.round(p.getBoundingClientRect().left)])), sheetSel(lang));
        if (sides.rain !== undefined && sides.bell !== undefined && (lang === "ar" ? sides.rain > sides.bell : sides.rain < sides.bell)) ok(`the first of the two stands on the ${lang === "ar" ? "right" : "left"}`);
        else fail(`the sides of the two paintings: ${JSON.stringify(sides)}`);
        await shot(page, `two-playing-${size[0]}-${lang}`);
        await guard(page, lang, size, "two sounds playing");
        await ctx.close();
      }
      {
        // Quiet: Wind played and stopped, and Rain could not play ("Try again").
        const { ctx, page } = await open(lang, size, { blocked: ["rain"] });
        await openSheet(page, lang);
        await tapAt(page, tileOf(page, lang, "wind"));
        await heard(page, lang, "wind");
        await tapAt(page, tileOf(page, lang, "wind"));
        await page.waitForTimeout(1200);
        await tapAt(page, tileOf(page, lang, "rain"));
        const now = await heard(page, lang, "rain");
        if (now.failed) ok(`a sound that could not play says so: "${now.words}"`);
        else fail(`a sound that could not play says "${now.words}"`);
        await page.waitForTimeout(600);
        await shot(page, `failed-${size[0]}-${lang}`);
        await guard(page, lang, size, "quiet, one failed");
        await ctx.close();
      }
    }
  }
} else {
  // ---- lock: a reader with no Plus.
  for (const lang of PARTS.includes("lock") ? LANGS : []) {
    console.log(`\nlock: a reader with no Plus, ${lang}, at 390`);
    const { ctx, page } = await open(lang, SIZES[0], { blocked: lang === "en" ? [] : ["rain"] });
    await openSheet(page, lang);
    await soundsOf(page, lang);
    const locked = await page.evaluate((sel) => {
      const d = document.querySelector(sel);
      return { round: d.querySelector("[data-ambience-play]")?.dataset.ambiencePlay ?? null, padlock: Boolean(d.querySelector("[data-ambience-play] svg")), head: (d.querySelector("p.ui-heading")?.parentElement?.innerText ?? "").replace(/\s+/g, " "), dials: d.querySelectorAll('[role="slider"]').length };
    }, sheetSel(lang));
    if (locked.round === "locked" && locked.padlock && locked.head.includes(t(lang, "plus.badge")) && locked.dials === 0) ok(`the padlock on the round button and the mark by the title ("${locked.head}")`);
    else fail(`the locked sheet: ${JSON.stringify(locked)}`);
    await guard(page, lang, SIZES[0], "locked");
    // A tap opens the upgrade sheet; its preview plays Rain (or, with Rain's file kept away, fails).
    await tapAt(page, tileOf(page, lang, "rain"));
    const plus = page.locator(`[role="dialog"][aria-label="${t(lang, "plus.sheet.title")}"]`).first();
    await plus.waitFor({ timeout: 10000 }).catch(() => {});
    // Where the sheet comes to rest, not where it passes on its way up.
    await page.waitForTimeout(1200);
    if (!(await plus.count())) fail("a locked sound's tap opened no upgrade sheet");
    else {
      ok("a locked sound's tap opens the upgrade sheet");
      // Ambience's own Try it (components/billing/KeptPaywall.tsx), unless the sheet opened on it working.
      const tryIt = plus.locator('[data-plus-try-open="ambience"]').first();
      if (await tryIt.count()) await tapAt(page, tryIt);
      await page.waitForTimeout(4000);
      const words = (await plus.innerText()).replace(/\s+/g, " ");
      const shown = lang === "en" ? t(lang, "ambience.playing") : t(lang, "ambience.failed");
      if (words.includes(shown)) ok(`the preview's Rain says "${shown}"`);
      else fail(`the preview's Rain does not say "${shown}"`);
      await shot(page, `lock-preview-${lang}`);
      await tapAt(page, plus.locator(`button[aria-label="${t(lang, "common.close")}"]`).filter({ visible: true }).last());
      await page.waitForTimeout(1500);
    }
    const after = await page.locator(sheetSel(lang)).innerText().catch(() => "");
    const told = ["ambience.failed", "ambience.needsConnection", "ambience.loading"].filter((key) => after.includes(t(lang, key)));
    for (const key of told) fail(`after the preview, the locked sheet says "${t(lang, key)}"`);
    if (!told.length) ok("after the preview, the locked sheet says nothing of a sound that could not play");
    // And the round button opens the same upgrade sheet.
    await tapAt(page, roundOf(page, lang));
    if (await plus.waitFor({ timeout: 10000 }).then(() => true, () => false)) ok("the round button opens the upgrade sheet too");
    else fail("the locked round button opened no upgrade sheet");
    await shot(page, `lock-after-${lang}`);
    await ctx.close();
  }
}

if (SELLS_PLUS && PARTS.includes("preview")) {
  // ---- preview: the Plus preview's strip wears the pictures (build 95, note 22, his word of
  // 2026-11-13 about 14:29 UTC, "the Plus preview's strip takes the photographs too"). Opened as a
  // reader without Plus opens it, from a locked sound and Ambience's Try it; each tile shows its
  // sound's small picture; in English a finger plays a second sound and the tile under it does not
  // move; checkMock with pixels on the preview at each width, in English and in Arabic.
  console.log("\npreview: the Plus preview's strip, with the pictures");
  for (const lang of LANGS) {
    for (const size of WIDTHS.filter((z) => !PREVIEW_ONLY || PREVIEW_ONLY.includes(z[0]))) {
      const { ctx, page } = await open(lang, size, { blocked: lang === "en" ? [] : ["rain"] });
      await openSheet(page, lang);
      const sounds = await soundsOf(page, lang);
      await tapAt(page, tileOf(page, lang, "rain"));
      const plus = page.locator(`[role="dialog"][aria-label="${t(lang, "plus.sheet.title")}"]`).first();
      await plus.waitFor({ timeout: 10000 }).catch(() => {});
      await page.waitForTimeout(1200);
      const tryIt = plus.locator('[data-plus-try-open="ambience"]').first();
      if (await tryIt.count()) await tapAt(page, tryIt);
      const tryAt = await page.evaluate(() => {
        window.__restAt = null;
        new MutationObserver(() => { if (window.__restAt === null && document.querySelector(".plus-try-rest")) window.__restAt = performance.now(); }).observe(document.body, { subtree: true, childList: true });
        return performance.now();
      });
      const preview = page.locator('[data-plus-try="ambience"]').first();
      if (!(await preview.waitFor({ timeout: 10000 }).then(() => true, () => false))) {
        fail(`the Plus preview of Ambience did not open at ${size[0]} in ${lang}`);
        await ctx.close();
        continue;
      }
      await page.waitForTimeout(3000);
      // The preview's window is named for its feature too ("Ambience"): the strip is the group that holds the sounds.
      const strip = preview.locator(`[role="group"][aria-label="${t(lang, "ambience.title")}"]`).filter({ has: page.locator("button[aria-pressed]") }).first();
      const shown = await strip.evaluate((el) =>
        [...el.querySelectorAll("button")].map((b) => {
          const img = b.querySelector("img");
          return { src: img?.getAttribute("src") ?? null, painted: Boolean(img?.complete && img.naturalWidth > 0), h: Math.round(b.getBoundingClientRect().height) };
        }),
      );
      const expected = sounds.map((s) => `/audio/ambience/art/${s}.small.webp`);
      if (shown.length === expected.length && shown.every((x, i) => x.src === expected[i] && x.painted && x.h === 108)) ok(`the strip's ${shown.length} tiles each show their sound's picture, painted, 108px tall, at ${size[0]} in ${lang}`);
      else fail(`the strip at ${size[0]} in ${lang}: ${JSON.stringify(shown)}`);
      if (lang === "en" && size === SIZES[0]) {
        const sea = strip.locator("button").nth(sounds.indexOf("sea"));
        await sea.scrollIntoViewIfNeeded();
        await page.waitForTimeout(400);
        const before = await sea.boundingBox();
        await tapAt(page, sea);
        const text = await waitText(sea, (x) => x.includes(t(lang, "ambience.playing")) || x.includes(t(lang, "ambience.failed")));
        const after = await sea.boundingBox();
        const moved = before && after ? Math.max(Math.abs(after.x - before.x), Math.abs(after.y - before.y)) : 99;
        if (text.includes(t(lang, "ambience.playing")) && moved <= 4) ok(`a finger on The sea in the strip plays it, and the tile does not move (${moved.toFixed(1)}px)`);
        else fail(`The sea in the strip: "${text}", moved ${moved.toFixed(1)}px`);
      }
      const ckFrom = await page.evaluate(() => performance.now());
      const result = await checkMock(page, '[data-plus-try="ambience"]', { palettes: ALL, pixels: true });
      const ck = await page.evaluate(() => ({ now: performance.now(), rest: window.__restAt }));
      const secs = (x) => `${((x - tryAt) / 1000).toFixed(1)}s`;
      console.log(`      the minute: checkMock ran from ${secs(ckFrom)} to ${secs(ck.now)} after Try it; the lock's words came ${ck.rest === null ? "not yet" : `at ${secs(ck.rest)}${ck.rest > ckFrom && ck.rest < ck.now ? ", while checkMock ran" : ""}`}`);
      if (result.failures.length) {
        fail(`checkMock the Plus preview at ${size[0]} in ${lang}: ${result.failures.length} failure(s)`);
        for (const f of result.failures.slice(0, 12)) console.log(`      ${f.check} on ${f.palette}: ${f.what} ${f.detail ?? ""}`);
        // Each failing line's box against the window's own clip, as it stands now (checkMock puts every scroll back).
        for (const f of result.failures.filter((x) => x.check === "contrast").slice(0, 6)) {
          const said = String(f.what).replace(/^"|"$/g, "").slice(0, 30);
          const box = await page.evaluate((said) => {
            const root = document.querySelector('[data-plus-try="ambience"]');
            const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
            for (let t = w.nextNode(); t; t = w.nextNode()) {
              if (!t.textContent.replace(/\s+/g, " ").trim().startsWith(said)) continue;
              const r = document.createRange();
              r.selectNodeContents(t);
              const b = r.getBoundingClientRect();
              let clip = null;
              for (let n = t.parentElement; n && n !== root; n = n.parentElement) {
                const cs = getComputedStyle(n);
                if (cs.overflowY !== "visible") { const c = n.getBoundingClientRect(); clip = { cls: String(n.className).slice(0, 40), overflowY: cs.overflowY, top: Math.round(c.top), bottom: Math.round(c.bottom), scrollTop: Math.round(n.scrollTop), scrollHeight: n.scrollHeight, clientHeight: n.clientHeight }; break; }
              }
              const inside = clip ? Math.min(b.bottom, clip.bottom) - Math.max(b.top, clip.top) >= 1 : null;
              return { top: Math.round(b.top), bottom: Math.round(b.bottom), clip, inside, rest: Boolean(document.querySelector(".plus-try-rest")) };
            }
            return null;
          }, said);
          console.log(`      the box of "${said}": ${JSON.stringify(box)}`);
        }
      } else ok(`checkMock the Plus preview at ${size[0]} in ${lang}: passes on ${ALL.length} palettes and looks`);
      if (result.allowed?.length) for (const a of result.allowed) console.log(`      allowed: ${a}`);
      await shot(page, `preview-${lang}-${size[0]}`);
      await ctx.close();
    }
  }
}

await browser.close();
console.log(fails ? `\n${fails} fail(s).` : "\nAll passed.");
process.exit(fails ? 1 : 0);
