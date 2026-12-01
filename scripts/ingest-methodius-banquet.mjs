// Ingest St. Methodius of Olympus's exposition of Revelation xii in The
// Banquet of the Ten Virgins, Discourse VIII (Thekla), chapters v to xiii
// (ANF vol. 6, tr. W. R. Clark, 1886, public domain), into the Bible's
// commentary. Bishop and hieromartyr (d. c. 311), kept by the Orthodox Church
// on June 20. 2.0, his word of 2026-12-01: "fully max out the public
// commentaries in English that we can find for eastern orthodox canonical
// saints".
//
//   Source: https://www.ccel.org/ccel/schaff/anf06/cache/anf06.txt
//   Run from the project root: node scripts/ingest-methodius-banquet.mjs [--dry] [--list]
//
// The discourse is set in the mouth of the virgin Thekla, as the Banquet sets
// each in one of the ten; the words are Methodius's. Each chapter stands on
// the verse it expounds: the woman clothed with the sun, the Church (v, 1);
// her travail, the Church bringing forth (vi, 2); the dragon, his seven
// crowns and the stars cast down (x and xiii, 3); the man child, not Christ
// but the faithful (vii to ix, 5); the woman in the wilderness (xi and xii,
// 6). The chapters' titles are the editors', and are not taken; nor are the
// chapters before and after, which are not on the passage. Nothing is
// reworded.

import { getText } from "./lib/npnf-homilies.mjs";
import { clean, paragraphsOf, splitFootnotes, toApp, writeNotes } from "./lib/fathers-fragments.mjs";

const SRC_URL = "https://www.ccel.org/ccel/schaff/anf06/cache/anf06.txt";
const AUTHOR = "St. Methodius of Olympus";
const CITATION = "ANF06";
const WORK = "The Banquet of the Ten Virgins, Discourse VIII";
const DRY = process.argv.includes("--dry");
const LIST = process.argv.includes("--list");

/** Chapter of Discourse VIII, and the verse of Revelation xii it expounds. */
const CHAPTERS = { V: 1, VI: 2, VII: 5, VIII: 5, IX: 5, X: 3, XI: 6, XII: 6, XIII: 3 };

async function main() {
  const raw = await getText("anf06.txt", SRC_URL);
  const a = raw.indexOf("   Discourse VIII.--Thekla.");
  const b = raw.indexOf("   Discourse IX.--Tusiane.", a);
  if (a < 0 || b < 0) throw new Error("Could not find Discourse VIII.");
  const chapters = [];
  for (const p of paragraphsOf(splitFootnotes(raw.slice(a, b)).text)) {
    const head = /^Chapter ([IVXL]+)\.--/.exec(p);
    if (head) {
      chapters.push({ n: head[1], paras: [] });
      continue;
    }
    chapters[chapters.length - 1]?.paras.push(p);
  }
  const out = [];
  for (const c of chapters) {
    const verse = CHAPTERS[c.n];
    if (!verse) continue;
    const ref = toApp({ book: "revelation", chapter: 12, verse });
    const text = c.paras.map(clean).filter(Boolean).join("\n\n");
    if (ref && text) out.push({ ...ref, work: `${WORK}, ch. ${c.n}`, text });
  }
  if (out.length !== Object.keys(CHAPTERS).length) throw new Error(`Expected ${Object.keys(CHAPTERS).length} chapters, found ${out.length}.`);
  process.stdout.write(`Methodius on Revelation xii: ${out.length} notes (${out.map((n) => `${n.chapter}:${n.verse}`).join(", ")})\n`);
  if (LIST) for (const n of out) process.stdout.write(`  12:${n.verse} [${n.work}] (${n.text.length}) ${n.text.slice(0, 100)}\n`);
  if (DRY) return;
  const w = writeNotes(out, { author: AUTHOR, citation: CITATION, workRoot: WORK });
  process.stdout.write(`Wrote ${w.notes} notes, ${w.files} files changed.\n`);
}

await main();
