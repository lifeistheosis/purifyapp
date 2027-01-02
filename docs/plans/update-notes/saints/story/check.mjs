// Holds a saint's story to the books it quotes, before a person checks it and after each mend:
//   node docs/plans/update-notes/saints/story/check.mjs [<slug> ...]      (every story in this folder without one)
//
// 1. Each quotation on a card stands letter by letter in the book its "cite" names, and ends as the book does. A cut is
//    shown by three dots, so a full stop that is not the book's own is found.
// 2. Each quotation in the paper's table stands in the chapter it names ("Life 10: ...").
// 3. The form: one to ten cards, 45 words at most, a scene from the shelf and only once, the minutes by the app's own
//    measure, and the same words in the paper and in the file the app takes.
//
// It cannot see whether a fact is true, whose words they are, or whether a cut changes the sense: a person does that.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const HERE = import.meta.dirname;
const ROOT = join(HERE, "../../../../..");
const SHELF = join(HERE, "../../system/today/scenes");
const json = (path) => JSON.parse(readFileSync(path, "utf8"));
const plain = (s) => s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").trim();
const words = (s) => s.split(/\s+/).filter((w) => w && w !== "...").length;

const work = (c) => json(join(ROOT, `data/saints/${c.saint}/${c.work}.json`)).sections.find((s) => s.n === c.section).paragraphs;
const source = (c) =>
  c.kind === "scripture"
    ? json(join(ROOT, `data/bible/${c.book}/${c.chapter}.json`)).verses.filter((v) => v.n >= c.from && v.n <= (c.to ?? c.from)).map((v) => v.text).join(" ")
    : work(c)[c.paragraph];

/** What is wrong with a quotation against its book, or null. */
function wrong(quote, book) {
  const text = plain(book);
  const parts = plain(quote).split(/\s*\.\.\.\s*/);
  const cut = parts.at(-1) === "";
  let from = 0;
  for (const part of parts.filter(Boolean)) {
    const at = text.indexOf(part, from);
    if (at < 0) return `not so in the book: "${part}"`;
    from = at + part.length;
  }
  return cut || /[.?!]$/.test(parts.at(-1)) ? null : "its end is cut, and no dots say so";
}

const asked = process.argv.slice(2);
const slugs = asked.length ? asked : readdirSync(HERE).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5));
let faults = 0;

for (const slug of slugs) {
  const said = [];
  const fault = (where, what) => said.push(`  ${where}: ${what}`);
  const { cards, minutes } = json(join(HERE, `${slug}.json`));
  const paper = readFileSync(join(HERE, `${slug}.md`), "utf8");
  let quotes = 0;
  let rows = 0;

  if (cards.length < 1 || cards.length > 10) fault("the story", `${cards.length} cards`);
  const all = cards.reduce((n, c) => n + words(c.text), 0);
  // lib/bible/readability.ts: 180 words a minute, one minute at least.
  if (minutes !== Math.max(1, Math.round(all / 180))) fault("the story", `${all} words are not ${minutes} min`);
  if (/[–—]/.test(JSON.stringify(cards))) fault("the story", "a long dash");

  cards.forEach((card, i) => {
    const where = `card ${i + 1}`;
    const alone = /^“[^”]*”$/.test(card.text);
    if (words(card.text) > 45) fault(where, `${words(card.text)} words`);
    for (const [, quote] of card.text.matchAll(/“([^”]*)”/g)) {
      quotes += 1;
      const bad = card.cite ? wrong(quote, source(card.cite)) : 'a quotation with no "cite"';
      if (bad) fault(where, bad);
    }
    if (card.scene) {
      if (!existsSync(join(SHELF, `${card.scene}.v1.jpg`))) fault(where, `no scene "${card.scene}" on the shelf`);
      if (cards.findIndex((c) => c.scene === card.scene) !== i) fault(where, `the scene "${card.scene}" stands twice`);
      if (i === 0 || i === cards.length - 1 || alone) fault(where, "a scene where his icon, or one quotation, stands");
    }
  });

  // The paper's own words, card by card, against the file the app takes.
  const told = paper.slice(paper.indexOf("## The words"), paper.indexOf("\n## ", paper.indexOf("## The words") + 5));
  const blocks = told.split(/\n\n(?=> \*\*\d)/).slice(1).map((b) => plain(b.split("\n").filter((l) => l.startsWith(">")).map((l) => l.replace(/^>\s?/, "")).join(" ").replace(/\*/g, "")));
  cards.forEach((c, i) => {
    const want = plain([String(i + 1), c.title ? `· ${c.title}` : "", c.day ?? "", c.text, c.gloss ?? ""].filter(Boolean).join(" "));
    if (blocks[i] !== want) fault(`card ${i + 1}`, `the paper has other words: ${blocks[i] ?? "none"}`);
  });
  if (blocks.length !== cards.length) fault("the paper", `${blocks.length} cards`);

  // Each chapter's own words in the table.
  const book = cards.find((c) => c.cite?.kind === "work")?.cite;
  const chapters = book ? work(book).map(plain) : [];
  for (const line of paper.split("\n").filter((l) => /^\| \d+ \|/.test(l))) {
    for (const piece of line.split(/(?=\bLife \d+)|(?=\bOCA\b)/)) {
      const n = /^Life (\d+)/.exec(piece)?.[1];
      if (!n) continue;
      const chapter = chapters.find((p) => p.startsWith(`${n}. `));
      for (const [, quote] of piece.matchAll(/"([^"]+)"/g)) {
        rows += 1;
        if (!chapter?.includes(plain(quote))) fault(`the table, Life ${n}`, `not so in the book: "${quote}"`);
      }
    }
  }

  faults += said.length;
  console.log(`${slug}: ${cards.length} cards, ${all} words, ${minutes} min. ${quotes} quotations on the cards and ${rows} in the table: ${said.length ? `${said.length} faults` : "each letter by letter"}.`);
  for (const line of said) console.log(line);
}
process.exit(faults ? 1 : 0);
