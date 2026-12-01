// Ingest the chapters of St. Athanasius's Four Discourses against the Arians
// that explain Scripture text by text (NPNF II vol. 4, tr. J. H. Newman, rev.
// A. Robertson, 1892, public domain) into the Bible's commentary. 2.0, his
// word of 2026-12-01: "fully max out the public commentaries in English that
// we can find for eastern orthodox canonical saints".
//
//   Source: https://www.ccel.org/ccel/schaff/npnf204/cache/npnf204.txt
//   Run from the project root: node scripts/ingest-athanasius-discourses.mjs [--dry] [--list]
//
// The edition titles each of these chapters "Texts Explained" and names the
// texts; its numbered paragraphs stand on them, a note for each chapter.
// In chapter xxviii, on Mark xiii. 32 and Luke ii. 52, each paragraph stands
// on the one whose words it carries more of (the first, until the second is
// reached); xxvii and xxix, whose two texts say one thing, stand on the first. The context of Proverbs viii. 22
// (vv. 22-30, chapter xxii) is followed verse by verse by the words quoted.
// The chapters' titles and synopses are the editors', and are not taken; nor
// are the introductory chapters (xvi to xviii, xxvi) or the objections
// (vii to x, xxx on), which expound no one text. Nothing is reworded.

import { getText } from "./lib/npnf-homilies.mjs";
import { clean, paragraphsOf, splitFootnotes, toApp, versesIn, writeNotes } from "./lib/fathers-fragments.mjs";
import { loadScripture, words } from "./lib/lemma-verify.mjs";

const SRC_URL = "https://www.ccel.org/ccel/schaff/npnf204/cache/npnf204.txt";
const AUTHOR = "St. Athanasius the Great";
const CITATION = "NPNF2-04";
const WORK = "Four Discourses against the Arians";
const DRY = process.argv.includes("--dry");
const LIST = process.argv.includes("--list");

/** The chapters taken, and the texts each explains (English numbering). */
const CHAPTERS = {
  XI: [["philippians", 2, 9]],
  XII: [["psalms", 45, 7]],
  XIII: [["hebrews", 1, 4]],
  XIV: [["hebrews", 3, 2]],
  XV: [["acts", 2, 36]],
  XIX: [["proverbs", 8, 22]],
  XX: [["proverbs", 8, 22]],
  XXI: [["proverbs", 8, 22]],
  XXII: "context", // Proverbs viii. 22-30, verse by verse
  XXIII: [["john", 14, 10]],
  XXIV: [["john", 17, 3]],
  XXV: [["john", 10, 30]],
  // The two texts of xxvii and xxix say one thing (all given to the Son; the cup and the troubled soul):
  // each chapter stands on the first the edition names.
  XXVII: [["matthew", 11, 27]],
  XXVIII: [["mark", 13, 32], ["luke", 2, 52]],
  XXIX: [["matthew", 26, 39]],
};

const STOP = new Set("a an and are as at be but by for from he his him i in is it its me my not of on or so that the thee their them they this thou thy to unto was we were which who whom will with ye you your shall hath have has had all upon o".split(" "));
const scriptures = new Map();
function verseWords(book, chapter, verse) {
  if (!scriptures.has(book)) scriptures.set(book, loadScripture(book));
  return [...(scriptures.get(book).get(chapter)?.get(verse) ?? [])].filter((w) => !STOP.has(w));
}
const share = (vw, set) => (vw.length < 3 ? 0 : vw.filter((w) => set.has(w)).length / vw.length);

async function main() {
  const raw = await getText("npnf204.txt", SRC_URL);
  const a = raw.indexOf("   Four Discourses Against the Arians.\n");
  if (a < 0) throw new Error("Could not find the Four Discourses.");
  // Chapters, each with its numbered paragraphs (the title and synopsis paragraph dropped).
  const chapters = [];
  for (const p of paragraphsOf(splitFootnotes(raw.slice(a)).text)) {
    const head = /^Chapter ([IVXL]+)\.--/.exec(p);
    if (head) {
      if (chapters.some((c) => c.n === head[1])) break; // the Fourth Discourse numbers afresh
      chapters.push({ n: head[1], paras: [] });
      continue;
    }
    const c = chapters[chapters.length - 1];
    if (!c) continue;
    if (/^\d+\.\s/.test(p) || c.paras.length) c.paras.push(p);
  }

  const out = [];
  let work = WORK;
  // A note per chapter and verse: the Proverbs alone run to three chapters, each long.
  const push = (ref, text) => {
    const last = out[out.length - 1];
    if (last && last.work === work && last.book === ref.book && last.chapter === ref.chapter && last.verse === ref.verse) last.text += `\n\n${text}`;
    else out.push({ ...ref, work, text });
  };
  for (const c of chapters) {
    const plan = CHAPTERS[c.n];
    if (!plan) continue;
    work = `${WORK}, ch. ${c.n}`;
    if (plan === "context") {
      let v = 22;
      for (const p of c.paras) {
        const set = new Set(words(p).split(" "));
        for (let x = v; x <= 30; x++) {
          const ref = toApp({ book: "proverbs", chapter: 8, verse: x });
          if (ref && share(verseWords("proverbs", ref.chapter, ref.verse), set) >= 0.6) {
            v = x;
            break;
          }
        }
        const ref = toApp({ book: "proverbs", chapter: 8, verse: v });
        const text = clean(p.replace(/^\d+\.\s+/, ""));
        if (ref && text) push(ref, text);
      }
      continue;
    }
    const refs = plan.map(([book, chapter, verse]) => {
      const r = toApp({ book, chapter, verse });
      if (!r) throw new Error(`Chapter ${c.n}: ${book} ${chapter}:${verse} is not in the app.`);
      return r;
    });
    let i = 0;
    for (const p of c.paras) {
      if (refs.length > 1 && i === 0) {
        const set = new Set(words(p).split(" "));
        if (share(verseWords(refs[1].book, refs[1].chapter, refs[1].verse), set) > Math.max(0.5, share(verseWords(refs[0].book, refs[0].chapter, refs[0].verse), set))) i = 1;
      }
      const text = clean(p.replace(/^\d+\.\s+/, ""));
      if (text) push(refs[i], text);
    }
  }

  const where = [...new Set(out.map((n) => `${n.book} ${n.chapter}:${n.verse}`))];
  process.stdout.write(`Athanasius, Discourses against the Arians: ${out.length} notes (${where.join(", ")})\n`);
  if (LIST) for (const n of out) process.stdout.write(`  ${n.book} ${n.chapter}:${n.verse} (${n.text.length} chars) ${n.text.slice(0, 90)}\n`);
  if (DRY) return;
  const w = writeNotes(out, { author: AUTHOR, citation: CITATION, workRoot: WORK });
  process.stdout.write(`Wrote ${w.notes} notes, ${w.files} files changed.\n`);
}

await main();
