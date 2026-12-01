// Ingest St. Bede's Explanation of the Apocalypse, tr. Edward Marshall
// (Oxford and London: James Parker, 1878, public domain), into the Bible's
// commentary on Revelation, verse by verse. 2.0, his word of 2026-12-01:
// "fully max out the public commentaries in English that we can find for
// eastern orthodox canonical saints", and "Do all of it".
//
//   Source: scripts/sources/bede-apocalypse-1878.json, the text read here from
//   the only scan online (archive.org explanationapoc00bedegoog), three OCR
//   readings voted word by word and every doubt checked against the page
//   image; how, and every correction, in scripts/proofread/bede-apocalypse/.
//   Run from the project root: node scripts/ingest-bede-apocalypse.mjs [--dry]
//
// Each comment stands on the verse of its printed number; where the scan
// misread a number, on the verse whose words its lemma quotes. Bede's 12:18
// ("sea", the Latin Bible's last verse of chapter xii) stands on the app's
// 13:1, which begins with those words, before his comment on 13:1. Taken as
// the translator corrected himself in his "Additional Notes and Corrections"
// (p. 173 f.): 13:1 "in this age" for "in this world", 20:3 "with more
// pleasure" for "more grievously". Left out: the letter to Eusebius and the
// translator's preface, which are on no verse; his footnotes; the running
// heads. Not in the scan, so not here: printed pages 28-29, 56-57 and 124-125,
// and the foot of page 93 (Revelation 3:16 to 4:2, part of chapter viii,
// 13:18, 18:10 to 18:20); a paragraph cut by them is left out whole. Nothing
// is reworded.

import fs from "node:fs";
import path from "node:path";

import { toApp, writeNotes } from "./lib/fathers-fragments.mjs";

const ROOT = process.cwd();
const SOURCE = path.join(ROOT, "scripts", "sources", "bede-apocalypse-1878.json");
const AUTHOR = "St. Bede";
const CITATION = "Explanation of the Apocalypse (Oxford, Parker, 1878)";
const WORK = "Explanation of the Apocalypse";
const DRY = process.argv.includes("--dry");
/** Bede's numbering where the app's (the King James) differs. */
const MOVED = { "12:18": [13, 1] };

function main() {
  const comments = JSON.parse(fs.readFileSync(SOURCE, "utf8"));
  const byVerse = new Map();
  for (const c of comments) {
    const [chapter, verse] = MOVED[`${c.chapter}:${c.verse}`] ?? [c.chapter, c.verse];
    const ref = toApp({ book: "revelation", chapter, verse });
    if (!ref) throw new Error(`Revelation ${chapter}:${verse} is not in the app.`);
    const key = `${ref.chapter}:${ref.verse}`;
    const at = byVerse.get(key);
    if (at) at.text += `\n\n${c.text}`;
    else byVerse.set(key, { ...ref, work: `${WORK}, Book ${c.book}`, text: c.text });
  }
  const notes = [...byVerse.values()];
  if (notes.some((n) => /[—–]/.test(n.text))) throw new Error("A dash is left in the text.");
  const words = notes.reduce((s, n) => s + n.text.split(/\s+/).length, 0);
  process.stdout.write(`Bede on the Apocalypse: ${notes.length} notes, ${words} words, chapters 1 to 22\n`);
  if (DRY) return;
  const w = writeNotes(notes, { author: AUTHOR, citation: CITATION, workRoot: WORK });
  process.stdout.write(`Wrote ${w.notes} notes, ${w.files} files changed.\n`);
}

main();
