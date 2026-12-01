// Ingest the chapters of St. Justin Martyr's Dialogue with Trypho that
// expound a passage of the Old Testament verse by verse (ANF vol. 1, tr. M.
// Dods and G. Reith, 1885, public domain) into the Bible's commentary.
// Philosopher and martyr (d. c. 165), kept by the Orthodox Church on June 1.
// 2.0, his word of 2026-12-01: "fully max out the public commentaries in
// English that we can find for eastern orthodox canonical saints".
//
//   Source: https://www.ccel.org/ccel/schaff/anf01/cache/anf01.txt
//   Run from the project root: node scripts/ingest-justin-dialogue.mjs [--dry] [--list]
//
// Taken: Psalm xxii (the app's 21) as the Passion foretold, chapters xcix to
// cvi; Jacob's blessing of Judah (Genesis xlix. 10-11), lii to liv; Isaiah
// vii. 14, lxvi; Psalm cx (109), xxxiii; Psalm lxxii (71), xxxiv. Each
// chapter stands on the verse of its passage it opens on ("Then what
// follows ..."), else the first whose words it carries, in the passage's order. The chapters' titles are the editors', and are not
// taken; nor is chapter xcviii, the psalm quoted whole; nor any paragraph in
// which Trypho, not Justin, speaks. Nothing is reworded.

import { getText } from "./lib/npnf-homilies.mjs";
import { clean, paragraphsOf, splitFootnotes, toApp, versesIn, writeNotes } from "./lib/fathers-fragments.mjs";
import { loadScripture, words } from "./lib/lemma-verify.mjs";

const SRC_URL = "https://www.ccel.org/ccel/schaff/anf01/cache/anf01.txt";
const AUTHOR = "St. Justin Martyr";
const CITATION = "ANF01";
const WORK = "Dialogue with Trypho";
const DRY = process.argv.includes("--dry");
const LIST = process.argv.includes("--list");

/** Chapters taken: the passage each expounds, in the app's numbering ([book, chapter, first verse, last verse]). */
const CHAPTERS = {
  XXXIII: ["psalms", 109, 1, 7],
  XXXIV: ["psalms", 71, 1, 19],
  LII: ["genesis", 49, 10, 10],
  LIII: ["genesis", 49, 11, 11],
  LIV: ["genesis", 49, 11, 11],
  LXVI: ["isaiah", 7, 14, 14],
  XCIX: ["psalms", 21, 1, 31],
  C: ["psalms", 21, 1, 31],
  CI: ["psalms", 21, 1, 31],
  CII: ["psalms", 21, 1, 31],
  CIII: ["psalms", 21, 1, 31],
  CIV: ["psalms", 21, 1, 31],
  CV: ["psalms", 21, 1, 31],
  CVI: ["psalms", 21, 1, 31],
};

/** A paragraph in which Trypho speaks. */
const TRYPHO = /\b(?:Trypho (?:said|answered|replied|asked|interrupted)|(?:said|answered|replied) Trypho)\b/;

const STOP = new Set("a an and are as at be but by for from he his him i in is it its me my not of on or so that the thee their them they this thou thy to unto was we were which who whom will with ye you your shall hath have has had all upon o".split(" "));
const scriptures = new Map();
function verseWords(book, chapter, verse) {
  if (!scriptures.has(book)) scriptures.set(book, loadScripture(book));
  return [...(scriptures.get(book).get(chapter)?.get(verse) ?? [])].filter((w) => !STOP.has(w));
}
const share = (vw, set) => (vw.length < 3 ? 0 : vw.filter((w) => set.has(w)).length / vw.length);

async function main() {
  const raw = await getText("anf01.txt", SRC_URL);
  const a = raw.indexOf("Dialogue of Justin, Philosopher and Martyr, with Trypho, a Jew");
  if (a < 0) throw new Error("Could not find the Dialogue.");
  const chapters = [];
  for (const p of paragraphsOf(splitFootnotes(raw.slice(a)).text)) {
    const head = /^Chapter ([IVXLC]+)\.--/.exec(p);
    if (head) {
      if (chapters.some((c) => c.n === head[1])) break; // the next work
      chapters.push({ n: head[1], paras: [] });
      continue;
    }
    chapters[chapters.length - 1]?.paras.push(p);
  }

  const out = [];
  let skippedTrypho = 0;
  let psalmAt = 1; // Psalm xxi runs through eight chapters in order
  for (const c of chapters) {
    const plan = CHAPTERS[c.n];
    if (!plan) continue;
    const [book, chapter, first, last] = plan;
    const paras = c.paras.filter((p) => {
      if (!TRYPHO.test(p)) return true;
      skippedTrypho++;
      return false;
    });
    let verse = first;
    if (last > first) {
      const from = book === "psalms" && chapter === 21 ? psalmAt : first;
      // The verse the chapter opens on ("Then what follows ..."), else the first it carries.
      const opening = new Set(words((paras[0] ?? "").slice(0, 320)).split(" "));
      const whole = new Set(words(paras.join(" ")).split(" "));
      const find = (set, min) => {
        for (let v = from; v <= Math.min(last, versesIn(book, chapter)); v++) if (share(verseWords(book, chapter, v), set) >= min) return v;
        return null;
      };
      // The opening is short and his quotation free ("inhabitest the holy place" for "dwellest in the sanctuary"): half the verse's words there.
      verse = find(opening, 0.5) ?? find(whole, 0.6) ?? from;
      if (book === "psalms" && chapter === 21) psalmAt = verse;
    }
    const text = paras.map(clean).filter(Boolean).join("\n\n");
    if (text) out.push({ book, chapter, verse, work: `${WORK}, ch. ${c.n}`, text });
  }

  process.stdout.write(`Justin, Dialogue with Trypho: ${out.length} notes (${out.map((n) => `${n.book} ${n.chapter}:${n.verse}`).join(", ")}); ${skippedTrypho} paragraphs of Trypho's left out\n`);
  if (LIST) for (const n of out) process.stdout.write(`  ${n.book} ${n.chapter}:${n.verse} [${n.work}] (${n.text.length}) ${n.text.slice(0, 100)}\n`);
  if (DRY) return;
  const w = writeNotes(out, { author: AUTHOR, citation: CITATION, workRoot: WORK });
  process.stdout.write(`Wrote ${w.notes} notes, ${w.files} files changed.\n`);
}

await main();
