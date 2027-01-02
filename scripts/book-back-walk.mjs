// Back inside a book puts the reader where their finger was, however quickly they go back and however busy the phone is
// (lib/nav/partStep.ts, lib/ui/returnPlace.ts). A book is one page, and its chapters places on it by their #.
//
//   npm run build:android          (writes out/)
//   node scripts/book-back-walk.mjs [an export's folder] [--lang ar]
//
// What was wrong, and why a walk of its own. The step was heard a task after the browser had set its number, so a canon
// tapped in a council's contents came back 300 to 1,100px from the finger. On an idle machine the two fall in one frame
// and nothing shows: the gate's tap walk met it on Android 130, and a second walk of the same build met nothing. So the
// page is kept busy here in the moment of the step, as a working phone is, and the fault cannot hide: on that build all
// five rows were off. lib/nav/__tests__/partStep.test.ts holds the order of it without a browser.
//
// What it holds, on a phone, each step by a real touch and Back a third of a second after:
//   - a chapter chosen in the contents, and Back, by the browser's own and by the page's button: the row is where it was;
//   - from a chapter's foot to the next, and Back: the foot is where it was, and the chapter is not at its top;
//   - and Back again from there: the row it was chosen by.
//
// Exit 1 when anything fails.

import fs from "node:fs";
import path from "node:path";

import { chromium } from "playwright";

import { NATIVE_UA, go, serveLikeTheShell } from "./lib/shell-server.mjs";

const args = process.argv.slice(2);
const lang = args.includes("--lang") ? args[args.indexOf("--lang") + 1] : "en";
const OUT = path.resolve(args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--lang") ?? "out");
if (!fs.existsSync(path.join(OUT, "index.html"))) throw new Error(`no native export in ${OUT}: run npm run build:android first`);

const PHONE = { width: 412, height: 915 };
/** Where it was: nearer than this. */
const STILL_PX = 1.5;
/** How long the page is kept from its work as it hears of a step, as a phone that is busy is. */
const BUSY_MS = 120;
const QUICK_MS = 320;
const ROWS = "a[data-chapter-row]";
const ON = "a[data-way-on]";
const BACK = "[data-plates] button, [data-plates] a";

const BOOKS = [
  { name: "a council's canons", address: "/councils/ancyra-314/the-twenty-five-canons/", rows: [0, 2, 4] },
  { name: "a Father's homilies", address: "/saints/john-chrysostom/homilies-on-matthew/", rows: [1, 3] },
];

let failed = 0;
let passed = 0;
const say = (ok, name, detail) => {
  if (ok) passed += 1;
  else failed += 1;
  console.log(`${ok ? "ok  " : "FAIL"}  ${name}  (${detail})`);
};

async function open(browser, address) {
  const ctx = await browser.newContext({ viewport: PHONE, deviceScaleFactor: 1, colorScheme: "dark", isMobile: true, hasTouch: true, userAgent: NATIVE_UA });
  await ctx.addInitScript(
    ({ lang, busy }) => {
      localStorage.setItem("purify:onboarded", "99");
      localStorage.setItem("purify:whatsNewSeen", "99");
      if (lang !== "en") for (const key of ["CapacitorStorage.purify_locale", "purify_locale", "purify:locale"]) localStorage.setItem(key, lang);
      addEventListener(
        "popstate",
        () => {
          const until = performance.now() + busy;
          while (performance.now() < until);
        },
        { capture: true },
      );
    },
    { lang, busy: BUSY_MS },
  );
  await serveLikeTheShell(ctx, OUT, {});
  await ctx.route("https://purifyapp.net/**", (route) => route.abort());
  const page = await ctx.newPage();
  await go(page, address);
  await page.waitForSelector(ROWS, { timeout: 20000 });
  await page.waitForTimeout(1200);
  return { ctx, page };
}

/** The `n`th thing of the page that `css` finds, brought to the middle of the screen: where it stands. */
const stand = (page, css, n = 0) =>
  page.evaluate(
    async ({ css, n }) => {
      const a = [...document.querySelectorAll(css)].filter((x) => x.checkVisibility())[n];
      if (!a) return null;
      a.scrollIntoView({ block: "center", behavior: "instant" });
      await new Promise((r) => setTimeout(r, 300));
      const q = a.getBoundingClientRect();
      return { href: a.getAttribute("href"), top: q.top, x: q.x + Math.min(q.width / 2, 120), y: q.y + Math.min(q.height / 2, 30) };
    },
    { css, n },
  );
const where = (page, css, href) => page.evaluate(({ css, href }) => [...document.querySelectorAll(`${css}[href="${href}"]`)].find((x) => x.checkVisibility())?.getBoundingClientRect().top ?? null, { css, href });
const tap = async (page, at) => {
  await page.touchscreen.tap(at.x, at.y);
  await page.waitForTimeout(QUICK_MS);
};
const held = (top, was) => top !== null && Math.abs(top - was) <= STILL_PX;
const told = (top, was) => (top === null ? "it is not on the page that came back" : `tapped at ${Math.round(was)}px, back at ${Math.round(top)}px`);

/** The ways back: the browser's own, and the page's button. */
const WAYS = {
  "the browser's own Back": (page) => page.evaluate(() => history.back()),
  "the page's own Back button": async (page) => {
    // While the leaf turns the browser's picture of it takes every tap: the button answers once it lies.
    await page.waitForFunction(() => !document.documentElement.hasAttribute("data-leaf"));
    const at = await page.evaluate((css) => {
      const b = [...document.querySelectorAll(css)].find((x) => x.checkVisibility());
      const q = b?.getBoundingClientRect();
      return q ? { x: q.x + q.width / 2, y: q.y + q.height / 2 } : null;
    }, BACK);
    if (!at) throw new Error("no Back button on the chapter");
    await page.touchscreen.tap(at.x, at.y);
  },
};

const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
try {
  for (const book of BOOKS) {
    for (const [way, back] of Object.entries(WAYS)) {
      const { ctx, page } = await open(browser, book.address);
      for (const n of book.rows) {
        const row = await stand(page, ROWS, n);
        const name = `${book.name}, ${row?.href ?? `row ${n}`}: ${way}`;
        if (!row) {
          say(false, name, "no such row in the contents");
          continue;
        }
        await tap(page, row);
        await back(page);
        await page.waitForTimeout(900);
        const top = await where(page, ROWS, row.href);
        say(held(top, row.top), name, told(top, row.top));
      }
      await ctx.close();
    }
    // From a chapter's foot to the next, and back through both.
    const { ctx, page } = await open(browser, book.address);
    const row = await stand(page, ROWS, book.rows[0]);
    await tap(page, row);
    await page.waitForTimeout(700);
    const on = await stand(page, ON);
    if (!on) say(false, `${book.name}, a chapter's foot`, "the chapter has no way on");
    else {
      await tap(page, on);
      await WAYS["the browser's own Back"](page);
      await page.waitForTimeout(900);
      const foot = await where(page, ON, on.href);
      say(held(foot, on.top), `${book.name}, back to the foot of the chapter before`, told(foot, on.top));
      await WAYS["the browser's own Back"](page);
      await page.waitForTimeout(900);
      const top = await where(page, ROWS, row.href);
      say(held(top, row.top), `${book.name}, and back again to the contents`, told(top, row.top));
    }
    await ctx.close();
  }
} finally {
  await browser.close();
}

console.log(`\n${passed} as they should be; ${failed} not`);
process.exit(failed ? 1 : 0);
