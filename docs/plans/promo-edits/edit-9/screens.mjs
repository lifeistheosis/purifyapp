#!/usr/bin/env node
// Promo edit 9, step 1: the app's real screens, kept as the app drew them.
//
//   node docs/plans/promo-edits/edit-9/screens.mjs            every screen
//   node docs/plans/promo-edits/edit-9/screens.mjs calendar   one set of them
//
// The app is opened the way version 1.9's maker opens it (docs/plans/v1.9/video/lib.mjs): the native export in out/,
// answered as the phone's shell answers it, as a new reader with no account and no Plus, on the night palette. Every
// screen is reached by a finger on the glass. What is kept is the page itself, with its scripts taken out and its place
// kept: the film (film.mjs) lays that page on the phone, so its words stay sharp however near the camera comes, and
// nothing of the app's interface is drawn by hand.
//
// One day for the whole film, January 7: the first day of 2027 on which a Church's own calendar changes the whole of
// Today. The Church is the first one on the Old calendar in the list's own alphabet, so the film takes no side.
//
// It refuses a screen that shows a picture on the heritage list, in view or within the part the film scrolls to, a
// picture that did not load, or a word the note's own "never" list keeps out.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { NATIVE_UA, ORIGIN, OUT, PHONE, ROOT, chromium, go, heritageNamedIn, serveLikeTheShell } from "../../v1.9/video/lib.mjs";

export const HERE = path.dirname(fileURLToPath(import.meta.url));
/** Everything made stays out of git: .gitignore keeps /.promo/. */
export const MADE = path.resolve(ROOT, process.env.PROMO_DIR || ".promo", "edit-9");
export const DAY = "2027-01-07T07:40:00-05:00";
export const BROWSER = fs.existsSync("/opt/pw-browsers/chromium") ? { executablePath: "/opt/pw-browsers/chromium" } : {};
const CHURCH = "georgia";
/** How far down its page the Calendar stands in the film. */
export const CAL_TOP = 306;
const KEPT = { "purify:church": CHURCH, "purify:calendar.style": "old" };

// ── What a screen may not show ───────────────────────────────────────────

const LISTED = fs
  .readFileSync(path.join(ROOT, "docs/plans/saints/heritage-list/files.txt"), "utf8")
  .split("\n")
  .map((l) => l.trim())
  .filter(Boolean)
  .map((l) => l.replace(/(\.v\d+)?\.\w+$/, ""));
const NEVER = [/campaign/i, /new chant/i, /keeps your place/i, /every jurisdiction/i, /approved by/i, /reviewed by/i, /Plus for life/i, /year of Plus/i, /free week/i, /read to you/i];
/** Days whose fast in our calendar still waits for an answer (docs/plans/v2.1/theophany-fast/README.md): no month that holds one is kept. */
const WAITING = /[?&]d=2027-01-(02|03|05|06|18|19)\b/;

/** The pictures of these that are on the heritage list, or among the ones its reading of December 2026 adds. */
export const heldAmong = (names) => [...Object.keys(heritageNamedIn(names.join("\n"))), ...names.filter((n) => LISTED.some((l) => n.replace(/(\.v\d+)?\.\w+$/, "").endsWith(l)))];

/** Every picture that is in view when the page is scrolled anywhere from where it stands to `range` pixels further. */
export function picturesWithin(range) {
  const seen = [];
  const add = (src, r, ok = true) => {
    if (!src || src === "none" || src.startsWith("data:")) return;
    if (r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight + range && r.right > 0 && r.left < innerWidth) seen.push({ src, ok });
  };
  const urls = (v) => [...String(v ?? "").matchAll(/url\((["']?)(.*?)\1\)/g)].map((m) => m[2]);
  for (const el of document.querySelectorAll("*")) {
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden") continue;
    const r = el.getBoundingClientRect();
    if (el.tagName === "IMG") add(el.currentSrc || el.src, r, el.complete && el.naturalWidth > 0);
    if (el.tagName === "image") add(el.href?.baseVal, r);
    for (const pseudo of [null, "::before", "::after"]) {
      const s = pseudo ? getComputedStyle(el, pseudo) : cs;
      for (const prop of ["backgroundImage", "maskImage", "webkitMaskImage", "content"]) for (const u of urls(s[prop])) add(u, r);
    }
  }
  return seen;
}

function wordsWithin(range) {
  const out = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const box = document.createRange();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = n.parentElement;
    if (!n.textContent.trim() || !el || el.closest("script, style, noscript, .sr-only")) continue;
    if (getComputedStyle(el).visibility === "hidden") continue;
    box.selectNodeContents(n);
    const r = box.getBoundingClientRect();
    if (r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight + range && r.right > 0 && r.left < innerWidth) out.push(n.textContent.trim());
  }
  return out.join(" | ");
}

// ── A page, kept ─────────────────────────────────────────────────────────

/** The page as it stands: its scripts out, its canvases turned to pictures, its places written on it. */
function asDrawn() {
  const canvases = [...document.querySelectorAll("canvas")].map((c) => ({ url: c.width && c.height ? c.toDataURL("image/png") : "", w: c.clientWidth, h: c.clientHeight }));
  const places = [...document.querySelectorAll("*")].map((el) => (el.scrollTop > 0 && el !== document.documentElement && el !== document.body ? Math.round(el.scrollTop) : 0));
  const sources = [...document.images].map((i) => i.currentSrc || i.src);
  const root = document.documentElement.cloneNode(true);
  const all = [...root.querySelectorAll("*")];
  [...document.querySelectorAll("*")].slice(1).forEach((_, i) => places[i + 1] && all[i]?.setAttribute("data-film-top", places[i + 1]));
  [...root.querySelectorAll("img")].forEach((img, i) => {
    for (const a of ["srcset", "sizes", "loading", "decoding"]) img.removeAttribute(a);
    img.setAttribute("src", sources[i]);
  });
  root.querySelectorAll("picture > source").forEach((s) => s.remove());
  [...root.querySelectorAll("canvas")].forEach((c, i) => {
    const img = document.createElement("img");
    for (const a of c.attributes) img.setAttribute(a.name, a.value);
    img.setAttribute("alt", "");
    img.setAttribute("src", canvases[i].url);
    img.style.width = `${canvases[i].w}px`;
    img.style.height = `${canvases[i].h}px`;
    c.replaceWith(img);
  });
  root.querySelectorAll("script, noscript, link[rel=preload], link[rel=modulepreload], link[rel=prefetch], link[rel=manifest]").forEach((el) => el.remove());
  root.setAttribute("data-film-top", String(Math.round(scrollY)));
  const still = document.createElement("style");
  // Every movement of the page stands at its end: the film moves the parts itself, frame by frame.
  still.textContent = "*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;animation-iteration-count:1!important;animation-fill-mode:both!important;transition:none!important;will-change:auto!important;scroll-behavior:auto!important;caret-color:transparent!important;content-visibility:visible!important}";
  root.querySelector("head").append(still);
  return `<!doctype html>\n${root.outerHTML}`;
}

const book = {};
const problems = [];

export async function open(browser, seed = {}, more = {}) {
  const ctx = await browser.newContext({ ...more, viewport: PHONE, deviceScaleFactor: 3, colorScheme: "dark", isMobile: true, hasTouch: true, userAgent: NATIVE_UA, locale: "en-US", timezoneId: "America/New_York" });
  await ctx.addInitScript((v) => {
    for (const [k, x] of Object.entries(v)) if (localStorage.getItem(k) === null) localStorage.setItem(k, x);
  }, { "purify:onboarded": "99", "purify:whatsNewSeen": "99", "purify:secondchance.done": "1", ...seed }); // the one question of Today, closed
  await ctx.addInitScript((day) => {
    window.androidBridge = { postMessage() {} };
    window.Capacitor = { getPlatform: () => "android", isNativePlatform: () => true };
    const Real = Date;
    const base = new Real(day).getTime();
    const from = Real.now();
    window.Date = class extends Real {
      constructor(...a) {
        if (a.length) super(...a);
        else super(base + (Real.now() - from));
      }
      static now() {
        return base + (Real.now() - from);
      }
    };
  }, DAY);
  await serveLikeTheShell(ctx, OUT, {});
  const page = await ctx.newPage();
  await go(page, "/");
  await page.waitForTimeout(1500);
  const tap = async (target) => {
    const loc = typeof target === "string" ? page.locator(target).first() : target.first();
    const b = await loc.boundingBox();
    if (!b) throw new Error(`nothing to tap: ${target}`);
    await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
    await page.waitForTimeout(700);
  };
  /** A listed picture that stands where the film never looks (under a bar, or below the film's foot) is taken out of the kept page, so not a part of it is in the film. */
  const leaveOut = (...names) => page.evaluate((ns) => ns.forEach((n) => document.querySelectorAll(`img[src*="${n}"]`).forEach((i) => (i.style.visibility = "hidden"))), names);
  const keep = async (name, { range = 0 } = {}) => {
    // The app's opening cover lies over the page until its intro has played, however busy this machine is: never kept.
    await page.waitForFunction(() => {
      const cover = document.querySelector("[data-launch-frame]");
      return !cover || getComputedStyle(cover).visibility === "hidden";
    }, null, { timeout: 15000 });
    const pictures = await page.evaluate(picturesWithin, range);
    const words = await page.evaluate(wordsWithin, range);
    const names = [...new Set(pictures.map((p) => p.src.replace(ORIGIN, "")))];
    const held = heldAmong(names);
    if (held.length) problems.push(`${name}: shows ${held.join(", ")}`);
    for (const p of pictures) if (!p.ok) problems.push(`${name}: a picture did not load: ${p.src}`);
    for (const n of NEVER) if (n.test(words)) problems.push(`${name}: says ${n}`);
    const days = await page.evaluate(() => [...document.querySelectorAll('[data-cal-section="month"] a')].map((a) => a.getAttribute("href") ?? ""));
    for (const d of days) if (WAITING.test(d)) problems.push(`${name}: has a day whose fast waits for an answer: ${d}`);
    fs.writeFileSync(path.join(MADE, `${name}.html`), await page.evaluate(asDrawn));
    book[name] = { at: page.url().replace(ORIGIN, ""), range, pictures: names, heritage: held.length ? held : "none", words };
    console.log(`${name.padEnd(13)} ${held.length ? "HERITAGE" : "ok"}  ${names.filter((n) => !/icon|rope/.test(n) || /saints/.test(n)).join(" ").slice(0, 150)}`);
  };
  return { ctx, page, tap, leaveOut, keep, go: async (to) => (await go(page, to), page.waitForTimeout(1300)), wait: (ms) => page.waitForTimeout(ms) };
}

// ── The screens ──────────────────────────────────────────────────────────

const SETS = {
  /** Today before a Church is chosen; Settings' own list, before and after the tap; Today after it. */
  async church(browser) {
    const a = await open(browser);
    await a.wait(500);
    await a.keep("today");
    await a.go("/settings/calendar");
    await a.tap("[data-church-choose]");
    await a.wait(500);
    await a.page.locator(`[data-church-row="${CHURCH}"]`).evaluate((el) => el.scrollIntoView({ block: "center" }));
    await a.wait(400);
    await a.keep("list");
    await a.tap(`[data-church-row="${CHURCH}"]`);
    await a.wait(900);
    await a.keep("settings");
    await a.tap("[data-church-choose]");
    await a.wait(700);
    await a.keep("list-chosen");
    await a.page.locator('[role="dialog"] button[aria-label="Close"]').last().tap();
    await a.wait(700);
    await a.go("/");
    await a.page.evaluate(() => scrollTo(0, 0));
    await a.wait(500);
    await a.keep("today-church", { range: 200 });
    await a.ctx.close();
  },
  /**
   * The two other tabs the film stops at, each reached by a tap in the bar, as a reader comes to them. The Bible's lines for
   * a first visit have been seen (lib/bible/firstTime.ts), so the chapter stands as it does on every day after.
   */
  async tabs(browser) {
    const a = await open(browser, { "purify.bible.hintSeen": "1", "purify.bible.introsSeen": '["john"]' });
    for (const [name, tab] of [["discover", "Discover"], ["bible", "Bible"]]) {
      await a.page.locator("nav a", { hasText: tab }).last().tap();
      await a.wait(1800);
      await a.keep(name);
    }
    await a.ctx.close();
  },
  /** The Life of one of the thirty, at its head: the ring comes to rest on his picture there. */
  async life(browser) {
    const a = await open(browser);
    await a.go("/saints/apostle-luke");
    await a.wait(700);
    await a.keep("life");
    await a.ctx.close();
  },
  /**
   * The Calendar, as that Church keeps it, turned to February by the app's own arrow: January has days whose fast waits for
   * an answer (WAITING). One day after another by a tap (a swipe turns the month, not the day). It stands a little down the
   * page, so the month and what the day keeps are seen together. February 14 and 15, the forefeast and the feast of the
   * Meeting of the Lord, stand side by side.
   */
  async calendar(browser) {
    const a = await open(browser, KEPT);
    await a.go("/calendar");
    const stand = async () => {
      // A link that was tapped stands dim until the app has answered it.
      await a.page.waitForFunction(() => !document.querySelector("[data-going]"), null, { timeout: 6000 }).catch(() => {});
      await a.page.evaluate((y) => scrollTo(0, y), CAL_TOP);
      await a.wait(500);
    };
    await a.tap(a.page.locator('a[aria-label="February 2027"]'));
    await stand();
    await a.keep("cal-1");
    for (const d of [14, 15]) {
      await a.tap(a.page.locator('[data-cal-section="month"] a').filter({ has: a.page.locator(`span:text-is("${d}")`) }));
      await stand();
      await a.keep(`cal-${d}`);
    }
    await a.ctx.close();
  },
  /**
   * The Our Father of the morning prayers, in the English the app opens with and in modern English. Kept with the phone's
   * motion off: every line then stands at full strength wherever it is on the screen, so the prayer can stand high, under
   * the page's bar, and the camera can come near it.
   */
  prayer: (browser) =>
    Promise.all(
      [["prayer-old", "traditional"], ["prayer-new", "modern"]].map(async ([name, english]) => {
        const a = await open(browser, { ...KEPT, "purify:prayers.english": english }, { reducedMotion: "reduce" });
        await a.go("/prayers/morning");
        await a.page.evaluate(() => scrollBy(0, document.querySelector("#our-father [data-line]").getBoundingClientRect().top - 118));
        await a.wait(900);
        await a.keep(name);
        await a.ctx.close();
      }),
    ),
  /** The prayer rope as every reader has it, a knot at a time. */
  async rope(browser) {
    const a = await open(browser, KEPT);
    await a.go("/prayers/prayer-rope");
    await a.wait(600);
    for (const n of [0, 1]) {
      if (n) {
        await a.page.touchscreen.tap(120, 250);
        await a.wait(1100);
      }
      await a.keep(`rope-${n}`);
    }
    await a.ctx.close();
  },
  /**
   * The saints who are new in 2.1, in the app's own list of them, as a reader who comes from 2.0 finds it: thirty rows,
   * each with the app's thin outline and its word New. It stands with the Prophet Moses as its first whole row. The row
   * over his is under the page's bar.
   */
  async saints(browser) {
    const a = await open(browser, { ...KEPT, "purify:lastSeenVersion": "2.0" });
    await a.go("/saints");
    const kind = a.page.locator("main button").filter({ hasText: /^New/ }).first();
    await kind.scrollIntoViewIfNeeded();
    await a.tap(kind);
    await a.wait(700);
    await a.leaveOut("apostle-james-brother", "symeon-of-thessalonica");
    await a.page.evaluate(() => {
      const row = document.querySelector('main a[href*="/saints/prophet-moses"]').getBoundingClientRect();
      scrollBy(0, row.top - 62);
    });
    await a.wait(900);
    await a.keep("new", { range: 170 });
    await a.ctx.close();
  },
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  fs.mkdirSync(MADE, { recursive: true });
  const asked = process.argv.slice(2);
  const browser = await chromium.launch(BROWSER);
  await Promise.all(
    Object.entries(SETS)
      .filter(([n]) => !asked.length || asked.includes(n))
      .map(([n, make]) => make(browser).catch((e) => problems.push(`${n}: ${e.message.split("\n")[0]}`))),
  );
  await browser.close();
  // Sets run side by side, so each adds its own to what is there by then.
  const file = path.join(MADE, "screens.json");
  fs.writeFileSync(file, JSON.stringify({ ...(fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {}), ...book }, null, 1));
  if (problems.length) {
    console.log(`\n${problems.length} problem(s):\n  ${problems.join("\n  ")}`);
    process.exitCode = 1;
  } else console.log("\nno problems");
}
