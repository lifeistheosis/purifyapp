#!/usr/bin/env node
// The page for Your books: made from the design kit, with a reason for each choice (CLAUDE.md,
// "Every design is justified"). The stills are mock-books.mjs's.
//
//   node docs/plans/v2.0/your-books/mock-books-page.mjs   writes mock-books.html
//   node docs/brand/kit/check.mjs --page docs/plans/v2.0/your-books/mock-books.html

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../../..");
const require = createRequire(path.join(ROOT, "package.json"));
const sharp = require("sharp");
const TEMPLATE = fs.readFileSync(path.join(ROOT, "docs/brand/kit/artifact-template.html"), "utf8");
const EN = JSON.parse(fs.readFileSync(path.join(ROOT, "lib/i18n/messages/en.json"), "utf8"));
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// The four new lines are mock-books.mjs's own, so the page says what the stills show.
const WORDS = {
  title: "Your books",
  lead: "The books of the Fathers you have begun, each where you left it, newest first. Kept on this device.",
  hint: "Pick up any book where you left it",
  empty: "A book you begin waits here, where you left it.",
};

const STILLS = ["books", "books-room", "books-you", "books-empty", "books-ar", "books-computer"];
const size = {};
for (const n of STILLS) {
  const file = path.join(HERE, "img", `${n}.jpg`);
  if (!fs.existsSync(file)) throw new Error(`run mock-books.mjs first: img/${n}.jpg is missing`);
  const { width, height } = await sharp(file).metadata();
  size[n] = { width, height };
}

/** A still of the app: a phone's screen, or (wide) a computer's window. */
const still = (name, alt, caption, wide = false) => `<figure class="k-figure${wide ? "" : " k-phone"}">
      <img src="img/${name}.jpg" width="${size[name].width}" height="${size[name].height}" alt="${esc(alt)}">
      <figcaption>${esc(caption)}</figcaption>
    </figure>`;
const table = (heads, rows) => `<div class="k-table-wrap">
      <table class="k-table">
        <thead><tr>${heads.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>
        <tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody>
      </table>
    </div>`;

const CONTINUE = EN["reading.continue"];
const FINISHED = EN["plans.finishedShort"];
const SEE_ALL = EN["common.seeAll"];
const READING = EN["nav.reading"];
const PLUS_GENERAL = EN["plus.general.body"];
const PLUS_ACTIVE = EN["plus.active.body"];
const ALSO = EN["reading.row.alsoInLibrary"];
const LEFT_OFF = EN["prayers.today.whereYouLeftOff"];

const body = `<main class="k-page">
  <header class="k-title k-rise">
    <span class="k-mark" role="img" aria-label="Purify"></span>
    <span class="k-eyebrow">For 2.0, a reader's review</span>
    <h1>Your books</h1>
    <p class="k-lede">One place to pick up any book of the Fathers where you left it. A reader wrote: "whenever I click on a Church Father's book, the app assumes that I completed it fully. There must be a 'library' section where I can read from where I left off." The first half is fixed: opening a book no longer marks it finished. This is the second half.</p>
    <p class="k-meta">Drawn from the app's own screens on the native export, never by hand. A reader read four books with a finger, so the app kept their places itself, and read three others to the end.</p>
  </header>

  <section class="k-section">
    <h2>1. The page</h2>
    ${still("books", `Your books: the title, the line under it, then ${CONTINUE} with four books, each with its cover, title, the saint's name, where it picks up and a thin bar of how far in; then ${FINISHED} with three books.`, `Two lists: ${CONTINUE}, every book begun, the one read last on top, each with where it picks up and how far in; and ${FINISHED}, the books read to the end.`)}
    <p>A tap opens a book begun at the paragraph the app kept, the same place its card in Reading opens. A finished book opens at its start. On a phone today a finished book opens at its end again, a fault from 1.9 found with this review; the build fixes that first.</p>
  </section>

  <section class="k-section">
    <h2>2. The two ways in</h2>
    ${still("books-room", `Reading: the ${CONTINUE} row, with ${SEE_ALL} at the right of its title.`, `Reading: ${CONTINUE} gets the ${SEE_ALL} the room's other rows already wear. The row still shows ten books; ${SEE_ALL} opens every one.`)}
    ${still("books-you", `You: a row titled ${WORDS.title}, with ${WORDS.hint} under it, above Journal.`, `You: a row among the reader's own, above Journal, in the row's own look.`)}
  </section>

  <section class="k-section">
    <h2>3. Before any book is begun</h2>
    ${still("books-empty", `Your books with no books: the title, the line under it, ${WORDS.empty} and a way to ${READING}.`, `One line and a way to ${READING}, the way Your saved stands empty.`)}
  </section>

  <section class="k-section">
    <h2>4. Arabic, and a computer</h2>
    ${still("books-ar", "Your books in Arabic, mirrored: the covers on the right, the words reading from the right.", "In Arabic, mirrored. The new lines stand in English here; their Arabic comes with the build, with the other nineteen languages.")}
    ${still("books-computer", "Your books on a computer: one column, the same two lists, as Your saved is laid out.", "On a computer: one column, as Your saved is.", true)}
  </section>

  <hr class="k-rule">

  <section class="k-section">
    <h2>The words</h2>
    ${table(["The line", "Where it comes from"], [
      [WORDS.title, "New, for your yes (the name: see below)"],
      [WORDS.lead, "New, for your yes"],
      [WORDS.hint, "New, the You row's line"],
      [WORDS.empty, "New, the page before any book is begun"],
      [`${CONTINUE} · ${FINISHED} · ${SEE_ALL} · ${READING}`, "The app's own, in all 21 languages today"],
    ])}
  </section>

  <section class="k-section">
    <h2>Why it is drawn this way</h2>
    ${table(["The choice", "Why, and what it does for the reader"], [
      ["The name: Your books, not Your library", `Plus already promises "${PLUS_GENERAL}" and "${PLUS_ACTIVE}" This list stays on the phone (with Plus the place inside each book already goes to every device, but the list of books does not), so a free page called Your library would contradict Plus's own words. Library is also the app's word for everything in it ("${ALSO}"). Your books says what it holds.`],
      ["One place, each thing once", `Reading's ${CONTINUE} row stays as it is; the page is where its ${SEE_ALL} leads. A finished book leaves ${CONTINUE} and stands under ${FINISHED}, so no book shows twice. On You, the card "${LEFT_OFF}" keeps only the book read last, beside the last chapter, prayer and plan; the new row is a door with no book on it, so nothing stands twice there either.`],
      ["Every book begun, not only the last ten", "The row in Reading shows the ten read last. The page shows every book whose place the phone keeps (the 60 read last), so a book put down weeks ago is still one tap away."],
      ["The app's own rows", "Each book is the row a saint's Writings already draws (its cover and title), with the saint's name under it and, for a book begun, the line and thin bar its card wears in Reading. No new parts, no pills, no boxes."],
      ["Opens where it was left", "The place is the paragraph the app already keeps as you read. Nothing new is stored."],
      ["Kept on this device, said plainly", "The line under the title says so, so no one expects the list on another phone. The page sends nothing."],
      ["Two ways in", `Reading, where a reader already looks for ${CONTINUE}; and You, with their journal and their own things. Like Your journal, the page has two homes, so the bar lights the tab the reader came from (here You).`],
      ["Phone first", "Drawn at phone width first. On a computer it is one column, as Your saved is."],
      ["Motion", "It opens as every page switch does, in the house's motion. Reduced motion stays still."],
      ["The look", "The app's own type, rows, covers and bar, held to the mock check on the five palettes, the two earned, and in Arabic."],
      ["The goal", "A reader can put down a long book and come back to it weeks later, from one place, where they left it."],
    ])}
  </section>

  <section class="k-section">
    <h2>What a still cannot show</h2>
    ${table(["The part", "What it would be"], [
      ["A book tapped", "It opens at its kept paragraph, as from its card in Reading."],
      ["A book finished", `The next time the page opens it stands under ${FINISHED}, and leaves ${CONTINUE}. A tap opens it at its start.`],
      ["A book begun on another phone", "Not on this list, which stays on the phone that read it. With Plus the place inside the book is carried between devices (lib/sync/kept.ts), so the book opened here picks up where it was left."],
    ])}
  </section>

  <section class="k-section">
    <h2>Yours to answer</h2>
    ${table(["The question", "The recommendation"], [
      ["This design: yes or no", "Yes"],
      ["The name: Your books, or Your library", "Your books"],
      ["The four new lines", "Yes"],
    ])}
  </section>

  <footer class="k-foot">
    <p>Edgar, the Purify Team</p>
    <p class="k-meta">Each still passed the app's own mock check before it was kept.</p>
  </footer>
</main>
`;

const open = TEMPLATE.indexOf("<body>");
if (open < 0) throw new Error("the kit's template has no <body>");
const head = TEMPLATE.slice(0, open + "<body>".length)
  .replace(/<title>[^<]*<\/title>/, "<title>Your books</title>")
  .replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="Your books for Purify 2.0: one place to pick up any book of the Fathers where you left it, drawn from the app\'s own screens.">');
fs.writeFileSync(path.join(HERE, "mock-books.html"), `${head}\n${body}</body>\n</html>\n`);
console.log("mock-books.html written");
