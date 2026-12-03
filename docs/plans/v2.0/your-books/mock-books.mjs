#!/usr/bin/env node
// Your books (2.0): one place to pick up any book of the Fathers where it was left. A reader's
// review, relayed by the owner on 2026-12-03: "whenever I click on a Church Father's book, the app
// assumes that I completed it fully. There must be a 'library' section where I can read from where
// I left off." The first half (a book opened is not a book finished) was fixed the same day
// (lib/reading/progress.ts, readToItsEnd); this is the second, at his word the same day ("Build the
// 'Your library' page": drawn first from the app's own parts for his yes, then built).
//
//   node docs/plans/v2.0/your-books/mock-books.mjs [<export>]
//
// writes img/books.jpg, img/books-room.jpg, img/books-you.jpg, img/books-empty.jpg,
// img/books-ar.jpg and img/books-computer.jpg; mock-books-page.mjs makes the page from them.
//
// Drawn from the app's own screens on the native export, never by hand. A reader reads four books
// with a finger, so the app keeps their places itself (components/saints/useWorkPlace.ts), and has
// read three others to the end (purify:read-to-end). Then:
//
//   books      the page: the frame is Your saved's (app/(app)/saved/page.tsx: the phone's bar,
//              the title, one line under it), each book the row of a saint's Writings
//              (components/covers/CoverListRow.tsx, its cover components/covers/WorkCover.tsx),
//              the heads the reading room's own (components/reading/CoverRow.tsx), and under each
//              book begun the line and the bar its card wears in Continue reading, as the app
//              drew them for this reader.
//   room       the reading room's Continue reading with a See all, the one the room's other rows
//              wear: the way in from Discover.
//   you        the You tab with a row for the page among the reader's own (components/you/
//              YouRows.tsx), Your journal's row with its own words changed: the way in from You.
//   empty      the page before any book is begun.
//   ar         the page in Arabic, for the mirror. The new lines stand in English here; their
//              Arabic comes with the build, with the other nineteen languages.
//   computer   the page on a computer, one column as Your saved is.
//
// Each still's proposed part (the page's heading and lists, the row with its See all, the You rows)
// is held to checkMock (the five palettes and the two earned, words on pictures read on their pixels)
// before it is kept, as the other drawings scope it to what they propose.

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../../..");
const OUT = path.resolve(process.argv[2] ?? path.join(ROOT, "out"));
const IMG = path.join(HERE, "img");
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");
const at = (p) => pathToFileURL(path.join(ROOT, p)).href;
const { NATIVE_UA, serveLikeTheShell, go } = await import(at("scripts/lib/shell-server.mjs"));
const { checkMock, printMockCheck } = await import(at("scripts/mock-check.mjs"));
const messages = (lang) => JSON.parse(fs.readFileSync(path.join(ROOT, `lib/i18n/messages/${lang}.json`), "utf8"));
const EN = messages("en");
const AR = messages("ar");

if (!fs.existsSync(path.join(OUT, "index.html"))) throw new Error(`no native export in ${OUT}`);
fs.mkdirSync(IMG, { recursive: true });

/** The words: the first four are new, and his to pass; the rest are the app's own, in all 21 languages. */
export const WORDS = {
  title: "Your books",
  lead: "The books of the Fathers you have begun, each where you left it, newest first. Kept on this device.",
  hint: "Pick up any book where you left it",
  empty: "A book you begin waits here, where you left it.",
};
const OWN = (m) => ({ reading: m["reading.continue"], finished: m["plans.finishedShort"], seeAll: m["common.seeAll"], room: m["nav.reading"] });

/** Where the page would live: under Reading, beside its rows (app/(app)/reading/books, with the build). */
const PAGE = "/reading/books";

/** The books begun, in the order the reader read them, so the last is the newest. */
const BEGUN = [
  { key: "ignatius-of-antioch/epistle-to-the-romans", open: 4, strokes: 2 },
  { key: "basil-the-great/on-the-holy-spirit", open: 9, strokes: 3 },
  { key: "augustine-of-hippo/confessions", open: 104, strokes: 3 },
  { key: "athanasius-the-great/on-the-incarnation", open: null, strokes: 6 },
];
/** The books read to the end, the newest last, as purify:read-to-end keeps them. */
const FINISHED = ["ignatius-of-antioch/epistle-to-polycarp", "basil-the-great/hexaemeron", "athanasius-the-great/life-of-antony"];

const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
let ok = true;

/** A phone (or, with `computer`, a computer's window) on the export, opened in `language`. */
async function device({ computer = false, language } = {}) {
  const ctx = await browser.newContext(
    computer
      ? { viewport: { width: 1032, height: 1376 }, deviceScaleFactor: 2, colorScheme: "dark", locale: "en-US", timezoneId: "Europe/Athens" }
      : { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: "dark", isMobile: true, hasTouch: true, userAgent: NATIVE_UA, locale: "en-US", timezoneId: "Europe/Athens" },
  );
  await ctx.addInitScript(
    ({ language, native }) => {
      localStorage.setItem("purify:onboarded", "99");
      localStorage.setItem("purify:whatsNewSeen", "99");
      if (language) {
        localStorage.setItem("CapacitorStorage.purify_locale", language);
        Object.defineProperty(navigator, "languages", { get: () => [language] });
        Object.defineProperty(navigator, "language", { get: () => language });
      }
      if (native) {
        window.androidBridge = { postMessage() {} };
        window.Capacitor = { getPlatform: () => "android", isNativePlatform: () => true };
      }
    },
    { language: language ?? null, native: !computer },
  );
  if (language) await ctx.addCookies([{ name: "purify_locale", value: language, url: "https://localhost" }]);
  await serveLikeTheShell(ctx, OUT, {});
  // The covers the apps ask of the website (lib/media/streamed.ts), answered with the website's own
  // files (public/covers/), so the books wear the covers a reader online sees, not the plate the app
  // shows with no connection. Registered after the shell's route, so it is asked first.
  await ctx.route(/^https:\/\/purifyapp\.net\/covers\//, (route) => {
    const file = path.join(ROOT, "public", decodeURIComponent(new URL(route.request().url()).pathname));
    if (!fs.existsSync(file)) return route.fulfill({ status: 404, contentType: "text/plain", body: "not found" });
    const type = { ".jpg": "image/jpeg", ".avif": "image/avif", ".webp": "image/webp", ".png": "image/png" }[path.extname(file)] ?? "application/octet-stream";
    return route.fulfill({ path: file, contentType: type, headers: { "Access-Control-Allow-Origin": "*" } });
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  return { ctx, page, errors };
}

/** A finger drawn up the screen by `by` pixels, which takes the page down: the reader's own scroll, which is what keeps a place. */
async function fingerOf(ctx, page) {
  const cdp = await ctx.newCDPSession(page);
  return async (by) => {
    const x = 195;
    const from = 640;
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y: from }] });
    for (let step = 1; step <= 12; step++) {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: from - (by * step) / 12 }] });
      await page.waitForTimeout(16);
    }
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await page.waitForTimeout(700);
  };
}

/** The reader reads: each book begun opened at its chapter and read a little with a finger; the three finished, kept as read to the end. */
async function read(ctx, page) {
  for (const b of BEGUN) {
    await go(page, `/saints/${b.key}${b.open ? `#s${b.open}` : ""}`, { timeout: 60000 });
    await page.waitForTimeout(3000);
    const finger = await fingerOf(ctx, page);
    for (let i = 0; i < b.strokes; i++) await finger(420);
    await page.waitForTimeout(1600);
  }
  await page.evaluate((works) => {
    localStorage.setItem("purify:read-to-end", JSON.stringify({ councils: [], works }));
  }, FINISHED);
  const kept = await page.evaluate(() => JSON.parse(localStorage.getItem("purify:reading-progress") || "{}"));
  for (const b of BEGUN) if (!kept[b.key]) throw new Error(`the app kept no place for ${b.key}: ${JSON.stringify(kept)}`);
  return kept;
}

/** Each book begun as the app drew it in Reading's Continue row: its address, the line under its cover and its bar. */
async function continueCards(page) {
  await go(page, "/reading/", { timeout: 60000 });
  await page.locator('[data-reading-row="continue"]').first().waitFor({ state: "visible", timeout: 30000 });
  await page.waitForTimeout(2000);
  return page.evaluate(() =>
    [...document.querySelectorAll('[data-reading-row="continue"] a')].map((a) => {
      const bar = a.querySelector("span.rounded-full > span.rounded-full");
      const lines = [...a.querySelectorAll(":scope > span.block")].map((s) => s.textContent.trim()).filter(Boolean);
      return { href: a.getAttribute("href") ?? "", bar: bar ? bar.style.width : null, line: lines[lines.length - 1] ?? "" };
    }),
  );
}

/** Each book's row as a saint's Writings draws it, and the saint's name as his page heads it. */
async function bookRows(page, keys) {
  const rows = {};
  for (const saint of [...new Set(keys.map((k) => k.split("/")[0]))]) {
    await go(page, `/saints/${saint}/`, { timeout: 60000 });
    await page.locator("h1").first().waitFor({ state: "visible", timeout: 30000 });
    await page.waitForTimeout(1500);
    const found = await page.evaluate(
      ({ saint, works }) => {
        const name = document.querySelector("h1")?.textContent?.trim() ?? "";
        const out = {};
        for (const w of works) {
          // A saint's Writings links each book with the export's trailing slash.
          const a = document.querySelector(`ul.divide-y li > a[href="/saints/${saint}/${w}/"], ul.divide-y li > a[href="/saints/${saint}/${w}"]`);
          if (a) out[`${saint}/${w}`] = { html: a.closest("li").outerHTML, name };
        }
        return out;
      },
      { saint, works: keys.filter((k) => k.startsWith(`${saint}/`)).map((k) => k.split("/")[1]) },
    );
    Object.assign(rows, found);
  }
  for (const k of keys) if (!rows[k]) throw new Error(`no row for ${k} on its saint's page`);
  return rows;
}

/**
 * The page, put into Your saved's frame: its title and line changed, its list given the two parts.
 * `begun` and `finished` are { html, name, href, line?, bar? } in the order shown.
 */
const drawPage = (page, { begun, finished, words, own, lang }) =>
  page.evaluate(
    ({ begun, finished, words, own, lang }) => {
      // A new line in English inside another language's page stands isolated, as <bdi>; with the
      // build it is that language's own line.
      const put = (el, text, isNew) => {
        if (lang === "en" || !isNew) {
          el.textContent = text;
          return;
        }
        const bdi = document.createElement("bdi");
        bdi.textContent = text;
        el.replaceChildren(bdi);
      };
      const h1 = document.querySelector("#saved-title");
      if (!h1) return "no frame";
      put(h1, words.title, true);
      const lead = h1.closest("header")?.querySelector("p");
      if (lead) put(lead, words.lead, true);
      // The phone's bar takes the title once the page's heading has gone up under it.
      for (const el of document.querySelectorAll("header *")) {
        if (el.children.length === 0 && el.textContent.trim() === h1.dataset.was) put(el, words.title, true);
      }
      const list = h1.closest("header").nextElementSibling;
      // What this drawing proposes: the heading, its line and the lists, for the mock check.
      h1.closest("header").parentElement.setAttribute("data-proposed", "books");
      const root = document.createElement("div");
      root.className = "mt-6";
      // The reading room's own row head (components/reading/CoverRow.tsx).
      const HEAD = "min-w-0 text-[19px] font-semibold leading-tight tracking-[-0.01em] text-paper md:text-title-sm";
      const part = (id, title, rows, first) => {
        const s = document.createElement("section");
        s.setAttribute("aria-labelledby", id);
        if (!first) s.className = "mt-9 md:mt-11";
        const h2 = document.createElement("h2");
        h2.id = id;
        h2.className = HEAD;
        h2.textContent = title;
        const ul = document.createElement("ul");
        ul.className = "mt-2 divide-y divide-paper/8";
        for (const r of rows) {
          const holder = document.createElement("ul");
          holder.innerHTML = r.html;
          const li = holder.firstElementChild;
          const a = li.querySelector("a");
          a.setAttribute("href", r.href);
          const body = a.querySelector(":scope > span.flex-col");
          // The book's own title stays; its subtitle and year give way to the lines below.
          const [, ...rest] = [...body.children];
          for (const el of rest) el.remove();
          // The saint's name where a saint's Writings has the book's subtitle and year.
          const meta = document.createElement("span");
          meta.className = "mt-1 font-sans text-caption text-paper/55";
          meta.textContent = r.name;
          body.append(meta);
          if (r.line) {
            // Where it picks up, as its card in Continue reading says it, in the place of the blurb.
            const line = document.createElement("span");
            line.className = "mt-1.5 line-clamp-2 font-sans text-detail leading-relaxed text-paper/65";
            line.textContent = r.line;
            body.append(line);
          }
          if (r.bar) {
            // How far in, the bar of its card in Continue reading (components/reading/CoverRow.tsx).
            const track = document.createElement("span");
            track.setAttribute("aria-hidden", "true");
            track.className = "mt-2 block h-[2px] overflow-hidden rounded-full bg-paper/15";
            const fill = document.createElement("span");
            fill.className = "block h-full rounded-full bg-paper/80";
            fill.style.width = r.bar;
            track.append(fill);
            body.append(track);
          }
          ul.append(li);
        }
        s.append(h2, ul);
        return s;
      };
      if (begun.length === 0 && finished.length === 0) {
        // Your saved's own empty line, and the way to Reading as the room's See all is drawn.
        const p = document.createElement("p");
        p.className = "mt-10 flex items-center gap-2.5 font-sans text-ui text-paper/70";
        put(p, words.empty, true);
        const go = document.querySelector("[data-mock-see-all]")?.cloneNode(true);
        root.append(p);
        if (go) {
          go.removeAttribute("data-mock-see-all");
          go.hidden = false;
          go.setAttribute("href", "/reading/");
          go.firstChild.textContent = own.room;
          const holder = document.createElement("p");
          holder.className = "mt-3";
          holder.append(go);
          root.append(holder);
        }
      } else {
        if (begun.length) root.append(part("books-reading", own.reading, begun, true));
        if (finished.length) root.append(part("books-finished", own.finished, finished, begun.length === 0));
      }
      list.replaceWith(root);
      return "ok";
    },
    { begun, finished, words, own, lang },
  );

/** Your saved, opened as the frame: its heading's own words kept to find the bar's. */
async function frame(page) {
  await go(page, "/saved/", { timeout: 60000 });
  await page.locator("#saved-title").first().waitFor({ state: "visible", timeout: 30000 });
  // SavedList draws once the page has woken: its empty line or its list.
  await page.waitForFunction(() => document.querySelector("#saved-title")?.closest("header")?.nextElementSibling?.className !== "mt-6 min-h-[50vh]", null, { timeout: 30000 });
  await page.waitForTimeout(800);
  await page.evaluate(() => {
    const h1 = document.querySelector("#saved-title");
    h1.dataset.was = h1.textContent.trim();
  });
}

/** The See all a reading room row wears, kept on the page for the empty state's way to Reading. */
async function keepSeeAll(page) {
  await page.evaluate(() => {
    const a = document.querySelector('[data-reading-row] a[href^="?"]');
    if (!a) return;
    const copy = a.cloneNode(true);
    copy.setAttribute("data-mock-see-all", "");
    copy.hidden = true;
    document.body.append(copy);
  });
  return page.evaluate(() => document.querySelector("[data-mock-see-all]")?.outerHTML ?? null);
}

async function still(page, name, label, { fullPage = false, selector = "body" } = {}) {
  await page.waitForTimeout(600);
  const result = await checkMock(page, selector, { pixels: true });
  const passed = printMockCheck(result, label);
  ok = passed && ok;
  // A whole-page photo draws a fixed bar where the first screen ends, which put the tab bar across the
  // middle of the page. On a phone it stands at the foot of the screen, so for the photo it stands at the
  // foot of the page, and goes back after.
  const moved = fullPage && (await barToFoot(page));
  await page.screenshot({ path: path.join(IMG, `${name}.jpg`), type: "jpeg", quality: 88, fullPage });
  if (moved) await page.evaluate(() => {
    const bar = document.querySelector("nav[data-tab-bar]");
    bar.setAttribute("style", bar.dataset.mockStyle);
    delete bar.dataset.mockStyle;
  });
  console.log(`  ${passed ? "kept" : "KEPT, BUT FAILED"} img/${name}.jpg`);
}

/** Sets the tab bar at the foot of the whole page, for a whole-page photo. */
function barToFoot(page) {
  return page.evaluate(() => {
    const bar = document.querySelector("nav[data-tab-bar]");
    if (!bar || getComputedStyle(bar).display === "none") return false;
    bar.dataset.mockStyle = bar.getAttribute("style") ?? "";
    const height = bar.getBoundingClientRect().height;
    const foot = document.documentElement.scrollHeight;
    bar.style.position = "absolute";
    bar.style.bottom = "auto";
    bar.style.top = "0px";
    // An absolute bar is placed from its nearest positioned parent: see where 0 lands, then move it down.
    const zero = bar.getBoundingClientRect().top + window.scrollY;
    bar.style.top = `${foot - height - zero}px`;
    return true;
  });
}

/** The rows of one reader, in one language, from the app's own screens. */
async function rowsOf(page, kept, lang) {
  const cards = await continueCards(page);
  const seeAll = await keepSeeAll(page);
  const history = await page.evaluate(() => JSON.parse(localStorage.getItem("purify:reading-history") || "[]"));
  const order = [];
  for (const e of history) {
    if (e.kind !== "work") continue;
    const key = e.href.replace(/^\/saints\//, "").replace(/\/$/, "");
    if (BEGUN.some((b) => b.key === key) && !order.includes(key)) order.push(key);
  }
  if (order.length !== BEGUN.length) throw new Error(`the history holds ${JSON.stringify(order)}`);
  const rows = await bookRows(page, [...order, ...FINISHED]);
  const begun = order.map((key) => {
    const card = cards.find((c) => c.href.startsWith(`/saints/${key}`));
    if (!card) throw new Error(`${key} is not in Continue reading (${lang})`);
    return { ...rows[key], href: card.href, line: card.line, bar: card.bar ?? `${Math.max(4, Math.round(((kept[key].i + 1) / kept[key].of) * 100))}%` };
  });
  const finished = [...FINISHED].reverse().map((key) => ({ ...rows[key], href: `/saints/${key}` }));
  return { begun, finished, seeAll };
}

// The reader, in English: the page, the two ways in.
{
  const { ctx, page, errors } = await device();
  await go(page, "/", { timeout: 60000 });
  await page.waitForTimeout(2500);
  const kept = await read(ctx, page);
  console.log("  the app kept:", JSON.stringify(Object.fromEntries(Object.entries(kept).map(([k, p]) => [k, { n: p.n, i: p.i, of: p.of, f: p.f }]))));
  const { begun, finished } = await rowsOf(page, kept, "en");

  // Reading: Continue reading, with the See all the room's other rows wear.
  await go(page, "/reading/", { timeout: 60000 });
  const row = page.locator('[data-reading-row="continue"]').first();
  await row.waitFor({ state: "visible", timeout: 30000 });
  await page.waitForTimeout(1500);
  const added = await page.evaluate((to) => {
    const a = document.querySelector('[data-reading-row] a[href^="?"]');
    const head = document.querySelector('[data-reading-row="continue"] > div');
    if (!a || !head) return "no See all to copy";
    const copy = a.cloneNode(true);
    copy.setAttribute("href", to);
    head.append(copy);
    return "ok";
  }, PAGE);
  if (added !== "ok") throw new Error(added);
  await row.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await page.waitForTimeout(800);
  await still(page, "books-room", "Reading: Continue reading, with See all", { selector: '[data-reading-row="continue"]' });

  // You: the page's row among the reader's own, Your journal's row with its words changed.
  await go(page, "/account/", { timeout: 60000 });
  await page.locator("[data-you-rows]").first().waitFor({ state: "visible", timeout: 30000 });
  await page.waitForTimeout(2000);
  const you = await page.evaluate(
    ({ to, words }) => {
      const journal = document.querySelector('[data-you-rows] a[href="/journal/"], [data-you-rows] a[href="/journal"]')?.closest("li");
      const later = document.querySelector('[data-you-rows] li:nth-child(2)');
      if (!journal || !later) return "no rows";
      const row = journal.cloneNode(true);
      row.querySelector("a").setAttribute("href", to);
      const [label, hint] = row.querySelectorAll("p");
      label.textContent = words.title;
      hint.textContent = words.hint;
      // The hairline between rows (components/you/YouRows.tsx) stands on every row after the first.
      const line = later.querySelector(":scope > span[aria-hidden]");
      if (line && !journal.querySelector(":scope > span[aria-hidden]")) journal.prepend(line.cloneNode(true));
      journal.before(row);
      return "ok";
    },
    { to: PAGE, words: WORDS },
  );
  if (you !== "ok") throw new Error(you);
  await page.evaluate(() => document.querySelector("[data-you-rows]").scrollIntoView({ block: "end" }));
  await page.waitForTimeout(800);
  await still(page, "books-you", "You: the row among the reader's own", { selector: "[data-you-rows]" });

  // The page.
  await frame(page);
  const drawn = await drawPage(page, { begun, finished, words: WORDS, own: OWN(EN), lang: "en" });
  if (drawn !== "ok") throw new Error(drawn);
  await still(page, "books", "Your books, a phone", { fullPage: true, selector: '[data-proposed="books"]' });
  if (errors.length) console.log(`  page errors (en): ${errors.slice(0, 3).join(" | ")}`);
  await ctx.close();
}

// Before any book is begun.
{
  const { page } = await device();
  await go(page, "/reading/", { timeout: 60000 });
  await page.locator("[data-reading-row]").first().waitFor({ state: "visible", timeout: 30000 });
  await page.waitForTimeout(1500);
  const seeAll = await keepSeeAll(page);
  await frame(page);
  await page.evaluate((html) => {
    const holder = document.createElement("div");
    holder.innerHTML = html;
    document.body.append(holder.firstElementChild);
  }, seeAll);
  const drawn = await drawPage(page, { begun: [], finished: [], words: WORDS, own: OWN(EN), lang: "en" });
  if (drawn !== "ok") throw new Error(drawn);
  await still(page, "books-empty", "Your books, before any book is begun", { selector: '[data-proposed="books"]' });
  await page.context().close();
}

// In Arabic, for the mirror: the same reader, the app's own words in Arabic, the new lines in English.
{
  const { ctx, page } = await device({ language: "ar" });
  await go(page, "/", { timeout: 60000 });
  await page.waitForTimeout(2500);
  const kept = await read(ctx, page);
  const { begun, finished } = await rowsOf(page, kept, "ar");
  await frame(page);
  const drawn = await drawPage(page, { begun, finished, words: WORDS, own: OWN(AR), lang: "ar" });
  if (drawn !== "ok") throw new Error(drawn);
  await still(page, "books-ar", "Your books, in Arabic", { fullPage: true, selector: '[data-proposed="books"]' });
  await ctx.close();
}

// On a computer: one column, as Your saved is.
{
  const { ctx, page } = await device({ computer: true });
  await go(page, "/", { timeout: 60000 });
  await page.waitForTimeout(2500);
  // A computer keeps a place with its wheel, not a finger: the places are the phone's, carried over.
  const phone = await device();
  await go(phone.page, "/", { timeout: 60000 });
  await phone.page.waitForTimeout(2500);
  await read(phone.ctx, phone.page);
  const store = await phone.page.evaluate(() => ({
    "purify:reading-progress": localStorage.getItem("purify:reading-progress"),
    "purify:reading-history": localStorage.getItem("purify:reading-history"),
    "purify:read-to-end": localStorage.getItem("purify:read-to-end"),
  }));
  await phone.ctx.close();
  await page.evaluate((store) => {
    for (const [k, v] of Object.entries(store)) if (v) localStorage.setItem(k, v);
  }, store);
  await page.reload({ waitUntil: "load", timeout: 120000 });
  await page.waitForTimeout(2500);
  const kept = JSON.parse(store["purify:reading-progress"]);
  const { begun, finished } = await rowsOf(page, kept, "en");
  await frame(page);
  const drawn = await drawPage(page, { begun, finished, words: WORDS, own: OWN(EN), lang: "en" });
  if (drawn !== "ok") throw new Error(drawn);
  await still(page, "books-computer", "Your books, a computer", { selector: '[data-proposed="books"]' });
  await ctx.close();
}

await browser.close();
console.log(ok ? "\nEvery still passed checkMock." : "\nA still failed checkMock: read the lines above.");
process.exitCode = ok ? 0 : 1;
