// A Father's book, opened and read a little, is being read, not finished (a reader's review, relayed
// by the owner on 2026-12-03: "The app was great, but whenever I click on a Church Father's book, the
// app assumes that I completed it fully. There must be a 'library' section where I can read from
// where I left off."), on the native export, with a finger, as a new reader.
//
// On the Incarnation is one of the 51 works with one section, which the old rule called finished at
// their first scroll. The walk reads a little of it, then asks the places a reader goes back from:
// About this book (whose foot said "You have read this to the end") and Reading's Continue row. Then
// it reads to the end, where both should say finished. Last, a reading kept by the old rule (done,
// its place still kept) comes back to Continue, and one let go at its end stays finished.
//
//   npm run build:android, then:
//   node scripts/walk-read-to-end.mjs
import { openPhone } from "./mock-check.mjs";
import { go } from "./lib/shell-server.mjs";

const KEY = "athanasius-the-great/on-the-incarnation";
const WORK = `/saints/${KEY}/`;
const FINISHED = "You have read this to the end.";
let faults = 0;
const check = (ok, yes, no) => {
  console.log(`    ${ok ? "ok" : "NO"}   ${ok ? yes : no}`);
  if (!ok) faults += 1;
};

/** What this phone keeps of the book: its progress, whether its end was seen, and its place. */
const kept = (page) =>
  page.evaluate((key) => {
    const progress = JSON.parse(localStorage.getItem("purify:reading-progress") || "{}")[key] ?? null;
    const ended = (JSON.parse(localStorage.getItem("purify:read-to-end") || "{}").works ?? []).includes(key);
    const place = localStorage.getItem(`purify.reader.position.${key}`);
    return { progress, ended, place };
  }, KEY);

/** A finger drawn up the screen by `by` pixels, which takes the page down. */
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

/** About this book, opened as a reader opens it: More actions, then About this book. */
async function aboutSays(page) {
  await page.getByRole("button", { name: "More actions" }).first().tap();
  await page.waitForTimeout(900);
  await page.getByRole("button", { name: "About this book" }).first().tap();
  await page.waitForTimeout(1500);
  const words = await page.evaluate(() => document.querySelector("[data-about-sheet]")?.textContent ?? "");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(700);
  return words;
}

/** The titles in Reading's Continue row, or none. */
async function continueRow(page) {
  await go(page, "/reading/", { timeout: 60000 });
  await page.waitForTimeout(2500);
  return page.evaluate(() => {
    const row = document.querySelector('[data-reading-row="continue"]');
    return row ? [...row.querySelectorAll("a")].map((a) => a.getAttribute("href") ?? "") : [];
  });
}

// A new reader reads a little of On the Incarnation, then all of it.
{
  console.log("\n  On the Incarnation, read a little, then to its end (390 by 844, a finger, en)");
  const { browser, ctx, page } = await openPhone();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  try {
    await go(page, WORK, { timeout: 60000 });
    await page.waitForTimeout(2500);
    const finger = await fingerOf(ctx, page);
    for (let i = 0; i < 4; i++) await finger(420);
    await page.waitForTimeout(1500);
    const little = await kept(page);
    check(little.place !== null && little.progress !== null && !little.progress.done && !little.ended, `read a little: its place is kept, and it is not finished (${JSON.stringify(little.progress)})`, `read a little, the phone keeps ${JSON.stringify(little)}`);
    const about = await aboutSays(page);
    check(about.length > 0 && !about.includes(FINISHED), `About this book does not say "${FINISHED}"`, about ? `About this book says "${FINISHED}" after a few lines` : "About this book did not open");
    const row = await continueRow(page);
    check(row.some((h) => h.includes(KEY)), "it stands in Reading's Continue row, to go back to where it stopped", `Reading's Continue row holds ${JSON.stringify(row)}`);

    // To its end: its last words read past.
    await go(page, WORK, { timeout: 60000 });
    await page.waitForTimeout(2500);
    const finger2 = await fingerOf(ctx, page);
    for (let i = 0; i < 400; i++) {
      await finger2(700);
      const at = await page.evaluate(() => Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight - 2);
      if (at) break;
    }
    await finger2(300);
    await page.waitForTimeout(1500);
    const end = await kept(page);
    check(end.ended && end.progress?.done === true, "read to its end, it is finished", `at its end the phone keeps ${JSON.stringify(end)}`);
    const aboutEnd = await aboutSays(page);
    check(aboutEnd.includes(FINISHED), `About this book now says "${FINISHED}"`, "at its end About this book does not say it was read");
    const rowEnd = await continueRow(page);
    check(!rowEnd.some((h) => h.includes(KEY)), "and it has left the Continue row", `at its end the Continue row still holds it: ${JSON.stringify(rowEnd)}`);
    if (errors.length) check(false, "", `page errors: ${errors.slice(0, 3).join(" | ")}`);
  } catch (e) {
    check(false, "", `the walk stopped: ${e.message}`);
  } finally {
    await browser.close();
  }
}

// Readings kept by the old rule.
for (const [placeKept, label] of [
  [true, "done by the old rule, its place still kept: it comes back to Continue"],
  [false, "done and its place let go at the end: it stays finished"],
]) {
  console.log(`\n  A reading kept before 2.0, ${label}`);
  const at = Date.now() - 3600_000;
  const set = {
    "purify:reading-progress": JSON.stringify({ [KEY]: { n: 1, i: 0, of: 1, at, done: true } }),
    "purify:reading-history": JSON.stringify([{ kind: "work", href: WORK.replace(/\/$/, ""), label: "On the Incarnation", saintSlug: "athanasius-the-great", at }]),
    ...(placeKept ? { [`purify.reader.position.${KEY}`]: JSON.stringify({ sectionN: 1, paragraph: 12, savedAt: at }) } : {}),
  };
  const { browser, page } = await openPhone({ set });
  try {
    const row = await continueRow(page);
    const there = row.some((h) => h.includes(KEY));
    check(there === placeKept, placeKept ? "it stands in Reading's Continue row" : "it is not in the Continue row", `the Continue row holds ${JSON.stringify(row)}`);
  } catch (e) {
    check(false, "", `the walk stopped: ${e.message}`);
  } finally {
    await browser.close();
  }
}

console.log(`\na Father's book read to its end: ${faults ? `${faults} faults` : "every check passes"}`);
process.exit(faults ? 1 : 0);
