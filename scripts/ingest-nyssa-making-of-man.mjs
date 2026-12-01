// Ingest the chapters of St. Gregory of Nyssa's On the Making of Man that
// expound the creation of man in Genesis (NPNF II vol. 5, tr. H. A. Wilson,
// 1893, public domain) into the Bible's commentary. He wrote it to complete
// his brother St. Basil's Hexaemeron, whose homilies end at the sixth day.
// 2.0, his word of 2026-12-01: "fully max out the public commentaries in
// English that we can find for eastern orthodox canonical saints".
//
//   Source: https://www.ccel.org/ccel/schaff/npnf205/cache/npnf205.txt
//   Run from the project root: node scripts/ingest-nyssa-making-of-man.mjs [--dry] [--list]
//
// Taken, each on the verse it expounds: ii to v (why man was made last, his
// dignity, his ruling power, the likeness of the divine sovereignty) on
// Genesis i. 26; xvi (the image, and "male and female") on i. 27; xvii (the
// blessing of increase, and procreation) on i. 28; xx (the life in Paradise
// and the forbidden tree) on ii. 9. The other chapters (the body, the senses,
// the mind's seat, the resurrection) expound no one verse and are not taken;
// nor are the chapters' titles. Nothing is reworded.

import { getText } from "./lib/npnf-homilies.mjs";
import { clean, paragraphsOf, splitFootnotes, toApp, writeNotes } from "./lib/fathers-fragments.mjs";

const SRC_URL = "https://www.ccel.org/ccel/schaff/npnf205/cache/npnf205.txt";
const AUTHOR = "St. Gregory of Nyssa";
const CITATION = "NPNF2-05";
const WORK = "On the Making of Man";
const DRY = process.argv.includes("--dry");
const LIST = process.argv.includes("--list");

const CHAPTERS = { II: [1, 26], III: [1, 26], IV: [1, 26], V: [1, 26], XVI: [1, 27], XVII: [1, 28], XX: [2, 9] };

async function main() {
  const raw = await getText("npnf205.txt", SRC_URL);
  // The treatise itself, after the volume's introduction: from its dedication to the next work.
  const a = raw.indexOf("   Gregory, Bishop of Nyssa, to his brother Peter, the servant of God.");
  const b = raw.indexOf("On the Soul and the Resurrection.", a);
  if (a < 0 || b < 0) throw new Error("Could not find On the Making of Man.");
  const chapters = [];
  for (const p of paragraphsOf(splitFootnotes(raw.slice(a, b)).text)) {
    // A chapter opens with its numbered title ("XVI. A contemplation of ..."); its sections run "1. ...".
    const head = /^([IVXL]+)\.\s+[A-Z]/.exec(p);
    if (head && p.length < 400) {
      chapters.push({ n: head[1], paras: [] });
      continue;
    }
    chapters[chapters.length - 1]?.paras.push(p);
  }
  const out = [];
  for (const c of chapters) {
    const at = CHAPTERS[c.n];
    if (!at) continue;
    const ref = toApp({ book: "genesis", chapter: at[0], verse: at[1] });
    const text = c.paras.map((p) => clean(p.replace(/^\d+\.\s+/, ""))).filter(Boolean).join("\n\n");
    if (ref && text) out.push({ ...ref, work: `${WORK}, ch. ${c.n}`, text });
  }
  if (out.length !== Object.keys(CHAPTERS).length) throw new Error(`Expected ${Object.keys(CHAPTERS).length} chapters, found ${out.length}.`);
  process.stdout.write(`Gregory of Nyssa, On the Making of Man: ${out.length} notes (${out.map((n) => `${n.chapter}:${n.verse}`).join(", ")})\n`);
  if (LIST) for (const n of out) process.stdout.write(`  genesis ${n.chapter}:${n.verse} [${n.work}] (${n.text.length}) ${n.text.slice(0, 100)}\n`);
  if (DRY) return;
  const w = writeNotes(out, { author: AUTHOR, citation: CITATION, workRoot: WORK });
  process.stdout.write(`Wrote ${w.notes} notes, ${w.files} files changed.\n`);
}

await main();
