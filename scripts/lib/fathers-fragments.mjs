// Shared hands for ingesting the Fathers' exegesis from CCEL's plain text of
// the Ante-Nicene and Nicene and Post-Nicene Fathers (1885 to 1900, public
// domain) into the Bible's commentary (data/bible/commentary/<book>/<n>.json).
// 2.0, his word of 2026-12-01: "fully max out the public commentaries in
// English that we can find for eastern orthodox canonical saints".
//
// What it gives an ingest:
// - the volume's footnotes, read from the blocks CCEL sets after each page's
//   rule, so a fragment's verse is the one its 1880s editor named ("Ch. iv.
//   8.") and never a guess;
// - a reference reader for those footnotes and for headings ("Prov. iv. 2",
//   "Ch. i. 11", "Dan. vii. 4", "Ps. xxxvi. 6", "Ver. 23");
// - the turn from the English Bible's numbering, which the editors used, to
//   the app's Greek one (data/bible/kjv-to-lxx.json), and a check that the
//   verse stands in the app;
// - a writer that replaces a source's own notes and keeps everyone else's,
//   so a second run changes nothing.
// No text is reworded: paragraphs are joined, footnote marks dropped and
// spacing tidied (cleanInline), and that is all.

import fs from "node:fs";
import path from "node:path";

import { cleanInline } from "./npnf-homilies.mjs";

const ROOT = process.cwd();
const MAP = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "bible", "kjv-to-lxx.json"), "utf8")).books;

const ROMAN = { i: 1, v: 5, x: 10, l: 50, c: 100 };
/** "xlix" -> 49; a plain number passes through. */
export function roman(s) {
  const t = String(s).toLowerCase().replace(/\.$/, "");
  if (/^\d+$/.test(t)) return Number(t);
  let n = 0;
  for (let i = 0; i < t.length; i++) {
    const v = ROMAN[t[i]];
    if (!v) return NaN;
    const next = ROMAN[t[i + 1]] ?? 0;
    n += v < next ? -v : v;
  }
  return n;
}

/** The editors' abbreviations, to the app's book slugs. */
const BOOKS = [
  [/^gen(?:esis)?$/, "genesis"], [/^ex(?:od)?(?:us)?$/, "exodus"], [/^lev(?:it)?(?:icus)?$/, "leviticus"],
  [/^num(?:b)?(?:ers)?$/, "numbers"], [/^deut(?:eronomy)?$/, "deuteronomy"], [/^josh(?:ua)?$/, "joshua"],
  [/^judg(?:es)?$/, "judges"], [/^ruth$/, "ruth"], [/^1 sam(?:uel)?$/, "1-samuel"], [/^2 sam(?:uel)?$/, "2-samuel"],
  [/^1 kings$/, "1-kings"], [/^2 kings$/, "2-kings"], [/^1 chron(?:icles)?$/, "1-chronicles"], [/^2 chron(?:icles)?$/, "2-chronicles"],
  [/^ezra$/, "ezra"], [/^neh(?:emiah)?$/, "nehemiah"], [/^esth(?:er)?$/, "esther"], [/^job$/, "job"],
  [/^ps(?:a|s)?(?:alm)?s?$/, "psalms"], [/^prov(?:erbs)?$/, "proverbs"], [/^eccl(?:es)?(?:iastes)?$/, "ecclesiastes"],
  [/^(?:song(?: of (?:songs|solomon))?|cant(?:icles)?)$/, "song-of-solomon"], [/^isa(?:iah)?$/, "isaiah"],
  [/^jer(?:emiah)?$/, "jeremiah"], [/^lam(?:entations)?$/, "lamentations"], [/^ezek(?:iel)?$/, "ezekiel"],
  [/^dan(?:iel)?$/, "daniel"], [/^hos(?:ea)?$/, "hosea"], [/^joel$/, "joel"], [/^amos$/, "amos"], [/^obad(?:iah)?$/, "obadiah"],
  [/^jon(?:ah)?$/, "jonah"], [/^mic(?:ah)?$/, "micah"], [/^nah(?:um)?$/, "nahum"], [/^hab(?:akkuk)?$/, "habakkuk"],
  [/^zeph(?:aniah)?$/, "zephaniah"], [/^hag(?:gai)?$/, "haggai"], [/^zech(?:ariah)?$/, "zechariah"], [/^mal(?:achi)?$/, "malachi"],
  [/^wisd?(?:om)?$/, "wisdom"], [/^(?:ecclus|sir(?:ach)?)$/, "sirach"], [/^bar(?:uch)?$/, "baruch"],
  [/^matt?(?:hew)?$/, "matthew"], [/^mark$/, "mark"], [/^luke$/, "luke"], [/^john$/, "john"], [/^acts$/, "acts"],
  [/^rom(?:ans)?$/, "romans"], [/^1 cor(?:inthians)?$/, "1-corinthians"], [/^2 cor(?:inthians)?$/, "2-corinthians"],
  [/^gal(?:atians)?$/, "galatians"], [/^eph(?:esians)?$/, "ephesians"], [/^phil(?:ippians)?$/, "philippians"],
  [/^col(?:ossians)?$/, "colossians"], [/^1 thess(?:alonians)?$/, "1-thessalonians"], [/^2 thess(?:alonians)?$/, "2-thessalonians"],
  [/^1 tim(?:othy)?$/, "1-timothy"], [/^2 tim(?:othy)?$/, "2-timothy"], [/^tit(?:us)?$/, "titus"], [/^philem(?:on)?$/, "philemon"],
  [/^heb(?:rews)?$/, "hebrews"], [/^jas|james$/, "james"], [/^1 pet(?:er)?$/, "1-peter"], [/^2 pet(?:er)?$/, "2-peter"],
  [/^1 john$/, "1-john"], [/^2 john$/, "2-john"], [/^3 john$/, "3-john"], [/^jude$/, "jude"], [/^(?:rev(?:elation)?|apoc(?:alypse)?)$/, "revelation"],
];

export function bookSlug(abbr) {
  const a = abbr.toLowerCase().replace(/\.$/, "").replace(/\s+/g, " ").trim();
  for (const [re, slug] of BOOKS) if (re.test(a)) return slug;
  return null;
}

const NUM = "(\\d+|[ivxlc]+)";
/**
 * The first reference at the head of `text`: "Prov. iv. 2", "Ch. i. 11", "Ver. 23",
 * "Dan. vii. 4, 5", "1 Kings iii. 12". `book` and `chapter` fill what "Ch." and
 * "Ver." leave out. -> { book, chapter, verse } in the English numbering, or null.
 */
export function readRef(text, { book = null, chapter = null } = {}) {
  const t = text.replace(/^\s*\[\d+\]\s*/, "").trim();
  let m = new RegExp(`^(?:ch(?:ap)?\\.?|chapter)\\s+${NUM}\\.?\\s*,?\\s*(?:ver\\.?\\s*)?(\\d+)`, "i").exec(t);
  if (m && book) return { book, chapter: roman(m[1]), verse: Number(m[2]) };
  m = /^ver(?:se)?s?\.?\s+(\d+)/i.exec(t);
  if (m && book && chapter) return { book, chapter, verse: Number(m[1]) };
  m = new RegExp(`^((?:[123] )?[A-Z][a-z]+(?: of (?:Songs|Solomon))?)\\.?\\s+${NUM}\\.?\\s*,?\\s*(\\d+)`).exec(t);
  if (m) {
    const slug = bookSlug(m[1]);
    if (slug) return { book: slug, chapter: roman(m[2]), verse: Number(m[3]) };
  }
  return null;
}

const chapterVerses = new Map();
/** The verse numbers the app's chapter holds (not always 1 to n: Daniel iii runs to 97 in 93 verses). */
function numbersIn(book, chapter) {
  const key = `${book}/${chapter}`;
  if (!chapterVerses.has(key)) {
    let set = new Set();
    try {
      set = new Set(JSON.parse(fs.readFileSync(path.join(ROOT, "data", "bible", book, `${chapter}.json`), "utf8")).verses.map((v) => Number(v.n)));
    } catch {
      set = new Set();
    }
    chapterVerses.set(key, set);
  }
  return chapterVerses.get(key);
}

/** The app's chapter's last verse number, or 0 when it has none. */
export function versesIn(book, chapter) {
  let max = 0;
  for (const n of numbersIn(book, chapter)) if (n > max) max = n;
  return max;
}

/** Whether the app's chapter holds this verse number. */
export function hasVerse(book, chapter, verse) {
  return numbersIn(book, chapter).has(verse);
}

/**
 * An English-numbered reference in the app's numbering (the Greek Old
 * Testament's, through data/bible/kjv-to-lxx.json), or null when the app
 * has no such verse.
 */
export function toApp({ book, chapter, verse }) {
  let c = chapter;
  let v = verse;
  const moved = MAP[book]?.moved?.[`${chapter}:${verse}`];
  if (moved) [c, v] = moved.split(":").map(Number);
  if (!Number.isFinite(c) || !Number.isFinite(v) || v < 1) return null;
  return hasVerse(book, c, v) ? { book, chapter: c, verse: v } : null;
}

const RULE = /^\s*_{20,}\s*$/;
/**
 * The volume's text and its footnotes, apart. CCEL sets each page's notes
 * after a rule ("____"), each opening "[n]"; the page's text runs on after
 * them. -> { text, notes: Map<n, string> }.
 */
export function splitFootnotes(raw) {
  const lines = raw.replace(/\r/g, "").split("\n");
  const notes = new Map();
  const text = [];
  let inNotes = false;
  let current = null;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (RULE.test(line)) {
      // The rule ends the text's paragraph; what follows the notes starts a new one.
      if (!inNotes) text.push("");
      inNotes = true;
      current = null;
      continue;
    }
    if (inNotes) {
      const m = /^\s*\[(\d+)\]\s*(.*)$/.exec(line);
      if (m) {
        current = Number(m[1]);
        notes.set(current, m[2]);
        continue;
      }
      if (!line.trim()) continue;
      // A note runs on until the next note or the text: the text starts at a
      // line that follows a blank line and is not a note's continuation.
      if (current !== null && lines[i - 1]?.trim()) {
        notes.set(current, `${notes.get(current)} ${line.trim()}`);
        continue;
      }
      inNotes = false;
      current = null;
      text.push("");
    }
    text.push(line);
  }
  return { text: text.join("\n"), notes };
}

/** Paragraphs of the plain text, each one line, marks and all (cleaned later). */
export function paragraphsOf(raw) {
  return raw
    .split(/\n\s*\n/)
    .map((b) => b.split("\n").map((l) => l.trim()).filter(Boolean).join(" "))
    .filter(Boolean);
}

/** The footnote numbers a paragraph carries, in order. */
export function marksIn(paragraph) {
  return [...paragraph.matchAll(/\[(\d+)\]/g)].map((m) => Number(m[1]));
}

/** A paragraph as the reader sees it: footnote marks out, spacing tidied. */
export function clean(paragraph) {
  return cleanInline(paragraph).replace(/\s+([,.;:!?])/g, "$1").trim();
}

/**
 * Writes a source's notes into the commentary, replacing its own earlier
 * notes (same author and citation, work starting with `workRoot`) and keeping
 * everyone else's. `notes`: [{ book, chapter, verse, work, text }].
 * -> { files, notes } written.
 */
export function writeNotes(notes, { author, citation, workRoot }) {
  const byFile = new Map();
  for (const n of notes) {
    const key = `${n.book}/${n.chapter}`;
    if (!byFile.has(key)) byFile.set(key, []);
    byFile.get(key).push(n);
  }
  // Every chapter of the books this source touches is read, so a note moved
  // by a re-run is taken from where it stood.
  const books = new Set(notes.map((n) => n.book));
  let written = 0;
  let files = 0;
  for (const book of books) {
    const dir = path.join(ROOT, "data", "bible", "commentary", book);
    fs.mkdirSync(dir, { recursive: true });
    const chapters = new Set([
      ...fs.readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => Number(f.replace(".json", ""))),
      ...notes.filter((n) => n.book === book).map((n) => n.chapter),
    ]);
    for (const chapter of chapters) {
      const file = path.join(dir, `${chapter}.json`);
      let doc = {};
      try {
        doc = JSON.parse(fs.readFileSync(file, "utf8"));
      } catch {
        doc = {};
      }
      const out = {};
      for (const [v, arr] of Object.entries(doc)) {
        // Our own summaries of a Father (summary: true) are not a source's notes, and are never replaced by them.
        const kept = arr.filter((x) => x.summary || !(x.author === author && x.citation === citation && String(x.work).startsWith(workRoot)));
        if (kept.length) out[v] = kept;
      }
      for (const n of byFile.get(`${book}/${chapter}`) ?? []) {
        const k = String(n.verse);
        (out[k] ??= []).push({ author, work: n.work, citation, text: n.text });
        written++;
      }
      const sorted = {};
      for (const k of Object.keys(out).sort((a, b) => Number(a) - Number(b))) sorted[k] = out[k];
      const before = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
      const after = JSON.stringify(sorted, null, 2) + "\n";
      if (!Object.keys(sorted).length) {
        if (before !== null) fs.unlinkSync(file);
        continue;
      }
      if (before !== after) {
        fs.writeFileSync(file, after, "utf8");
        files++;
      }
    }
  }
  return { files, notes: written };
}
