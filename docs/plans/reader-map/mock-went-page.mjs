#!/usr/bin/env node
// The page for mock-up 15, "I went": made from the design kit, with a reason for each choice
// (CLAUDE.md, "Every design is justified"). The stills are mock-went.mjs's.
//
//   node docs/plans/reader-map/mock-went-page.mjs   writes mock-went.html
//   node docs/brand/kit/check.mjs --page docs/plans/reader-map/mock-went.html

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../..");
const require = createRequire(path.join(ROOT, "package.json"));
const sharp = require("sharp");
const TEMPLATE = fs.readFileSync(path.join(ROOT, "docs/brand/kit/artifact-template.html"), "utf8");
const EN = JSON.parse(fs.readFileSync(path.join(ROOT, "lib/i18n/messages/en.json"), "utf8"));
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const STILLS = ["mock-went-before", "mock-went-ask", "mock-went", "mock-went-motion", "mock-went-notyet", "mock-went-line", "mock-went-ar"];
const size = {};
for (const n of STILLS) {
  const file = path.join(HERE, "img", `${n}.jpg`);
  if (!fs.existsSync(file)) throw new Error(`run mock-went.mjs first: img/${n}.jpg is missing`);
  const { width, height } = await sharp(file).metadata();
  size[n] = { width, height };
}

/** A still of the app at a phone's width: a whole screen, or the card and a little round it. */
const still = (name, alt, caption) => `<figure class="k-figure k-phone">
      <img src="img/${name}.jpg" width="${size[name].width}" height="${size[name].height}" alt="${esc(alt)}">
      <figcaption>${esc(caption)}</figcaption>
    </figure>`;
const table = (heads, rows) => `<div class="k-table-wrap">
      <table class="k-table">
        <thead><tr>${heads.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>
        <tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody>
      </table>
    </div>`;

const COMING_BACK = EN["start.liturgy.after.again.body"];

const body = `<main class="k-page">
  <header class="k-title k-rise">
    <span class="k-mark" role="img" aria-label="Purify"></span>
    <span class="k-eyebrow">For 2.0, mock-up 15</span>
    <h1>After the first Liturgy</h1>
    <p class="k-lede">What a reader sees on Today in the days after the Sunday they chose in Your first Liturgy. Today the card goes away on the Monday, and nothing asks how it went.</p>
    <p class="k-meta">Drawn from the app's own Today on the native export of this morning's week close; nothing on Today has changed since. The reader is on the Catholic road, chose a Greek Orthodox parish and last Sunday, and has four of the six things ready.</p>
  </header>

  <section class="k-section">
    <h2>1. Today, as it is</h2>
    ${still("mock-went-before", "Today on the Sunday they chose: the card says Your first Liturgy, Today, Greek Orthodox, 4 of 6 ready, It nearly always goes well, and Open your guide.", "On the Sunday they chose, the card as it is. From the Monday it is gone.")}
    <p>The guide's biggest step ends in silence: a reader who went is never told it counted, and a reader who could not go is never offered another Sunday.</p>
  </section>

  <section class="k-section">
    <h2>2. The days after: one question</h2>
    ${still("mock-went-ask", "The same card on the days after: Your first Liturgy, Did you go?, Sunday, November 29, Greek Orthodox, and two answers, I went and Not yet.", "The same card asks once: Did you go? The day and the parish under it, and two answers.")}
    <p>It stands from the Monday until it is answered or put away with the ×, and at most until the Saturday. Once answered, it never asks again.</p>
  </section>

  <section class="k-section">
    <h2>3. I went</h2>
    ${still("mock-went", "After I went: Your first Liturgy, You went., and the guide's own words for coming back.", "After I went: You went., then the guide's own words for coming back.")}
    <figure class="k-figure">
      <img src="img/mock-went-motion.jpg" width="${size["mock-went-motion"].width}" height="${size["mock-went-motion"].height}" alt="Three moments of one move: the light comes down into the card and brightens; You went. comes up, then the guide's words; all settles.">
      <figcaption>Three moments of one move, 1.4 seconds, the week's close's own finish: the light comes down into the card and settles; the line comes up, then the next.</figcaption>
    </figure>
    <p>It stands for the rest of that day, then the card is gone. A reader who asks for less motion sees the end alone.</p>
  </section>

  <section class="k-section">
    <h2>4. Not yet</h2>
    ${still("mock-went-notyet", "After Not yet: Your first Liturgy, When are you going?, and two answers, This Sunday and Not sure yet.", "After Not yet: the guide's own question, with This Sunday in one tap. Not sure yet closes it, as it does in the guide.")}
    <p>This Sunday turns the card back into the reminder it was, for that Sunday. Nothing is said about the Sunday missed.</p>
  </section>

  <section class="k-section">
    <h2>5. An Orthodox reader, and Arabic</h2>
    ${still("mock-went-line", "A practicing Orthodox reader's quiet line: Your first Liturgy, Did you go?, the day and the parish, and the two answers.", "A practicing Orthodox reader's quiet line: the same question and answers in the line's own type.")}
    ${still("mock-went-ar", "The card in Arabic, mirrored: the candle and its title on the right, the × on the left, the answers from the right.", "In Arabic, mirrored. The new lines stand in English here; their Arabic comes with the build.")}
  </section>

  <hr class="k-rule">

  <section class="k-section">
    <h2>The words</h2>
    ${table(["The line", "Where it comes from"], [
      ["Did you go?", "New, for your yes; then twenty languages"],
      ["I went · Not yet", "New, the plan's own two words"],
      ["You went.", "New, for your yes"],
      [COMING_BACK, "The guide's own Coming back card, in all 21 languages today"],
      ["When are you going? · This Sunday · Not sure yet", "The guide's own question and answers"],
      ["Your first Liturgy · Sunday, November 29 · Greek Orthodox", "The card's own, today"],
    ])}
  </section>

  <section class="k-section">
    <h2>Why it is drawn this way</h2>
    ${table(["The choice", "Why, and what it does for the reader"], [
      ["The same card, in its place", "Your word on Today: nothing stacked, each thing once. The reader has met this card all week; it ends what it began."],
      ["Asked once, from the Monday", "Never on the Sunday itself, when they may not have gone yet. It stands until answered or put away, six days at most, and never asks twice: no nagging."],
      ["The day and the parish under the question", "So the reader knows which Sunday is meant. The count of things ready goes: getting ready is past."],
      ["Two answers of one weight", "The same pill, side by side: neither is the right answer, so a reader who could not go is never made to feel behind."],
      ["I went: the week's close's finish", "Your rule: a finish is a moment of its own. The same soft light as the close, so Purify's finishes are one family. A pool of light, never rays; nothing pops or settles back."],
      ["The guide's Coming back words as the next step", "The plan says the finish names the next step. The guide already says what comes after a first Liturgy, in words the app ships in 21 languages: nothing new about the faith, so nothing new for a priest to read."],
      ["Not yet: This Sunday in one tap", "The plan's own: the next Sunday in one tap, or close. The guide's own question and answers, so no new words."],
      ["The quiet line for an Orthodox reader", "The card's two looks since 1.8: the same question and answers in the line. It is no longer one door, so its arrow goes."],
      ["Kept on the phone", "In the guide's own place on the phone: never sent, and not counted until the privacy page says so."],
      ["The look", "The app's own card, type, pill and icons. Held to the mock check on the five palettes, the two earned, and in Arabic."],
      ["The goal", "The first Liturgy is the biggest step Purify asks of a new reader. It is marked when it happens, and a reader who could not go is handed the next Sunday without a word of blame."],
    ])}
  </section>

  <section class="k-section">
    <h2>What a still cannot show</h2>
    ${table(["The part", "What it would be"], [
      ["The move from the question to the finish", "The question and its answers fade out as the light begins: one move, no cut."],
      ["This Sunday, tapped", "The card becomes the reminder for that Sunday, as the app already draws it."],
      ["The quiet line's finish", "The same two lines in the line's own type, with the same light under it."],
      ["The day after", "The Church's own day (section 5.4, in 2.0 at your yes of 2 December) begins the next day; it is drawn next, as mock-up 16. This finish needs nothing from it."],
    ])}
  </section>

  <section class="k-section">
    <h2>Yours to answer</h2>
    ${table(["The question", "The recommendation"], [
      ["This design: yes or no", "Yes"],
      ["The four new lines: Did you go?, I went, Not yet, You went.", "Yes"],
      ["The guide's Coming back words as the finish's next step", "Yes"],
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
  .replace(/<title>[^<]*<\/title>/, "<title>After the first Liturgy</title>")
  .replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="Mock-up 15 for Purify 2.0: after a reader\'s first Liturgy, one question and a finish, drawn from the app\'s own screens.">');
fs.writeFileSync(path.join(HERE, "mock-went.html"), `${head}\n${body}</body>\n</html>\n`);
console.log("mock-went.html written");
