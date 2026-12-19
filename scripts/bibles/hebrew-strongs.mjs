// Which entry of Strong's Hebrew dictionary each word of the app's Hebrew is (2.1, his yes of 2026-12-19
// to "make the Hebrew work like the Greek, each word tapped shows its meaning", and to the word list's
// licence: "Yes use it").
//
// Two sources, fetched by hand into one folder (its path the first argument), never into the repository:
//   - the Open Scriptures Hebrew Bible (github.com/openscriptures/morphhb, wlc/<Book>.xml): the same
//     Westminster Leningrad Codex as the app's (public domain), every word marked with its Strong's
//     number. The marking is CC BY 4.0: credited in the app (bible.hebrew.wordsCredit) and here.
//   - Strong's 1890 Hebrew dictionary (public domain), as Open Scriptures marked it up
//     (github.com/openscriptures/strongs, hebrew/StrongHebrewG.xml). Only Strong's own words are kept:
//     the word, its sound and its definition (his renderings in the King James Version where he gave none). The file's other
//     parts (an outline of senses from another lexicon, and the Theological Wordbook's numbers, which are
//     under copyright) are left out.
//
// Writes:
//   data/bible/hebrew-strongs/<book>.json  the numbers of each verse's words, in the shape of
//                                          data/bible/hebrew/<book>.json ("0" where a word has none)
//   lib/bible/strongs-hebrew.json          the dictionary, keyed "H<number>"
//
// A verse is marked only where its words and the marking's words are the same words, one for one, by
// their letters (vowels and accents aside): nothing is placed by a guess, and a verse that does not
// match keeps its words plain. The run says how many did not.
//
//   node scripts/bibles/hebrew-strongs.mjs <folder with wlc/*.xml as <Book>.xml and StrongHebrewG.xml>

import fs from "node:fs";
import path from "node:path";

const SRC = process.argv[2];
const ROOT = process.cwd();
const OUT = path.join(ROOT, "data", "bible", "hebrew-strongs");

const BOOKS = {
  genesis: "Gen", exodus: "Exod", leviticus: "Lev", numbers: "Num", deuteronomy: "Deut", joshua: "Josh",
  judges: "Judg", ruth: "Ruth", "1-samuel": "1Sam", "2-samuel": "2Sam", "1-kings": "1Kgs", "2-kings": "2Kgs",
  "1-chronicles": "1Chr", "2-chronicles": "2Chr", ezra: "Ezra", nehemiah: "Neh", esther: "Esth", job: "Job",
  psalms: "Ps", proverbs: "Prov", ecclesiastes: "Eccl", "song-of-solomon": "Song", isaiah: "Isa",
  jeremiah: "Jer", lamentations: "Lam", ezekiel: "Ezek", daniel: "Dan", hosea: "Hos", joel: "Joel",
  amos: "Amos", obadiah: "Obad", jonah: "Jonah", micah: "Mic", nahum: "Nah", habakkuk: "Hab",
  zephaniah: "Zeph", haggai: "Hag", zechariah: "Zech", malachi: "Mal",
};

/** A word's letters alone: no vowels, accents, marks, maqaf, brackets or the marking's "/" between parts. */
export const letters = (w) => w.replace(/[\u0591-\u05C7\u05BE()/\u200B-\u200D\u2060\s]/g, "");

/** The app's words, as the reader shows them one by one: split at spaces, and after a maqaf. */
// The reader's own split (lib/bible/hebrewWords.ts) counts the same words: held by
// lib/bible/__tests__/hebrewWords.test.ts.
export function appWords(text) {
  const out = [];
  for (const word of text.replace(/[\u05C3\u05C0]/g, " ").split(/\s+/)) {
    if (!word) continue;
    for (const part of word.split(/(?<=\u05BE)/)) if (letters(part)) out.push(part);
  }
  return out;
}

/** The Strong's number of a marking's lemma ("c/d/776" is 776, "1254 a" is 1254); 0 where none. */
export const lemmaNumber = (lemma) => {
  const last = (lemma ?? "").split("/").reverse().find((p) => /^\d/.test(p.trim()));
  return last ? Number.parseInt(last, 10) : 0;
};

/** The marking's words of one verse, in reading order: a written word (ketiv) and then the word read (qere). */
export function markedWords(xml) {
  const out = [];
  // A word's text can hold marks of its own (a large, small or hung letter: <seg type="x-large">), whose
  // letters are the word's.
  const re = /<w\b([^>]*)>([\s\S]*?)<\/w>/g;
  let m;
  while ((m = re.exec(xml))) {
    const attrs = m[1];
    const lemma = /lemma="([^"]*)"/.exec(attrs)?.[1];
    out.push({ text: m[2].replace(/<[^>]+>/g, ""), n: lemmaNumber(lemma) });
  }
  return out;
}

function verses(xml) {
  const map = new Map();
  const re = /<verse osisID="[^.]+\.(\d+)\.(\d+)">([\s\S]*?)<\/verse>/g;
  let m;
  while ((m = re.exec(xml))) map.set(`${m[1]}:${m[2]}`, markedWords(m[3]));
  return map;
}

function strip(s) {
  return s.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
}

function dictionary() {
  const xml = fs.readFileSync(path.join(SRC, "StrongHebrewG.xml"), "utf8");
  const out = {};
  const re = /<div type="entry" n="(\d+)">([\s\S]*?)<\/div>/g;
  let m;
  while ((m = re.exec(xml))) {
    const body = m[2];
    const w = /<w [^>]*lemma="([^"]*)"[^>]*xlit="([^"]*)"/.exec(body) ?? /<w [^>]*xlit="([^"]*)"[^>]*lemma="([^"]*)"/.exec(body);
    if (!w) continue;
    const lemma = /lemma="([^"]*)"/.exec(body)[1];
    const xlit = /xlit="([^"]*)"/.exec(body)?.[1] ?? "";
    const def = strip(/<note type="explanation">([\s\S]*?)<\/note>/.exec(body)?.[1] ?? "");
    const kjv = strip(/<note type="translation">([\s\S]*?)<\/note>/.exec(body)?.[1] ?? "");
    // Strong's definition alone, as the Greek's card shows it; his renderings in the King James Version
    // only where he gave no definition.
    const d = (def || kjv).replace(/\[idiom\]\s*/g, "").replace(/\[phrase\]\s*/g, "");
    if (d) out[`H${m[1]}`] = { l: lemma, t: xlit, d };
  }
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  if (!SRC) throw new Error("usage: node scripts/bibles/hebrew-strongs.mjs <source folder>");
  fs.mkdirSync(OUT, { recursive: true });
  let all = 0;
  let marked = 0;
  const misses = [];
  for (const [slug, osis] of Object.entries(BOOKS)) {
    const ours = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "bible", "hebrew", `${slug}.json`), "utf8"));
    const theirs = verses(fs.readFileSync(path.join(SRC, `${osis}.xml`), "utf8"));
    const chapters = ours.chapters.map((chapter, ci) =>
      chapter.map(([v, text]) => {
        all++;
        const words = appWords(text);
        // A part with no Hebrew letter (the scribes' count of a book's verses, in figures, after its
        // last verse) is no word of the text: it keeps no number and is not matched.
        const hebrew = words.map((w, i) => (/[\u05D0-\u05EA]/.test(w) ? i : -1)).filter((i) => i >= 0);
        const marks = theirs.get(`${ci + 1}:${v}`) ?? [];
        const same = hebrew.length === marks.length && hebrew.every((wi, i) => letters(words[wi]) === letters(marks[i].text));
        if (!same) {
          misses.push(`${slug} ${ci + 1}:${v}`);
          return [v, ""];
        }
        marked++;
        const numbers = words.map(() => 0);
        hebrew.forEach((wi, i) => (numbers[wi] = marks[i].n));
        return [v, numbers.join(" ")];
      }),
    );
    fs.writeFileSync(path.join(OUT, `${slug}.json`), JSON.stringify({ book: slug, source: "OSHB (CC BY 4.0)", chapters }));
  }
  const lex = dictionary();
  fs.writeFileSync(path.join(ROOT, "lib", "bible", "strongs-hebrew.json"), JSON.stringify(lex));
  console.log(`${marked} of ${all} verses marked (${((100 * marked) / all).toFixed(2)}%); ${Object.keys(lex).length} dictionary entries`);
  console.log(`not marked (${misses.length}): ${misses.slice(0, 40).join(", ")}${misses.length > 40 ? " ..." : ""}`);
}
