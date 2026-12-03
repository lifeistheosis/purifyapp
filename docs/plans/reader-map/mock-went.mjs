#!/usr/bin/env node
// Mock-up 15: "I went", asked once (2.0 onboarding, section 5.3). The plan is
// docs/plans/onboarding-2.0.md, "5.3 'I went', asked once"; his word to draw it, 2026-12-03:
// "Keep, and draw 5.3 next".
//
//   node docs/plans/reader-map/mock-went.mjs [<export>]
//
// writes img/mock-went-before.jpg, img/mock-went-ask.jpg, img/mock-went.jpg,
// img/mock-went-motion.jpg, img/mock-went-notyet.jpg, img/mock-went-line.jpg and
// img/mock-went-ar.jpg; mock-went-page.mjs makes the page from them.
//
// Drawn from the app's own Today on the native export, never by hand. The reader is the
// Catholic road's (the walk of mock-week-close.mjs), who chose a Sunday in Your first Liturgy,
// a Greek Orthodox parish, with four of the six things ready. The app draws its own reminder
// card for them (components/today/FirstLiturgyReminder.tsx) on the day itself; only that card
// changes, its lines, pill and classes all the app's own:
//
//   before   the card on the Sunday they chose, as it is. From the Monday it is gone.
//   ask      the days after: the same card asks "Did you go?", the day and the parish under
//            it, and two answers of one weight, "I went" and "Not yet".
//   went     after "I went": "You went.", then the guide's own Coming back words, in the week's
//            close's finish (app/globals.css, week-close-*: the light, the line, the next).
//   motion   that finish as three frames of one move.
//   notyet   after "Not yet": the guide's own question with two of its own answers, "This
//            Sunday" in one tap and "Not sure yet", which closes it as it does in the guide.
//   line     an Orthodox reader's look (lib/today/smallLook.ts): the same ask in one quiet line.
//   ar       the ask in Arabic, for the mirror. The four new lines stand in English here; their
//            Arabic comes with the build, with the other nineteen languages.
//
// Every still is held to checkMock (the five palettes and the two earned) before it is kept.
// The motion's frames are parts of one move and are not checked one by one.

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../..");
const OUT = path.resolve(process.argv[2] ?? path.join(ROOT, "out"));
const IMG = path.join(HERE, "img");
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");
const sharp = require("sharp");
const at = (p) => pathToFileURL(path.join(ROOT, p)).href;
const { NATIVE_UA, serveLikeTheShell, go } = await import(at("scripts/lib/shell-server.mjs"));
const { checkMock, printMockCheck } = await import(at("scripts/mock-check.mjs"));
const EN = JSON.parse(fs.readFileSync(path.join(ROOT, "lib/i18n/messages/en.json"), "utf8"));

if (!fs.existsSync(path.join(OUT, "index.html"))) throw new Error(`no native export in ${OUT}`);

/** The words: the first four are new, and his to pass; the rest are the guide's own, in all 21 languages. */
export const WORDS = {
  ask: "Did you go?",
  went: "I went",
  notYet: "Not yet",
  done: "You went.",
  next: EN["start.liturgy.after.again.body"],
  when: EN["start.liturgy.when.title"],
  thisSunday: EN["start.liturgy.when.thisSunday"],
  notSure: EN["start.liturgy.when.notSure"],
};

/** The finish's parts as the week's close moves them (app/globals.css): each one's start, in ms. */
const PARTS = [
  [".week-close-pool", 0],
  [".week-close-a", 280],
  [".week-close-b", 490],
];
/** The three moments of the finish shown, in ms: as the close's stills hold it. */
const FRAMES = [200, 600, 1400];

const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
let ok = true;

const context = (reducedMotion) =>
  browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: "dark", isMobile: true, hasTouch: true, userAgent: NATIVE_UA, locale: "en-US", timezoneId: "Europe/Athens", reducedMotion });

const shell = async (ctx) => {
  await ctx.addInitScript(() => {
    localStorage.setItem("purify:whatsNewSeen", "99");
    // The phone's own language, which the app opens in (lib/i18n/launchLanguage.ts): set once the questions are answered.
    const own = localStorage.getItem("mock:device-language");
    if (own) {
      Object.defineProperty(navigator, "languages", { get: () => [own] });
      Object.defineProperty(navigator, "language", { get: () => own });
    }
    window.androidBridge = { postMessage() {} };
    window.Capacitor = { getPlatform: () => "android", isNativePlatform: () => true };
  });
  await serveLikeTheShell(ctx, OUT, {});
};

/**
 * A reader on the export, through the questions to Today, whose plan in the guide is today's
 * Sunday: the app then draws its own reminder for them. `orthodox` gives them a practicing
 * Orthodox reader's answers, and so the quiet line; `language` opens the app in it.
 */
const reader = async (ctx, { language, orthodox } = {}) => {
  const page = await ctx.newPage();
  await go(page, "/");
  const d = page.locator('[role="dialog"]').first();
  await d.waitFor({ state: "visible", timeout: 30000 });
  const tap = async (re, optional = false) => {
    const b = d.getByRole("button", { name: re }).first();
    try {
      await b.waitFor({ state: "visible", timeout: optional ? 4000 : 15000 });
    } catch (e) {
      if (optional) return;
      throw e;
    }
    await b.click();
    await page.waitForTimeout(1200);
  };
  await tap(/^Begin/);
  await tap(/^Continue without an account/, true);
  await tap(/^Catholic/);
  await tap(/^Continue/);
  await tap(/^Not yet/);
  await tap(/^Daily quiet/);
  await tap(/^Continue with/);
  await page.locator("[data-first-step]").first().waitFor({ state: "visible", timeout: 30000 });
  await page.evaluate(
    ({ language, orthodox }) => {
      const p = (n) => String(n).padStart(2, "0");
      const now = new Date();
      const today = `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
      // lib/start/liturgyPlan.ts: going, a Greek parish, today chosen, the guide read, four of six ready.
      localStorage.setItem(
        "purify:firstLiturgy",
        JSON.stringify({ v: 1, going: true, kind: "greek", date: today, step: "ready", furthest: 8, done: true, checked: ["time", "priest", "clothes", "early"], hiddenFor: null }),
      );
      if (orthodox) {
        localStorage.setItem("purify:background", "orthodox");
        localStorage.setItem("purify:level", "practicing");
      }
      if (language) {
        localStorage.setItem("CapacitorStorage.purify_locale", language);
        localStorage.setItem("mock:device-language", language);
      }
    },
    { language, orthodox },
  );
  if (language) await ctx.addCookies([{ name: "purify_locale", value: language, url: "https://localhost" }]);
  // Opened again, as the reader opens Purify on the day (go() would only move the router).
  await page.reload({ waitUntil: "load", timeout: 120000 });
  const card = page.locator(`section[data-look="${orthodox ? "line" : "card"}"]`).first();
  await card.waitFor({ state: "visible", timeout: 30000 });
  await page.waitForTimeout(2000);
  await card.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await page.waitForTimeout(600);
  return { page, card };
};

/**
 * One of the proposed states, put into the card the app drew. The card is first put back as
 * the app drew it, so each state changes only what it proposes. "before" is the app's own.
 */
const setState = (page, state, { look = "card", lang = "en", moving = false } = {}) =>
  page.evaluate(
    ({ state, look, lang, moving, words }) => {
      const sel = `section[data-look="${look}"]`;
      const now = document.querySelector(sel);
      if (!now) return `no ${look} card`;
      if (!window.__mockCard) window.__mockCard = now.cloneNode(true);
      else now.replaceWith(window.__mockCard.cloneNode(true));
      const card = document.querySelector(sel);
      if (state === "before") return "ok";

      // The Sunday they chose, the last before today, as formatDay (lib/start/liturgyPlan.ts) writes it.
      const t = new Date();
      const sunday = new Date(t.getFullYear(), t.getMonth(), t.getDate() - (t.getDay() || 7));
      const said = new Intl.DateTimeFormat(lang, { weekday: "long", day: "numeric", month: "long" }).format(sunday);
      const day = said.charAt(0).toLocaleUpperCase(lang) + said.slice(1);
      // A new line in English inside another language's card stands isolated, as <bdi>, so a
      // right-to-left card does not move its question mark to the front. With the build it is
      // that language's own line and needs nothing.
      const put = (el, text) => {
        if (lang === "en") {
          el.textContent = text;
          return;
        }
        const bdi = document.createElement("bdi");
        bdi.textContent = text;
        el.replaceChildren(bdi);
      };
      // The card's own pill, as the guide's door wears it.
      const PILL = "tap-press inline-flex min-h-11 items-center rounded-pill border border-paper/22 bg-paper/[0.03] px-[18px] font-sans text-ui font-semibold text-paper";
      const answers = (labels) => {
        const row = document.createElement("div");
        row.className = "mt-3 flex flex-wrap gap-2.5";
        for (const label of labels) {
          const b = document.createElement("button");
          b.type = "button";
          b.className = PILL;
          put(b, label);
          row.append(b);
        }
        return row;
      };

      if (look === "line") {
        const link = card.querySelector('a[href*="first-liturgy"]');
        const col = link?.querySelector(":scope > span.min-w-0");
        const [heading, caption, calm] = col ? [...col.querySelectorAll(":scope > span")] : [];
        const [lamp, chevron] = link ? [...link.querySelectorAll(":scope > svg")] : [];
        if (!link || !heading || !caption || !lamp || !chevron) return "the quiet line is not the one expected";
        const title = heading.textContent.split(" · ")[0];
        const kind = caption.textContent.split(" · ")[0];
        heading.textContent = `${title} · ${words.ask}`;
        caption.textContent = `${day} · ${kind}`;
        calm?.remove();
        chevron.remove();
        col.append(answers([words.went, words.notYet]));
        // The line holds a question now, so it is no longer one door: the same row, not a link.
        const row = document.createElement("div");
        row.className = "flex min-w-0 flex-1 items-start gap-3 py-[13px] ps-1";
        lamp.classList.add("mt-0.5");
        row.append(lamp, col);
        link.replaceWith(row);
        // The × stands level with the question, not halfway down beside the answers.
        card.classList.replace("items-center", "items-start");
        return "ok";
      }

      const inner = card.querySelector(":scope > div");
      const lines = inner ? [...inner.querySelectorAll(":scope > div.min-w-0 > p")] : [];
      const [, when, parts, calm] = lines;
      const door = card.querySelector('a[href*="first-liturgy"]');
      if (!inner || !when || !parts || !door) return "the reminder card is not the one expected";
      const kind = parts.textContent.split(" · ")[0];
      calm?.remove();

      if (state === "ask") {
        put(when, words.ask);
        parts.textContent = `${day} · ${kind}`;
        door.replaceWith(answers([words.went, words.notYet]));
        return "ok";
      }
      if (state === "notyet") {
        when.textContent = words.when;
        parts.remove();
        door.replaceWith(answers([words.thisSunday, words.notSure]));
        return "ok";
      }
      if (state === "went") {
        // The week's close's finish, its own classes (app/globals.css): the light, the line, the next.
        card.classList.add("relative", "overflow-hidden");
        card.setAttribute("data-week-close", moving ? "moving" : "");
        const pool = document.createElement("div");
        pool.className = "week-close-pool";
        pool.setAttribute("aria-hidden", "true");
        card.prepend(pool);
        inner.classList.add("relative");
        when.textContent = words.done;
        when.classList.add("week-close-a", "relative");
        parts.textContent = words.next;
        parts.className = "week-close-b relative mt-1.5 font-sans text-detail leading-[1.55] text-paper/65";
        door.remove();
        return "ok";
      }
      return `no state ${state}`;
    },
    { state, look, lang, moving, words: WORDS },
  );

/** A still: checked, then the screen (or, with `crop`, the card and a little round it) kept. */
const keep = async (page, card, name, label, crop = false) => {
  await page.waitForTimeout(900);
  ok = printMockCheck(await checkMock(page, "body"), label) && ok;
  let clip;
  if (crop) {
    const box = await card.boundingBox();
    clip = { x: 0, y: Math.max(0, box.y - 20), width: 390, height: Math.min(844, box.height + 40) };
  }
  const file = path.join(IMG, `${name}.jpg`);
  await sharp(await page.screenshot({ type: "png", clip })).jpeg({ quality: 84, mozjpeg: true }).toFile(file);
  console.log(`  still: ${path.relative(ROOT, file)} (${fs.statSync(file).size} bytes)\n`);
};

const must = (said) => {
  if (said !== "ok") throw new Error(said);
};

try {
  // The card look, with motion stilled as a reader who asks for less motion has it.
  const still = await context("reduce");
  await shell(still);
  const { page, card } = await reader(still);
  must(await setState(page, "before"));
  await keep(page, card, "mock-went-before", "mock-up 15, before: the card on the Sunday they chose, as it is");
  must(await setState(page, "ask"));
  await keep(page, card, "mock-went-ask", "mock-up 15: the days after, the card asks");
  must(await setState(page, "went"));
  await keep(page, card, "mock-went", "mock-up 15: after I went, at rest");
  must(await setState(page, "notyet"));
  await keep(page, card, "mock-went-notyet", "mock-up 15: after Not yet", true);

  // The finish with motion on, held at three moments of one move.
  const moving = await context("no-preference");
  await shell(moving);
  const live = await reader(moving);
  must(await setState(live.page, "went", { moving: true }));
  const box = await live.card.boundingBox();
  const clip = { x: 0, y: Math.max(0, box.y - 16), width: 390, height: Math.min(844, box.height + 32) };
  const shots = [];
  for (const t of FRAMES) {
    await live.page.evaluate(
      ({ t, PARTS }) => {
        for (const [sel, start] of PARTS) {
          const el = document.querySelector(`[data-week-close] ${sel}`);
          el.style.animationDelay = `${start - t}ms`;
          el.style.animationPlayState = "paused";
        }
      },
      { t, PARTS },
    );
    await live.page.waitForTimeout(250);
    shots.push(await live.page.screenshot({ type: "png", clip }));
  }
  const [w, h] = [780, Math.round(clip.height * 2)];
  const gap = 24;
  const strip = path.join(IMG, "mock-went-motion.jpg");
  await sharp({ create: { width: w * 3 + gap * 2, height: h, channels: 3, background: { r: 10, g: 10, b: 12 } } })
    .composite(shots.map((input, i) => ({ input, left: i * (w + gap), top: 0 })))
    .jpeg({ quality: 84, mozjpeg: true })
    .toFile(strip);
  console.log(`  motion: ${path.relative(ROOT, strip)} (${fs.statSync(strip).size} bytes)\n`);

  // An Orthodox reader's quiet line, asking.
  const quiet = await context("reduce");
  await shell(quiet);
  const line = await reader(quiet, { orthodox: true });
  must(await setState(line.page, "ask", { look: "line" }));
  await keep(line.page, line.card, "mock-went-line", "mock-up 15: the quiet line, asking", true);

  // Arabic, for the mirror.
  const rtl = await context("reduce");
  await shell(rtl);
  const ar = await reader(rtl, { language: "ar" });
  const dir = await ar.page.evaluate(() => document.documentElement.dir);
  console.log(`  Arabic: dir="${dir}"`);
  must(await setState(ar.page, "ask", { lang: "ar" }));
  await keep(ar.page, ar.card, "mock-went-ar", "mock-up 15 in Arabic: the mirror", true);
} finally {
  await browser.close();
}
if (!ok) {
  console.error("checkMock failed on a still above: nothing is sent until it passes.");
  process.exit(1);
}
console.log("every still passed checkMock");
