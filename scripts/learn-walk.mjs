// Learn by heart: the reader chooses what they learn, and changes it whenever
// they like (1.9, build 93 note 11; the owner's word of 2026-11-11: "Allow
// you to switch the learn the verse whenever you want. Also allow a learn the
// quote ... or maybe they want to pick a custom quote, allow them to do that,
// or a custom verse"). Drawn anew for 2.1 (his note 32: "the verse remember
// design system could look way better and so does the widget"): one sheet,
// what to learn and the learning of it, each a tap from the other.
//
// The rules are held by lib/remember/__tests__ (items, sources, faces,
// learnSheet) and lib/sync/__tests__/learnedWordsTravel.test.ts; how it moves
// is measured by docs/plans/update-notes/system/checks/turns.mjs. This reads
// what is drawn, on the export, at phone size, with a finger's taps, as a new
// reader:
//
//   - a reader who has kept nothing is shown the way in, on You: a row among
//     their own, Learn by heart, with no empty card over it (2.1, round 12,
//     19); choosing from it goes on into the practice
//   - one field takes a verse, a quote or the reader's own words, and under it
//     stands only what fits what was typed
//   - their own words are learned marked "Added by you", with no name on
//     them and no share picture
//   - a quote is taken from the app's cited sayings, under whose words they
//     are, with the line that opens its place
//   - a pasted line that "Who said it" finds is learned in the book's words;
//     one it cannot find may be learned anyway, marked "Added by you" and
//     never under a saint's name; with no connection the sheet says so
//   - a verse is taken by its reference, shown from the Bible before it is
//     taken; a reference that names no verse is said to
//   - the first time the words are read whole and then hidden; "Show the
//     words" tapped twice never gives an answer
//   - Change is on You's card, on Today's card and in the practice, and Back
//     undoes one step: a practice opened from the list goes back to it
//   - a set is taken up at its first line, and its page's own door opens the
//     sheet with that set first
//   - Today's card asks the one chosen, and answering it says when it is back
//   - what was added can be taken off, and put back; the choice can be given up
//   - without Plus the choosing is open and Show the words carries the lock
//
// The website's two answers (a verse's words, Who said it) are stood in for
// here, so the walk needs no network and says the same thing every run.
//
//   npm run build:android, then: node scripts/learn-walk.mjs [--stills dir]

import fs from "node:fs";
import path from "node:path";

import { go } from "./lib/shell-server.mjs";
import { checkMock, openPhone, printMockCheck } from "./mock-check.mjs";
import { reportMotion } from "./lib/motion.mjs";

// Walked with the app's motion on, as a reader's phone has it, pinned and asserted on every
// screen (cause 9 of the gate; scripts/lib/motion.mjs). --reduced walks the still path.
const MOTION = process.argv.includes("--reduced") ? "reduce" : "on";

const argv = process.argv.slice(2);
const stillsAt = argv.indexOf("--stills");
const STILLS = stillsAt >= 0 ? path.resolve(argv[stillsAt + 1]) : null;
if (STILLS) fs.mkdirSync(STILLS, { recursive: true });

const results = [];
const say = (ok, what) => {
  results.push(Boolean(ok));
  console.log(`${ok ? "pass" : "FAIL"} ${what}`);
};

const JOHN = "For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.";
const PSALM = "The Lord is my shepherd; I shall not want.";
const PLACE = { kind: "father", href: "/saints/john-chrysostom/paschal-homily#p-1-4", author: "St. John Chrysostom", work: "The Paschal Homily", place: "" };
const BOOK_WORDS = "Let no one fear death, for the Saviour’s death hath set us free.";
const PASTED = "Let no one fear death, for the Savior's death has set us free";
const OWN = "Lord Jesus Christ, Son of God, have mercy on me, a sinner.";
/** The sets by topic are on since his yes of 2026-11-30 (lib/remember/sets.ts, SETS_LIVE); an export built with this has none. */
const SETS = process.env.NEXT_PUBLIC_LEARN_SETS !== "0";

let browser;
/** What the website answers this reader; a test changes it between taps. */
const web = { find: "found", online: true };

async function phone(set = {}, { android = false } = {}) {
  const opened = await openPhone({ motion: MOTION, scale: STILLS ? 2 : 1, set: { "purify:fasting-rule": "hidden", ...set }, browser });
  browser = opened.browser;
  if (android) {
    // The Android app, where Plus is locked and sold.
    await opened.ctx.addInitScript(() => {
      window.androidBridge = {};
      window.Capacitor = { ...(window.Capacitor ?? {}), getPlatform: () => "android", isNativePlatform: () => true };
    });
  }
  await opened.ctx.route("**/api/bible/verse**", (route) => {
    const u = new URL(route.request().url());
    const book = u.searchParams.get("book");
    const n = Number(u.searchParams.get("verse") ?? u.searchParams.get("from") ?? 0);
    const text = book === "john" ? JOHN : book === "psalms" ? PSALM : null;
    return route.fulfill({ status: text ? 200 : 404, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify({ verses: text ? [{ n, text }] : [] }) });
  });
  await opened.ctx.route("**/api/quotes/find**", (route) => {
    if (!web.online) return route.abort("internetdisconnected");
    const found = web.find === "found" ? [{ match: "exact", share: 1, cite: PLACE, excerpt: `… he said: ${BOOK_WORDS} He hath destroyed it …`, words: BOOK_WORDS }] : [];
    return route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify({ found }) });
  });
  return opened;
}

const launched = (page) =>
  page
    .waitForFunction(() => {
      const f = document.querySelector("[data-launch-frame]");
      return !f || getComputedStyle(f).display === "none" || Number(getComputedStyle(f).opacity) === 0;
    }, null, { timeout: 30000 })
    .catch(() => {});

const CARD = "[data-you-verse]";
const DIALOG = '[role="dialog"]';
/** The way in with nothing kept or chosen: a row among the reader's own (2.1, round 12, 19). */
const WAY_IN = (page) => page.locator("[data-you-rows] button", { hasText: "Learn by heart" });
const chooser = (page) => page.locator(`${DIALOG}[aria-label="What will you learn?"]`);
const practice = (page) => page.locator(`${DIALOG}[aria-label="Learn by heart"]`);
const settle = (page, ms = 700) => page.waitForTimeout(ms);
const store = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("purify:remember") ?? "{}"));
const arrives = (at, timeout = 15000) => at.waitFor({ timeout }).then(() => true, () => false);

/** How every word and its plate stood while a tap did its work, frame by frame: how much of the word's ink and of the plate's ground was there. */
async function watchWords(page, act) {
  await page.evaluate(() => {
    const share = (color) => (color === "transparent" ? 0 : Number(color.match(/[,/]\s*([\d.]+)\)$/)?.[1] ?? 1));
    const alpha = (color) => (/^rgba|\//.test(color) || color === "transparent" ? share(color) : 1);
    window.__words = [];
    const look = () => {
      window.__words.push([...document.querySelectorAll("[data-practice] .learn-word")].map((w) => [alpha(getComputedStyle(w).color), alpha(getComputedStyle(w).backgroundColor)]));
      if (window.__words.length < 150) requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  });
  await act();
  await settle(page, 1300);
  return page.evaluate(() => window.__words);
}
/** A word comes once or goes once: what is there of it only grows, or only lessens. */
const goesOneWay = (frames, part) => {
  const words = frames.at(-1)?.length ?? 0;
  const seenOf = (n) => frames.map((f) => f[n]?.[part]).filter((v) => v !== undefined);
  return (
    words > 0 &&
    Array.from({ length: words }, (_, n) => seenOf(n)).every((seen) => {
      const slack = 0.02 * Math.max(...seen);
      return seen.every((v, i) => !i || v >= seen[i - 1] - slack) || seen.every((v, i) => !i || v <= seen[i - 1] + slack);
    })
  );
};
const leaves = (at, timeout = 10000) => at.waitFor({ state: "hidden", timeout }).then(() => true, () => false);
const oneLine = (words) => words.replace(/\s+/g, " ").trim();
const wordsOf = async (at) => oneLine(await at.innerText());
const stands = (sheet) => sheet.locator("[data-practice]").getAttribute("data-practice");
/** Where its words begin, to a tenth: they stand still from the first reading to the answer. */
const wordsAt = (sheet) => sheet.locator(".learn-words").evaluate((el) => Math.round(el.getBoundingClientRect().top * 10) / 10);
const toMiddle = (at) => at.evaluate((el) => el.scrollIntoView({ block: "center", inline: "center" }));

async function still(page, name, selector) {
  if (!STILLS) return;
  await settle(page, 500);
  await page.screenshot({ path: path.join(STILLS, `${name}.png`) });
  say(printMockCheck(await checkMock(page, selector), `${name}.png`), `the house's rules on ${name}.png`);
}

/** Open what to learn from You's card, or from its row while there is no card. */
async function openChooser(page) {
  await page.locator(`${CARD} [data-learn-change]`).or(WAY_IN(page)).first().tap();
  const sheet = chooser(page);
  await sheet.waitFor({ timeout: 15000 });
  await settle(page);
  return sheet;
}

/** A line put into the field, as a paste brings it. */
async function write(page, sheet, words) {
  await sheet.locator("[data-learn-field]").fill(words);
  await settle(page, 500);
}

/** The parts of the sheet, by their headings. */
const partsOf = async (sheet) => (await sheet.locator("[data-learn-choose] h2:visible").allInnerTexts()).map(oneLine);

/** Back, twice: out of the practice onto what to learn, and out of the sheet. Said the first time it is used. */
let told = false;
async function back(page) {
  await page.keyboard.press("Escape");
  const listed = await arrives(chooser(page));
  await settle(page);
  if (!told) {
    say(listed, "Back in the practice goes back to what to learn: one step");
    say((await chooser(page).locator('[data-learn-row][aria-pressed="true"]:visible').count()) === 1, "where the one just taken up is marked");
  }
  await page.keyboard.press("Escape");
  const gone = await leaves(page.locator(DIALOG));
  if (!told) say(gone, "and once more closes the sheet");
  told = true;
  await settle(page, 300);
}

// ── 1. A new reader, nothing kept: the way in, and their own words ─────────
{
  const { ctx, page } = await phone();
  await go(page, "/account");
  await launched(page);
  const card = page.locator(CARD);
  const row = WAY_IN(page);
  say(await arrives(row, 30000), "You: a reader who kept nothing is shown the way in, Learn by heart, a row among their own");
  say(/The verses you are learning/.test(await row.innerText()), "with what it holds under its name");
  say((await card.count()) === 0, "and no card stands empty over it");
  await toMiddle(row);
  await still(page, "01-you-way-in", "[data-you-rows]");

  let sheet = await openChooser(page);
  const parts = await partsOf(sheet);
  say(parts.join("|") === (SETS ? "Line by line|From the Fathers" : "From the Fathers"), `with nothing kept the sheet shows what can be learned (${parts.join(", ")})`);
  say((await sheet.locator("textarea, input").count()) === 1, "and one field, for a verse, a quote or words of one's own");
  say((await sheet.locator("[data-learn-take], [data-learn-find]").count()) === 0, "with nothing under it before a word is typed");
  await still(page, "02-choose-empty", DIALOG);

  await write(page, sheet, "Lord, have mercy");
  say((await sheet.locator("[data-learn-find]").count()) === 0, "a few words are not looked up: too few to find a line by");
  await write(page, sheet, OWN);
  const take = sheet.locator('[data-learn-take="own"]');
  say(/Your own words/.test(await wordsOf(take)), "words of one's own are offered as that, by name");
  say(await arrives(sheet.locator("[data-learn-find]"), 5000), "and the same words may be looked for: Who said it?");
  await still(page, "03-choose-own", DIALOG);
  await take.tap();
  const practise = practice(page);
  say(await arrives(practise), "taking them up opens the practice in the same sheet, named Learn by heart");
  await settle(page);
  say((await page.locator(DIALOG).count()) === 1, "one sheet, never two");
  say((await wordsOf(practise.locator("[data-practise-name]"))) === "Added by you", "they are marked Added by you, which claims no author");
  say(!/St\.|Abba|Chrysostom/.test(await practise.innerText()), "and no saint's name stands on them");
  say((await practise.locator("[data-cite]").count()) === 0, "nor any source line");
  say((await practise.locator("[data-learn-face]:visible").count()) === 0, "nor anybody's picture");
  say((await stands(practise)) === "read" && (await practise.innerText()).includes("have mercy on me"), "the first time they are read whole");
  await still(page, "04-practise-own-read", DIALOG);
  const began = await wordsAt(practise);
  const hid = await watchWords(page, () => practise.getByRole("button", { name: "Hide", exact: true }).tap());
  say((await stands(practise)) === "asked" && (await practise.getByRole("button", { name: "missing word" }).count()) > 0, "then hidden, each missing word under a plate");
  await still(page, "05-practise-own-hidden", DIALOG);
  const show = practise.getByRole("button", { name: "Show the words", exact: true });
  const at = await show.boundingBox();
  const turned = await watchWords(page, async () => {
    await show.tap();
    // The same finger, twice, where two answers now stand.
    await page.touchscreen.tap(at.x + at.width * 0.75, at.y + at.height / 2);
  });
  say((await stands(practise)) === "shown", "Show the words shows them, and tapped twice gives no answer");
  const showing = await wordsAt(practise);
  const known = await watchWords(page, () => practise.getByRole("button", { name: "I know it" }).tap());
  say(/It comes back tomorrow\./.test(await practise.innerText()), "I know it: it comes back tomorrow");
  for (const [frames, what] of [[hid, "hidden"], [turned, "shown"], [known, "known"]]) say(goesOneWay(frames, 0) && goesOneWay(frames, 1), `${what}, each word and its plate comes once or goes once, and none blinks`);
  const answered = await wordsAt(practise);
  say(Math.abs(showing - began) < 1 && Math.abs(answered - began) < 1, `and the words stood still from the first reading to the answer (${began}, ${showing}, ${answered})`);
  await still(page, "06-practise-own-known", DIALOG);
  await practise.getByRole("button", { name: "Done", exact: true }).tap();
  await leaves(practise);

  say((await card.getAttribute("data-you-verse")) === "own", "You's card now holds the reader's own words");
  say((await row.count()) === 0, "and the row has gone, its work done");
  const words = await wordsOf(card);
  say(/You are learning/.test(words) && words.includes(OWN) && /Added by you/.test(words), "under You are learning, with the words and Added by you");
  say((await card.locator("[data-you-share]").count()) === 0, "with no Share: own words are not sent out as a picture in Purify's look");
  say((await card.locator("a").count()) === 0, "and they link nowhere");
  await toMiddle(card);
  await still(page, "07-you-own", CARD);
  const kept = await store(page);
  const ownKey = kept.chosen?.key ?? "";
  say(/^own:/.test(ownKey) && Object.keys(kept.items[ownKey] ?? {}).sort().join() === "addedAt,key,kind,text", "kept with no field a name could stand in");

  // ── 2. A quote from the app's cited sayings ────────────────────────────
  sheet = await openChooser(page);
  say((await partsOf(sheet))[0] === "You are learning", "Change opens the sheet with what is being learned first");
  say((await sheet.locator('[data-learn-row="own"][aria-pressed="true"]').count()) === 1, "and the one chosen marked");
  const rows = sheet.locator('[data-learn-list="quote"] [data-learn-row]');
  await page.waitForFunction(() => document.querySelectorAll('[data-learn-list="quote"] [data-learn-row]').length >= 20, null, { timeout: 8000 }).catch(() => {});
  const count = await rows.count();
  say(count >= 20, `From the Fathers: the app's cited sayings are offered (${count})`);
  const bare = await rows.evaluateAll((all) => all.filter((line) => !line.querySelector("[data-learn-face] img, [data-learn-face] svg")).length);
  say(bare === 0, "each beside the face of who said it, or the cross");
  await toMiddle(rows.first());
  const firstRow = await wordsOf(rows.first());
  await still(page, "08-choose-quote", DIALOG);
  await rows.first().tap();
  await practise.waitFor({ timeout: 15000 });
  await settle(page);
  const by = await wordsOf(practise.locator("[data-practise-name]"));
  say(by.length > 3 && firstRow.startsWith(by), `the quote is under whose words they are ("${by}")`);
  const cite = practise.locator('a[data-cite="father"]').first();
  const citeHref = (await cite.getAttribute("href").catch(() => null)) ?? "";
  say(/^\/saints\/|^\/councils\//.test(citeHref), `with the line that opens its place (${citeHref})`);
  await still(page, "09-practise-quote", DIALOG);
  await back(page);
  say((await card.getAttribute("data-you-verse")) === "quote", "You's card now holds the quote");
  say((await card.locator("[data-you-share]").count()) === 1, "a quote keeps Share");
  say(((await card.locator("a").first().getAttribute("href")) ?? "") === citeHref, "and the card opens its place in the book");
  await toMiddle(card);
  await still(page, "10-you-quote", CARD);

  // ── 3. A pasted line: found, not found, no connection ──────────────────
  sheet = await openChooser(page);
  await write(page, sheet, PASTED);
  await sheet.locator("[data-learn-find]").tap();
  const found = sheet.locator('[data-learn-found="exact"]');
  say(await arrives(found), "a pasted line that is found is shown, word for word");
  say((await wordsOf(found.locator("blockquote"))) === BOOK_WORDS, "in the book's own words, not the paste");
  await settle(page);
  await still(page, "11-choose-quote-found", DIALOG);
  const over = await found.evaluate((card) => {
    const [line, button] = [card.querySelector("[data-cite]"), card.querySelector("[data-learn-take]")].map((el) => el.getBoundingClientRect());
    return line.bottom > button.top && line.right > button.left;
  });
  say(!over, "the line that opens its place clear of the button under it");
  await found.locator('[data-learn-take="quote"]').tap();
  await practise.waitFor({ timeout: 15000 });
  await settle(page);
  say((await wordsOf(practise.locator("[data-practise-name]"))) === "St. John Chrysostom", "and learned under the author on the book's cover");
  const afterFound = await store(page);
  say(afterFound.items[afterFound.chosen.key]?.text === BOOK_WORDS, "what is kept is the book's words");
  await back(page);

  web.find = "none";
  sheet = await openChooser(page);
  await write(page, sheet, "Acquire a peaceful spirit, and around you thousands will be saved.");
  await sheet.locator("[data-learn-find]").tap();
  const none = sheet.locator('[data-learn-found="none"]');
  say(await arrives(none), "a line that is not found is said not to be");
  await settle(page);
  await still(page, "12-choose-quote-not-found", DIALOG);
  await none.locator("[data-learn-as-own]").tap();
  await practise.waitFor({ timeout: 15000 });
  await settle(page);
  say((await wordsOf(practise.locator("[data-practise-name]"))) === "Added by you", "and may be learned anyway, marked Added by you");
  say(!/Seraphim|St\./.test(await practise.innerText()), "never under a saint's name");
  await back(page);

  web.online = false;
  sheet = await openChooser(page);
  await write(page, sheet, PASTED);
  await sheet.locator("[data-learn-find]").tap();
  say(await arrives(sheet.locator('[data-learn-said="learn.offline"]')), "with no connection, the sheet says finding a quote needs one");
  await settle(page);
  await still(page, "13-choose-offline", DIALOG);
  web.online = true;
  web.find = "found";

  // ── 4. A verse by its reference ────────────────────────────────────────
  await sheet.locator("[data-learn-clear]").tap();
  await settle(page, 500);
  say((await sheet.locator("[data-learn-field]").inputValue()) === "" && (await sheet.locator("[data-learn-said]").count()) === 0, "Clear empties the field, and what stood under it goes");
  await write(page, sheet, "Zzz 3:16");
  say(await arrives(sheet.locator("[data-learn-none]"), 8000), "a reference that names no verse is said to");
  await write(page, sheet, "John 3");
  say(await arrives(sheet.locator("[data-learn-hint]"), 8000), "a chapter alone is told how a verse is written");
  await write(page, sheet, "John 3:16");
  const offered = sheet.locator("[data-learn-offered]");
  say(await arrives(offered), "a reference shows its verse before it is taken");
  await page.waitForFunction(() => /For God so loved/.test(document.querySelector("[data-learn-offered]")?.textContent ?? ""), null, { timeout: 15000 }).catch(() => {});
  say((await offered.innerText()).includes("For God so loved the world"), "from the Bible the app carries");
  await still(page, "14-choose-verse", DIALOG);
  await offered.locator('[data-learn-take="verse"]').tap();
  say(await arrives(practise), "taking it opens the practice");
  await settle(page);
  say((await wordsOf(practise.locator("[data-practise-name]"))) === "John 3:16", "under its reference");
  say((await practise.locator("[data-learn-face] img:visible").count()) > 0, "and the picture of who wrote it");
  await still(page, "15-practise-verse", DIALOG);
  // Change, inside the practice.
  await practise.locator("[data-learn-change]").tap();
  say(await arrives(sheet), "Change inside the practice goes back to what to learn");
  await settle(page);
  say((await sheet.locator('[data-learn-row="verse"][aria-pressed="true"]').count()) === 1, "with the verse marked as the one chosen");
  say((await sheet.locator("[data-learn-field]").inputValue()) === "" && (await sheet.locator("[data-learn-offered]").count()) === 0, "the field empty again, so the verse stands in it once");
  say((await sheet.locator("[data-learn-row]").first().getAttribute("data-learn-row")) === "verse", "and first of the cards, as the newest");
  await still(page, "16-choose-chosen", DIALOG);

  // ── 5. A set, a line at a time ─────────────────────────────────────────
  if (SETS) {
    const creed = sheet.locator('[data-learn-set="creed"]');
    const pictured = await sheet.locator("[data-learn-set]").evaluateAll((all) => all.filter((set) => set.querySelector("img")).length);
    say(pictured === 4, "the four sets stand in it, each as a picture");
    await toMiddle(creed);
    await still(page, "17-choose-sets", DIALOG);
    await creed.tap();
    await practise.waitFor({ timeout: 15000 });
    await settle(page);
    say(/1 of 12/.test(await wordsOf(practise)), "a set is taken up at its first line, and says its place in it");
    await practise.locator("[data-learn-change]").tap();
    await arrives(sheet);
    await settle(page);
    say(/1 of 12 begun/.test(await wordsOf(creed.locator("[data-learn-set-count]"))), "the list counts the lines begun");
    say((await creed.getAttribute("aria-pressed")) === "true", "and the set is marked as what is learned");
    say((await sheet.locator(".learn-card-of").count()) === 5, "its line stands under its set, and not among the cards too");
  }

  // ── 6. Taking one off, and putting it back ─────────────────────────────
  const ownCards = sheet.locator('li:has([data-learn-row="own"])');
  const before = await ownCards.count();
  const first = ownCards.first();
  const its = await wordsOf(first);
  await toMiddle(first);
  await settle(page, 400);
  await first.locator("[data-learn-remove]").tap();
  await settle(page);
  say((await ownCards.count()) === before - 1, `own words can be taken off the list (${before} to ${before - 1})`);
  const undo = page.locator("[data-undo-bar] button", { hasText: "Undo" });
  say(await arrives(undo, 4000), "and Undo stands there");
  await still(page, "18-choose-taken-off", DIALOG);
  await undo.tap();
  await settle(page);
  say((await ownCards.count()) === before, "which puts them back");
  const shown = await ownCards.evaluateAll((all, was) => {
    const card = all.find((li) => li.innerText.replace(/\s+/g, " ").trim() === was);
    const r = card?.getBoundingClientRect();
    return Boolean(r && Math.min(r.right, innerWidth) - Math.max(r.left, 0) > r.width * 0.75);
  }, its);
  say(shown, "where they can be seen");
  await page.keyboard.press("Escape");
  await leaves(page.locator(DIALOG));
  await ctx.close();
}

// ── 7. Today asks the one chosen, and Change is there too ───────────────────
{
  const added = Date.now() - 86_400_000;
  const quote = { kind: "quote", key: "q:walkwalkwalk01", text: BOOK_WORDS, by: "St. John Chrysostom", cite: { href: PLACE.href, author: PLACE.author, work: PLACE.work, place: "" }, addedAt: added };
  const { ctx, page } = await phone({
    "purify:bookmarks": JSON.stringify([
      { id: "b1", addedAt: added - 5000, label: "John 3:16", kind: "bible-verse", book: "john", bookName: "John", chapter: 3, verse: 16 },
      { id: "b2", addedAt: added - 4000, label: "Psalms 22:1", kind: "bible-verse", book: "psalms", bookName: "Psalms", chapter: 22, verse: 1 },
    ]),
    "purify:remember": JSON.stringify({ entries: {}, texts: { "john/3/16": JOHN, "psalms/22/1": PSALM }, items: { [quote.key]: quote }, chosen: { key: quote.key, at: added } }),
  });
  await go(page, "/");
  await launched(page);
  const today = page.locator("[data-learn-card]");
  say(await arrives(today, 30000), "Today: a card asks what is being learned");
  await toMiddle(today);
  await settle(page);
  const words = await wordsOf(today);
  say(words.includes("St. John Chrysostom"), "the quote the reader chose, before the saved verses");
  say(/^Learn by heart/.test(words), "under Learn by heart");
  await still(page, "19-today-quote", "[data-learn-card]");
  await today.locator("[data-learn-change]").tap();
  const sheet = chooser(page);
  say(await arrives(sheet), "Change on Today's card opens what to learn");
  await settle(page);
  say((await sheet.locator('[data-learn-row="verse"]').count()) === 2, "with the verses the reader kept");
  say((await sheet.locator('[data-learn-row="quote"][aria-pressed="true"]').count()) === 1, "and the quote, marked as the one chosen");
  const daily = sheet.locator("[data-learn-daily]");
  say((await daily.count()) === 1 && (await daily.getAttribute("aria-pressed")) === "false", "and the row that gives the choice up");
  await still(page, "20-choose-kept", DIALOG);
  await daily.tap();
  await settle(page, 400);
  say((await daily.getAttribute("aria-pressed")) === "true" && !(await store(page)).chosen?.key, "giving the choice up leaves none chosen, and the row says so");
  await page.keyboard.press("Escape");
  await leaves(page.locator(DIALOG));
  await settle(page);
  say((await wordsOf(today)).includes("John 3:16"), "and Today's card goes back to the longest-kept verse");
  await today.getByRole("button", { name: "Show the words", exact: true }).tap();
  await settle(page);
  await today.getByRole("button", { name: "I know it" }).tap();
  await settle(page, 1200);
  say(/It comes back tomorrow\./.test(await wordsOf(today)), "answered, the card says when it comes back");
  await still(page, "21-today-answered", "[data-learn-card]");

  // You shows the day's kept verse again, with Change.
  await go(page, "/account");
  await settle(page, 1500);
  const you = page.locator(CARD);
  await arrives(you, 20000);
  say(/A verse you kept/.test(await you.innerText()), "You: with none chosen, the day picks a kept verse, as before");
  say((await you.locator("[data-learn-change]").count()) === 1, "and Change is under it");
  await ctx.close();
}

// ── 8. A set's own door, at the foot of its page ────────────────────────────
if (SETS) {
  const { ctx, page } = await phone();
  await go(page, "/theology/creed");
  await launched(page);
  const door = page.locator('[data-learn-set-door="creed"]');
  say(await arrives(door, 30000), "the Creed's page ends with the way to learn it");
  await toMiddle(door);
  await settle(page);
  await door.tap();
  const sheet = chooser(page);
  say(await arrives(sheet), "which opens what to learn");
  await settle(page);
  say((await sheet.locator("[data-learn-set]").first().getAttribute("data-learn-set")) === "creed", "with the Creed first of the sets");
  await still(page, "22-choose-from-the-creed", DIALOG);
  await page.keyboard.press("Escape");
  say(await leaves(page.locator(DIALOG)), "and closing it gives the page back");
  await ctx.close();
}

// ── 9. Without Plus: choosing is open, Show the words carries the lock ──────
{
  const { ctx, page } = await phone({}, { android: true });
  await go(page, "/account");
  await launched(page);
  await arrives(WAY_IN(page), 30000);
  const sheet = await openChooser(page);
  await write(page, sheet, OWN);
  await sheet.locator('[data-learn-take="own"]').tap();
  const practise = practice(page);
  say(await arrives(practise), "without Plus: choosing is open, and the practice opens");
  await settle(page);
  await practise.getByRole("button", { name: "Hide", exact: true }).tap();
  await settle(page);
  say((await stands(practise)) === "asked", "and the words are read and hidden");
  const show = practise.getByRole("button", { name: /Show the words/ });
  const locked = (await show.locator("svg").count()) > 0;
  if (locked) {
    await still(page, "23-practise-locked", DIALOG);
    await show.tap();
    await settle(page, 1500);
    const upgrade = page.locator(DIALOG).filter({ hasText: /Purify Plus/ }).last();
    say(await upgrade.isVisible(), "Show the words carries the lock and opens the Plus sheet");
  } else {
    say(false, "this export was not built with Plus's locks on (NEXT_PUBLIC_PLUS_ENFORCED_ANDROID=1 and a selling key): the lock was not walked");
  }
  await ctx.close();
}

await browser?.close();
const failed = results.filter((r) => !r).length;
console.log(failed ? `\n${failed} of ${results.length} FAILED` : `\nall ${results.length} passed`);
process.exit(reportMotion(MOTION) || failed ? 1 : 0);
