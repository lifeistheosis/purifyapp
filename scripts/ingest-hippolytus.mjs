// Ingest St. Hippolytus of Rome's exegetical fragments (ANF vol. 5, tr. S. D.
// F. Salmond, 1886, public domain) into the Bible's commentary: Genesis,
// Numbers, 1 Samuel, the Psalms, Proverbs, the Song of Songs, Isaiah,
// Jeremiah, Ezekiel, Daniel (with Susanna and the Song of the Three
// Children), Deuteronomy, Matthew and Luke. Hieromartyr and bishop of Rome
// (c. 170 to 235), kept by the Orthodox Church on January 30 and August 13.
// 2.0, his word of 2026-12-01: "fully max out the public commentaries in
// English that we can find for eastern orthodox canonical saints".
//
//   Source: https://www.ccel.org/ccel/schaff/anf05/cache/anf05.txt
//   Run from the project root: node scripts/ingest-hippolytus.mjs [--dry]
//
// Each fragment is set on the verse it expounds, as the 1886 edition gives it:
// a heading ("On Psalm lv. 15"), the verse that opens a scholion ("Chap. i.
// 1", "Ver. 1.", "8. 'And Daniel purposed'", checked against the verse's own
// words), or the editor's footnote on the fragment ("[1220] Ch. i. 11.").
// A paragraph that names no verse goes on the one before it. English
// numbering is turned to the app's Greek one (data/bible/kjv-to-lxx.json).
// Of the two versions of the Argument to the Psalms the edition prints, the
// fuller (the second) is kept, so the preface stands once.
//
// Left out, so nothing stands under his name that is not his: the renderings
// of Aquila and Symmachus the catena on Genesis sets between his comments;
// the editors' titles and source lines; the narrator's lines in the fragment
// on Psalm lviii ("When Hippolytus dictated these words, the grammarian asked
// him"), of which his own first paragraph is kept; and the three fragments a
// Syriac writer gives from "Hippolytus, the expositor of the Targum" (on
// Genesis vii. 6 and viii. 1 and Deuteronomy xxxiii. 11), whom the editors
// do not take for the bishop of Rome. Part II (Christ and Antichrist, the
// dogmatic and historical works) is not commentary and is not taken. Nothing
// is reworded.

import fs from "node:fs";
import path from "node:path";

import { getText } from "./lib/npnf-homilies.mjs";
import { clean, marksIn, paragraphsOf, readRef, roman, splitFootnotes, toApp, versesIn, writeNotes } from "./lib/fathers-fragments.mjs";
import { createLemmaVerifier, loadScripture, words } from "./lib/lemma-verify.mjs";

const ROOT = process.cwd();
const SRC_URL = "https://www.ccel.org/ccel/schaff/anf05/cache/anf05.txt";
const AUTHOR = "St. Hippolytus of Rome";
const CITATION = "ANF05";
const DRY = process.argv.includes("--dry");

/**
 * The sections of Part I, in the order printed: the heading's first words,
 * the book, the work's name in the rail, and where a paragraph naming no verse
 * stands when nothing before it in the section did (`at`, English numbering).
 */
const SECTIONS = [
  { head: /^On the Hexaëmeron/, book: "genesis", work: "On the Hexaemeron (fragment)", at: [1, 1] },
  // A catena: each verse printed, then "Hippolytus." or "Hipp." and his comment, with Aquila and Symmachus between.
  { head: /^On Genesis\./, book: "genesis", work: "On Genesis (fragments)", catena: true },
  { head: /^From the Commentary of the Holy Hippolytus of Rome Upon Genesis/, book: "genesis", work: "On Genesis (fragments)" },
  // Jerome's letter 36 keeps his reading of Isaac's blessing (Genesis xxvii).
  { head: /^Quoted in Jerome, Epist\. 36/, book: "genesis", work: "On Genesis (fragments)", at: [27, 1], noFootnotes: true },
  { head: /^On Numbers\./, book: "numbers", work: "On Numbers, from Balaam's Blessings", at: [24, 17] },
  { head: /^On Kings\./, book: "1-samuel", work: "On Kings (fragment)", at: [28, 11] },
  { head: /^On the Psalms\. The Argument Prefixed/, skip: "the shorter version of the Argument to the Psalms; the fuller stands below" },
  { head: /^On Psalm II\./, book: "psalms", work: "On the Psalms (fragments)", at: [2, 1], greek: true, noFootnotes: true },
  { head: /^On Psalm XXII\. Or XXIII\./, book: "psalms", work: "On the Psalms (fragments)", at: [22, 1], greek: true, noFootnotes: true },
  { head: /^On Psalm XXIII\. Or XXIV\./, book: "psalms", work: "On the Psalms (fragments)", at: [23, 1], greek: true, noFootnotes: true },
  { head: /^On Psalm CIX\. Or CX\./, book: "psalms", work: "On the Psalms (fragments)", at: [109, 1], greek: true, noFootnotes: true },
  { head: /^On Psalm LXXVII\. Or LXXVIII\./, book: "psalms", work: "On the Psalms (fragments)", at: [77, 1], greek: true, noFootnotes: true },
  { head: /^On Proverbs\./, book: "proverbs", work: "On Proverbs (fragments)", at: [1, 1] },
  { head: /^On the Song of Songs\./, book: "song-of-solomon", work: "On the Song of Songs (fragments)", at: [1, 1], numbered: true },
  { head: /^On the Prophet Isaiah\./, book: "isaiah", work: "On Isaiah (fragments)" },
  { head: /^From the Discourse of St\. Hippolytus on the beginning of Isaiah/, book: "isaiah", work: "On Isaiah (fragments)", at: [1, 1] },
  // The editor's note: what is kept is from his work on Ezekiel's temple; the
  // fragment weighs the house's measures, forty cubits and the holy of holies twenty (Ezek. xli. 2, 4).
  { head: /^On Jeremiah and Ezekiel\./, book: "ezekiel", work: "On Ezekiel (fragment)", at: [41, 2], noFootnotes: true },
  { head: /^On Daniel\./, book: "daniel", work: "On Daniel (fragments)", at: [1, 1] },
  { head: /^The interpretation by Hippolytus, \(bishop\) of Rome, of the visions/, book: "daniel", work: "On Daniel (fragments)", at: [7, 1] },
  { head: /^Scholia on Daniel\./, book: "daniel", work: "Scholia on Daniel", at: [1, 1] },
  { head: /^Other Fragments on Daniel\./, book: "daniel", work: "On Daniel (fragments)", at: [7, 13] },
  { head: /^On the Song of the Three Children\./, book: "daniel", work: "On the Song of the Three Children", song: true },
  { head: /^On Susannah\./, book: "daniel", work: "On Susanna", at: [13, 1], greek: true, chapter: 13 },
  { head: /^On Matthew\./, book: "matthew", work: "On Matthew (fragment)" },
  { head: /^On Luke\./, book: "luke", work: "On Luke (fragments)" },
  { head: /^On Gen\. vii\. 6/, skip: "from \"Hippolytus, the expositor of the Targum\", a Syriac writer the editors do not take for the bishop of Rome" },
  { head: /^On Gen\. viii\. I/, skip: "the same Syriac \"expositor of the Targum\"" },
  { head: /^On Deut\. xxxiii\. II/, skip: "the same Syriac \"expositor of the Targum\"" },
  { head: /^The Argument of the Exposition of the Psalms by Hippolytus/, book: "psalms", work: "On the Psalms (the Argument)", at: [1, 1], greek: true, whole: true },
  { head: /^On (?:Psalm|the Words in Psalm) ([ivxlc]+)\. (\d+)/, book: "psalms", work: "On the Psalms (fragments)", fromHead: true },
];

/**
 * Two headings of the second series whose verse the edition gives otherwise
 * than its words: "Psalm xxxi. 22" counts the title as a verse (the words,
 * God's mercy shown "in a strong city", are the English 31:21, the app's
 * 30:21), and "Psalm cxxvii. 7" names the psalm before the one it quotes ("the
 * wrath of mine enemies" is the English 138:7, the app's 137:7). Placed by
 * their words.
 */
const HEAD_BY_WORDS = new Map([
  ["xxxi. 22", { chapter: 30, verse: 21 }],
  ["cxxvii. 7", { chapter: 137, verse: 7 }],
]);

/** Lines that are not his: the editors' titles and sources, and a narrator's. */
const NOT_HIS = [
  // The catena's own marks where it set others' comments ("After something from Cyril:--").
  /^After something from /,
  /^Preface by the most holy Hippolytus/,
  /^Hippolytus, \(Bishop\) of Rome on Hezekiah/,
  /^When Hippolytus dictated these words/,
  /^The learned man calls attention to the question/,
  /^Hippolytus accordingly replied/,
  /^You know indeed quite well, that words of that form/,
];

/** The other translators the catena on Genesis sets between his comments. */
const OTHERS = /^(?:Aquila|Symmachus|Theodotion)\.\s/;

/** A reference at the paragraph's head ("Gen. i. 5 ...", "Matt. vi. 11. [1359]", "Chap. ii. 7 ..."): the reference and the words after it. */
function headRef(p, book, chapter) {
  const m = /^((?:Chap|Ch)\.\s+[ivxlc]+\.\s+\d+|(?:[123] )?[A-Z][a-z]+\.\s+[ivxlc]+\.\s+\d+)(?:\s*[-–,]\s*\d+)*\.?\s*(.*)$/s.exec(p);
  if (!m) return null;
  const ref = readRef(m[1], { book, chapter });
  if (!ref || ref.book !== book) return null;
  return { ref, rest: m[2].replace(/^\[\d+\]\s*/, "").trim() };
}

/** "N. words": the paragraph's number and what follows it. */
function numbered(p) {
  const m = /^(\d+)\.\s+(.*)$/s.exec(p);
  return m ? { n: Number(m[1]), rest: m[2] } : null;
}

/** Share of a passage's opening words found in a verse's words. */
function share(words, set) {
  if (!words.length) return 0;
  let hit = 0;
  for (const w of words) if (set.has(w)) hit++;
  return hit / words.length;
}

async function main() {
  const raw = await getText("anf05.txt", SRC_URL);
  const start = raw.indexOf("Fragments from Commentaries on Various Books of Scripture.");
  const end = raw.indexOf("Part II.--Dogmatical and Historical.", start);
  if (start < 0 || end < 0) throw new Error("Could not find Hippolytus's exegetical fragments.");
  const { text, notes: footnotes } = splitFootnotes(raw.slice(start, end));

  // Cut the text at each section's heading (a paragraph beginning one of SECTIONS' heads).
  const sections = [];
  let current = null;
  for (const p of paragraphsOf(text)) {
    const def = SECTIONS.find((x) => x.head.test(p));
    if (def) {
      current = { def, head: p, paras: [] };
      sections.push(current);
      continue;
    }
    if (/^[IVX]+\.$/.test(p)) continue; // the edition's part numbers
    if (current) current.paras.push(p);
  }

  const scriptures = new Map();
  const scripture = (book) => {
    if (!scriptures.has(book)) scriptures.set(book, loadScripture(book));
    return scriptures.get(book);
  };
  const verifiers = new Map();
  const verify = (book) => {
    if (!verifiers.has(book)) verifiers.set(book, createLemmaVerifier(book, scripture(book)));
    return verifiers.get(book);
  };
  /** The verse of `book` whose words a passage opens with, when one stands clearly above the rest. */
  const findVerse = (book, passage) => {
    const q = words(passage).split(" ").filter(Boolean).slice(0, 10);
    if (q.length < 5) return null;
    let best = null;
    let second = 0;
    for (const [c, verses] of scripture(book)) {
      for (const [v, set] of verses) {
        const sc = share(q, set);
        if (!best || sc > best.score) {
          second = best?.score ?? 0;
          best = { book, chapter: c, verse: v, score: sc };
        } else if (sc > second) second = sc;
      }
    }
    return best && best.score >= 0.7 && best.score - second >= 0.15 ? { book, chapter: best.chapter, verse: best.verse } : null;
  };

  const out = [];
  const report = { sections: 0, skipped: [], unplaced: [], notHis: 0, others: 0 };
  for (const s of sections) {
    const d = s.def;
    if (d.skip) {
      report.skipped.push(`${s.head.slice(0, 60)}: ${d.skip}`);
      continue;
    }
    report.sections++;
    const book = d.book;
    // The section's own reference, from its heading, else its default.
    let at = null;
    if (d.fromHead) {
      const m = d.head.exec(s.head);
      at = HEAD_BY_WORDS.has(`${m[1]}. ${m[2]}`) ? { book, ...HEAD_BY_WORDS.get(`${m[1]}. ${m[2]}`) } : toApp({ book, chapter: roman(m[1]), verse: Number(m[2]) });
    } else if (d.song) {
      // The fragment's note places it "ad v. 87" of the Song: the verse of the app's Daniel 3 that calls on Ananias, Azarias and Misael.
      const ch = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "bible", "daniel", "3.json"), "utf8"));
      const v = ch.verses.find((x) => /Ananias, Azarias, and Misael/i.test(x.text));
      at = v ? { book, chapter: 3, verse: v.n } : null;
    } else if (d.at) {
      at = d.greek ? (d.at[1] <= versesIn(book, d.at[0]) ? { book, chapter: d.at[0], verse: d.at[1] } : null) : toApp({ book, chapter: d.at[0], verse: d.at[1] });
    }
    let chapter = d.chapter ?? at?.chapter ?? null;
    let place = null; // where the paragraph being read stands
    let note = null;
    const flush = () => {
      if (note && note.text.length) out.push(note);
      note = null;
    };
    const moveTo = (found) => {
      if (place && found.book === place.book && found.chapter === place.chapter && found.verse === place.verse) return;
      flush();
      place = found;
      if (found.book === book) chapter = found.chapter;
    };
    for (const p of s.paras) {
      if (NOT_HIS.some((re) => re.test(p))) {
        report.notHis++;
        continue;
      }
      if (OTHERS.test(p)) {
        report.others++;
        continue;
      }
      // The catena on Genesis labels his words "Hippolytus." or "Hipp."; the label is not his.
      let body = p.replace(/^(?:Hippolytus|Hipp)\.\s+/, "");
      let found = null;
      let lemmaOnly = false;
      // 1. A reference at the paragraph's head.
      const head = d.whole ? null : headRef(body, book, chapter);
      if (head) {
        const ref = d.greek ? head.ref : toApp(head.ref);
        if (ref) {
          found = ref;
          body = head.rest;
          // "Gen. i. 5 And it was evening, ..." is the verse itself (in the catena on Genesis, every
          // unquoted one is): it places what follows, and is not shown as his.
          if (!body || (!/["“]/.test(body) && (d.catena || /^(?:Hipp|Hippolytus)\./.test(s.paras[s.paras.indexOf(p) + 1] ?? "")))) lemmaOnly = true;
        }
      }
      // 2. "N. words": verse N of the chapter, proved by its words; in a numbered section, a new fragment found by its words.
      const num = !found && !d.whole ? numbered(body) : null;
      if (num && chapter) {
        const quoted = /^["“]?([^"”]{6,})/.exec(num.rest)?.[1] ?? "";
        if (num.n <= versesIn(book, chapter) && quoted && verify(book).verifyAnchor(quoted, num.n, chapter).ok && verify(book).verifyAnchor(quoted, num.n, chapter).chapter === chapter) {
          found = { book, chapter, verse: num.n };
          // "45. He sent the dog-fly among them, ..." unquoted is the verse itself; his comment follows.
          if (!/["“]/.test(num.rest)) lemmaOnly = true;
        }
      }
      if (num && !found && d.numbered) {
        found = findVerse(book, num.rest.replace(/\(.*?\)/g, "")) ?? at;
      }
      // 3. The editor's footnote on the fragment, at its head or within it, naming a verse of this book.
      if (!found && !d.fromHead && !d.song && !d.whole && !d.noFootnotes) {
        for (const n of marksIn(p)) {
          const r = readRef(footnotes.get(n) ?? "", { book, chapter });
          if (r && r.book === book) {
            const ref = toApp(r);
            if (ref) {
              found = ref;
              break;
            }
          }
        }
      }
      if (found) moveTo(found);
      if (!place) place = at;
      if (!place) {
        report.unplaced.push(`${d.work}: ${p.slice(0, 70)}`);
        continue;
      }
      if (lemmaOnly) continue;
      if (found && !head) body = body.replace(/^(?:Ver(?:se)?\.\s+\d+\.|\d+\.)\s+/, "");
      const words = clean(body);
      if (!words) continue;
      if (!note) note = { book: place.book, chapter: place.chapter, verse: place.verse, work: d.work, text: words };
      else note.text += `\n\n${words}`;
    }
    flush();
  }

  // One note for a verse from one work: fragments the edition prints apart on the same verse stand together.
  const merged = [];
  const index = new Map();
  for (const n of out) {
    const key = `${n.book}/${n.chapter}/${n.verse}/${n.work}`;
    if (index.has(key)) index.get(key).text += `\n\n${n.text}`;
    else {
      const copy = { ...n };
      index.set(key, copy);
      merged.push(copy);
    }
  }

  const byBook = {};
  for (const n of merged) byBook[n.book] = (byBook[n.book] ?? 0) + 1;
  process.stdout.write(`Hippolytus: ${report.sections} sections, ${merged.length} notes ${JSON.stringify(byBook)}; not his left out: ${report.notHis} editors' or narrator's lines, ${report.others} renderings of Aquila and Symmachus\n`);
  if (report.skipped.length) process.stdout.write(`Left out (${report.skipped.length}):\n  ${report.skipped.join("\n  ")}\n`);
  if (report.unplaced.length) process.stdout.write(`No verse found (${report.unplaced.length}, not written):\n  ${report.unplaced.join("\n  ")}\n`);
  if (process.argv.includes("--list")) for (const n of merged) process.stdout.write(`  ${n.book} ${n.chapter}:${n.verse} [${n.work}] ${n.text.slice(0, 90)}\n`);
  if (DRY) return;
  const w = writeNotes(merged, { author: AUTHOR, citation: CITATION, workRoot: "" });
  process.stdout.write(`Wrote ${w.notes} notes, ${w.files} files changed.\n`);
}

await main();
