// The Fathers' notes that stop in the middle of a sentence, ended in their own edition's words
// (2.0, build 102 note 3).
//
// The owner, 2026-12-04: "Clicking continue reading actually is very buggy in terms of it revealing
// the text and unrevealing the text." Opened all the way, St John Chrysostom's note on John 1:16
// stopped at "What is this? That". Each note was cut from the library's copy of its edition where
// the next verse's heading begins ("Ver. 17."), and the homilist's sentence runs on into that verse:
// "What is this? That "The law was given by Moses, but grace and truth came by Jesus Christ."" In 866
// of the 16,287 notes the words stopped without an end.
//
// For a note the library holds (its `at`), this reads what the edition prints after it, passes over
// the editor's labels (a verse's number, a section's, a chapter's), and keeps the words up to the end
// of the sentence as the note's `runsOn` (lib/bible/noteEnds.ts says how far: the verse quoted, the
// Morals' verse up to its section's number, or the first sentence's end). The note's own words stay
// as they were cut, so the apps still carry them once, as a place in the library
// (lib/bible/chapterExtras.ts); the card and the rail read the two together (noteWords).
//
// One more kind of end is cut, as scripts/fix-commentary-text.mjs cuts the others: a chapter's
// heading the import left at a note's end, which begins the part after it ("CHAPTER V. That the Son
// will not be excluded from being true God, even though He named God the Father", John 17:2).
//
// Nothing is written that the edition does not print. A note the rule cannot end is left as it is
// and listed: those the library does not hold (the Catena Aurea, St Victorinus), and those whose
// edition breaks off there (St Cyril on John's lost books, a gap marked in the manuscript).
// lib/bible/__tests__/noteEnds.test.ts names them and holds every other note to ending.
//
//   node --experimental-strip-types scripts/commentary-run-on.mjs           what it would do
//   node --experimental-strip-types scripts/commentary-run-on.mjs --apply   write it
//
// It can run twice: a note that ends already is passed over.

import fs from "node:fs";
import path from "node:path";

import { CLOSES, noteWords, pastLabels, runOnOf } from "../lib/bible/noteEnds.ts";

const ROOT = process.cwd();
const COMMENTARY = path.join(ROOT, "data/bible/commentary");
const apply = process.argv.includes("--apply");

const works = new Map();
function section(at) {
  if (!works.has(at.work)) {
    const file = path.join(ROOT, "data/saints", `${at.work}.json`);
    works.set(at.work, fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : null);
  }
  const sections = works.get(at.work)?.sections.filter((s) => s.n === at.section) ?? [];
  return sections.length === 1 ? sections[0] : null;
}

const HEADING = /\n\nCHAPTER [IVXLC]+\.\s[^\n]*$/;
const done = [];
const cut = [];
const left = new Map();
const leave = (why, where) => left.set(why, [...(left.get(why) ?? []), where]);

for (const book of fs.readdirSync(COMMENTARY).sort()) {
  const dir = path.join(COMMENTARY, book);
  if (!fs.statSync(dir).isDirectory()) continue;
  for (const name of fs.readdirSync(dir).sort((a, b) => parseInt(a) - parseInt(b))) {
    const file = path.join(dir, name);
    const doc = JSON.parse(fs.readFileSync(file, "utf8"));
    let changed = false;
    for (const [verse, notes] of Object.entries(doc)) {
      if (!Array.isArray(notes)) continue;
      for (const note of notes) {
        if (!note.text || CLOSES.test(noteWords(note).trimEnd())) continue;
        const where = `${book} ${name.replace(".json", "")}:${verse} ${note.author}`;
        if (HEADING.test(note.text)) {
          const kept = note.text.replace(HEADING, "");
          if ((note.passages ?? []).every((p) => kept.includes(p))) {
            cut.push(`${where}: ${note.text.match(HEADING)[0].trim()}`);
            note.text = kept;
            changed = true;
            if (CLOSES.test(kept)) continue;
          }
        }
        if (!note.at) {
          leave("its edition is not in the library", where);
          continue;
        }
        const sec = section(note.at);
        const body = sec?.paragraphs.join("\n\n") ?? "";
        // A note put right where the library was not (a scan slip, a quotation mark) is found by its last words.
        const at = body.indexOf(note.text);
        const flat = body.replace(/\s+/g, " ");
        const tail = note.text.replace(/\s+/g, " ").trim().slice(-70);
        const once = flat.indexOf(tail) >= 0 && flat.indexOf(tail) === flat.lastIndexOf(tail);
        if (at < 0 && !once) {
          leave("its last words are not found once in the library", where);
          continue;
        }
        const rest = at >= 0 ? body.slice(at + note.text.length) : flat.slice(flat.indexOf(tail) + tail.length);
        if (!rest.trim()) {
          leave("its edition breaks off there", where);
          continue;
        }
        const { labels, words } = pastLabels(rest);
        const runsOn = runOnOf(words, /\bVer/i.test(labels));
        if (!runsOn) {
          leave("no end soon enough after it", `${where}: ${words.slice(0, 80)}`);
          continue;
        }
        // Kept beside the words it ends.
        const entries = Object.entries(note);
        entries.splice(entries.findIndex(([k]) => k === "text") + 1, 0, ["runsOn", runsOn]);
        notes[notes.indexOf(note)] = Object.fromEntries(entries);
        changed = true;
        done.push(`${where}: …${note.text.slice(-40).replace(/\s+/g, " ")} ‖ ${runsOn.length > 140 ? `${runsOn.slice(0, 140)}…` : runsOn}`);
      }
    }
    if (changed && apply) fs.writeFileSync(file, `${JSON.stringify(doc, null, 2)}\n`);
  }
}

console.log(`${done.length} notes run on to their sentence's end; ${cut.length} chapter headings cut from a note's end.`);
for (const line of cut) console.log(`  cut  ${line}`);
for (const [why, list] of left) {
  console.log(`${list.length} left as they are: ${why}.`);
  for (const where of list) console.log(`  ${where}`);
}
if (process.argv.includes("--all")) for (const line of done) console.log(`  run on  ${line}`);
if (!apply) console.log("\nNothing written: --apply writes it.");
