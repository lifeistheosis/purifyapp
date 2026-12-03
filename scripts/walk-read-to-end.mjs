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

/** A finger drawn up the screen by `by` pixels, which takes the page down (a negative `by` draws it down, and the page back up). */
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

/** About this book, opened as a reader opens it: the page drawn back a little, which brings back the
 *  top row that steps away while they read on (lib/ui/readingPlace.ts), then More actions, then About
 *  this book in its sheet (the cover, which carries the same name, lies under the sheet). */
async function aboutSays(page, finger) {
  await finger(-160);
  await page.getByRole("button", { name: "More actions" }).first().tap();
  await page.waitForTimeout(900);
  await page.getByRole("dialog").getByRole("button", { name: "About this book" }).tap();
  await page.waitForTimeout(1500);
  const words = await page.evaluate(() => document.querySelector("[data-about-sheet]")?.textContent ?? "");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(700);
  return words;
}

/** The addresses in Reading's Continue row, or none. */
async function continueRow(page) {
  return (await continueCards(page)).map((c) => c.href);
}

/** Reading's Continue row: each card's address, its bar's share and the line under it. */
async function continueCards(page) {
  await go(page, "/reading/", { timeout: 60000 });
  await page.waitForTimeout(2500);
  return page.evaluate(() => {
    const row = document.querySelector('[data-reading-row="continue"]');
    return row
      ? [...row.querySelectorAll("a")].map((a) => {
          const bar = a.querySelector("span.rounded-full > span.rounded-full");
          const lines = [...a.querySelectorAll(":scope > span.block")].map((s) => s.textContent.trim()).filter(Boolean);
          return { href: a.getAttribute("href") ?? "", bar: bar ? bar.style.width : null, line: lines[lines.length - 1] ?? "" };
        })
      : [];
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
    const about = await aboutSays(page, finger);
    check(about.length > 0 && !about.includes(FINISHED), `About this book does not say "${FINISHED}"`, about ? `About this book says "${FINISHED}" after a few lines` : "About this book did not open");
    const cards = await continueCards(page);
    const card = cards.find((c) => c.href.includes(KEY));
    check(Boolean(card), "it stands in Reading's Continue row, to go back to where it stopped", `Reading's Continue row holds ${JSON.stringify(cards)}`);
    // Its bar is how far it was read, not its one section reached (the old bar stood full), and the line
    // under its cover is the time left, not its title again.
    const share = card?.bar ? parseFloat(card.bar) : NaN;
    check(share > 0 && share < 50 && /min left/.test(card?.line ?? ""), `its bar shows how far it was read (${card?.bar}) and the line under it the time left ("${card?.line}")`, `its card in Continue draws ${JSON.stringify(card)}`);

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
    // The true end is the foot seen (components/reading/ReadToEndMark.tsx), and it is what the three
    // screens read first (lib/reading/progress.ts, readToItsEnd). The place is let go, and the progress
    // marked done, once the last words are read past: above the reading line, or (2.0) the page gone as
    // far as it goes with them on the screen, as a long last paragraph over a short foot leaves them on
    // a phone (lib/saints/paragraphInView.ts, pastTheEnd). Until then the place stayed kept at the end,
    // and the finished book opened there again.
    check(end.ended, "read to its end, it is finished (its foot seen, kept as read to the end)", `at its end the phone keeps ${JSON.stringify(end)}`);
    check(end.place === null && Boolean(end.progress?.done), "and its place is let go, so it opens at its start next time", `at its end its place is still kept (${JSON.stringify(end)}), so it opens there again`);
    const aboutEnd = await aboutSays(page, finger2);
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
