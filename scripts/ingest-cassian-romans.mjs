// Ingest St. John Cassian's Conference XXIII (the third of Abbot Theonas, On
// Sinlessness; NPNF II vol. 11, tr. E. C. S. Gibson, 1894, public domain), an
// exposition of Romans vii. 14-25, into the Bible's commentary. 2.0, his word
// of 2026-12-01: "fully max out the public commentaries in English that we
// can find for eastern orthodox canonical saints".
//
//   Source: https://www.ccel.org/ccel/schaff/npnf211/cache/npnf211.txt
//   Run from the project root: node scripts/ingest-cassian-romans.mjs [--dry]
//
// Each chapter stands on the verse it expounds, as its title names it: "For I
// do not the good which I would" (vii. 19: chapters i to x, xiv and xv); "I
// delight in the law of God after the inner man" (22: xi); "the law is
// spiritual" (14: xii); "in my flesh dwelleth no good thing" (18: xiii); the
// body of sin and of this death (24: xvi to xx). The last chapter, on not
// keeping away from Communion, is not on the passage and is not taken; nor
// are the chapters' titles. Nothing is reworded.

import { getText } from "./lib/npnf-homilies.mjs";
import { clean, paragraphsOf, splitFootnotes, writeNotes } from "./lib/fathers-fragments.mjs";

const SRC_URL = "https://www.ccel.org/ccel/schaff/npnf211/cache/npnf211.txt";
const DRY = process.argv.includes("--dry");
const VERSE = { I: 19, II: 19, III: 19, IV: 19, V: 19, VI: 19, VII: 19, VIII: 19, IX: 19, X: 19, XI: 22, XII: 14, XIII: 18, XIV: 19, XV: 19, XVI: 24, XVII: 24, XVIII: 24, XIX: 24, XX: 24 };

async function main() {
  const raw = await getText("npnf211.txt", SRC_URL);
  const a = raw.indexOf("  XXIII. The Third Conference of Abbot Theonas.");
  const b = raw.indexOf("  XXIV. Conference of Abbot Abraham.", a);
  if (a < 0 || b < 0) throw new Error("Could not find Conference XXIII.");
  const chapters = [];
  let titleNext = false;
  for (const p of paragraphsOf(splitFootnotes(raw.slice(a, b)).text)) {
    const head = /^Chapter ([IVXL]+)\.$/.exec(p);
    if (head) {
      chapters.push({ n: head[1], paras: [] });
      titleNext = true; // the chapter's title follows its number
      continue;
    }
    if (titleNext) {
      titleNext = false;
      continue;
    }
    chapters[chapters.length - 1]?.paras.push(p);
  }
  const out = [];
  for (const c of chapters) {
    const verse = VERSE[c.n];
    if (!verse) continue;
    const text = c.paras.map(clean).filter(Boolean).join("\n\n");
    const last = out[out.length - 1];
    if (last && last.verse === verse) last.text += `\n\n${text}`;
    else out.push({ book: "romans", chapter: 7, verse, work: "Conferences, XXIII (Abbot Theonas, On Sinlessness)", text });
  }
  if (chapters.length !== 21) throw new Error(`Expected 21 chapters, found ${chapters.length}.`);
  process.stdout.write(`Cassian on Romans vii: ${out.length} notes (${out.map((n) => `7:${n.verse}`).join(", ")})\n`);
  if (DRY) return;
  const w = writeNotes(out, { author: "St. John Cassian", citation: "NPNF2-11", workRoot: "Conferences, XXIII" });
  process.stdout.write(`Wrote ${w.notes} notes, ${w.files} files changed.\n`);
}

await main();
