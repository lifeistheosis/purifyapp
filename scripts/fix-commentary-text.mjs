// The Fathers' notes put right where the scan or the import broke their words (2.0, his word of
// 2026-12-03, "rec fix the rest", to the summaries job's findings in
// docs/plans/v2.0/commentary-summaries.md, "What the job found").
//
// Four kinds of fix, each checked against the printed book (the CCEL edition the notes were taken
// from) before it was listed. Nothing here writes a word the book does not print.
//
// 1. FIXES. A word the scan broke ("1ife" for life), lines the import lost where a footnote or a
//    section number began a paragraph (Acts 9:26, 1 Corinthians 2:5), a mark it dropped, a sentence
//    it printed twice. Each names its note and the words to change, which must stand in it once.
//    Where the note's words are also the works library's (the note's `at`), the same words are put
//    right there too, so the two stay one text and the apps carry it once (lib/bible/chapterExtras.ts).
// 2. CUTS. Words that are not the Father's: the editor's Excursus B at Hebrews 1:4, his note on the
//    lost end of Homily X at 1 John 5:1, part of a recapitulation printed again after the Amen at
//    Acts 10:1, and two stray footnote words.
// 3. ENDS. By rule, what the import left at a note's end that belongs to the part after it or to the
//    editor: a heading ("BOOK XII", "Chap. xvii.", "Another.", "Discourse III."), a section's number
//    ("[3.]", "18."), a row of dashes, and short scraps of footnotes after the closing doxology
//    ("below.]", "N.T."). Each is printed when the script runs.
// 4. QUOTES. The notes of St Athanasius (NPNF2-04) and St Justin (ANF01) lost every opening single
//    quotation mark in the import ("the words Become my strong rock' do not denote"). They are put
//    back where the edition prints them, a paragraph at a time, and only in a paragraph whose words
//    match the edition's exactly; nothing else moves. It needs the two volumes' ThML, which the
//    repository does not keep:
//      curl -o npnf204.xml https://www.ccel.org/ccel/schaff/npnf204.xml
//      curl -o anf01.xml https://www.ccel.org/ccel/schaff/anf01.xml
//
// A summary's lines (`passages`) are cut from the note's words, so each is carried through the same
// change and must still stand in the note whole. The script can run twice: what is put right already
// is passed over.
//
//   node scripts/fix-commentary-text.mjs [--npnf204 <file>] [--anf01 <file>]            says what it would change
//   node scripts/fix-commentary-text.mjs [--npnf204 <file>] [--anf01 <file>] --write    changes it

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const NOTES = path.join(ROOT, "data", "bible", "commentary");
const WORKS = path.join(ROOT, "data", "saints");

/** [book, chapter, verse, the author's name begins, the words as they stand, the words as printed, why] */
const FIXES = [
  // A digit the scan read for a letter.
  ["job", "1", "3", "St. Gregory", "manners of 1ife", "manners of life", "scan: 1 for l"],
  ["job", "1", "8", "St. Gregory", "dea1 with this life", "deal with this life", "scan: 1 for l"],
  ["job", "18", "11", "St. Gregory", "out of the 1ine into", "out of the line into", "scan: 1 for l"],
  ["job", "2", "10", "St. Gregory", "underwent external1y", "underwent externally", "scan: 1 for l"],
  ["job", "2", "11", "St. Gregory", "come1iness", "comeliness", "scan: 1 for l"],
  ["job", "2", "12", "St. Gregory", "is disc1osed", "is disclosed", "scan: 1 for l"],
  ["job", "27", "15", "St. Gregory", "pure wo1.ds", "pure words", "scan: 1. for r"],
  ["job", "28", "4", "St. Gregory", "for 1ong,", "for long,", "scan: 1 for l"],
  ["job", "28", "10", "St. Gregory", "to co1ifound", "to confound", "scan: 1i for n"],
  ["job", "3", "18", "St. Gregory", "it is wel1 said", "it is well said", "scan: 1 for l"],
  ["job", "4", "1", "St. Gregory", "been a1ready declared", "been already declared", "scan: 1 for l"],
  ["job", "4", "1", "St. Gregory", "According1y this", "Accordingly this", "scan: 1 for l"],
  ["job", "6", "7", "St. Gregory", "of mystica1 senses", "of mystical senses", "scan: 1 for l"],
  ["job", "6", "19", "St. Gregory", "that fol1ow after", "that follow after", "scan: 1 for l"],
  ["job", "7", "7", "St. Gregory", "present 1ife", "present life", "scan: 1 for l"],
  ["job", "8", "16", "St. Gregory", "to externa1 offices", "to external offices", "scan: 1 for l"],
  ["john", "14", "11", "St. Cyril", "the 3ompany of the saints", "the company of the saints", "scan: 3 for c"],
  ["matthew", "11", "7", "St. John Chrysostom", "weakness and indu1gence", "weakness and indulgence", "scan: 1 for l"],
  ["matthew", "12", "22", "St. Augustine", "demoniac, b1ind,", "demoniac, blind,", "scan: 1 for l"],
  ["matthew", "23", "14", "St. John Chrysostom", "their g1uttony", "their gluttony", "scan: 1 for l"],
  // The editor's note on the manuscripts, with the space between its Greek word and "2 mss." lost.
  ["romans", "1", "9", "St. John Chrysostom", "(alloi2 mss., all hon)", "(alloi 2 mss., all hon)", "the edition: ἄλλοι 2 mss."],
  ["romans", "5", "12", "St. John Chrysostom", "(dihelthen6 mss. eis...)", "(dihelthen 6 mss. eis...)", "the edition: διῆλθεν 6 mss."],
  // Lines the import lost where a footnote or a section number began the paragraph (NPNF1-11, NPNF1-12).
  [
    "acts", "9", "26", "St. John Chrysostom",
    "imitating his Master in this also.\n\nought not to be; not where",
    "imitating his Master in this also.\n\nFor where tears are--or rather, where miracles are, there tears ought not to be; not where",
    "lost after footnote 513 (Homily 21)",
  ],
  [
    "1-corinthians", "2", "5", "St. John Chrysostom",
    "after their time.\n\nreceived the Gospel.",
    "after their time.\n\nAnd besides, there is the whole world which with one consent hath received the Gospel.",
    "lost after the section number [7] (Homily 6)",
  ],
  [
    "1-corinthians", "2", "5", "St. John Chrysostom",
    "come among us.\n\nand for this we are to blame.",
    "come among us.\n\nWhy then do not all believe now? Because things have degenerated: and for this we are to blame.",
    "lost after the section number [8] (Homily 6)",
  ],
  ["1-corinthians", "2", "9", "St. John Chrysostom", "buried somewhere in a dunghill\n\n", "buried somewhere in a dunghill.\n\n", "the stop lost after footnote 44 (Homily 7)"],
  ["1-corinthians", "15", "29", "St. John Chrysostom", "speak as through a veil\n\n", "speak as through a veil.\n\n", "the stop lost after footnote 300 (Homily 40)"],
  // The gap the edition marks in the manuscripts, its two asterisks lost (Homily 46, footnote 1052).
  ["acts", "21", "18", "St. John Chrysostom", "Paul clears himself, and\n\n", "Paul clears himself, and * *\n\n", "the edition marks a gap here"],
  // The recapitulation's letter, its first bracket lost (Homilies 29 and 34).
  ["acts", "13", "16", "St. John Chrysostom", "\n\na) Observe how he twines", "\n\n(a) Observe how he twines", "the edition prints (a)"],
  ["acts", "15", "35", "St. John Chrysostom", "\n\na) “Teaching and preaching", "\n\n(a) “Teaching and preaching", "the edition prints (a)"],
  // The opening of the comment printed twice, the first time cut off at "but he" (Homily 12).
  [
    "romans", "7", "13", "St. John Chrysostom",
    " That is, that it might be shown what great evil sin is, namely, a listless will, an inclinableness to the worse side, the actual doing (3 mss. om. this clause), and the perverted judgment. For this is the cause of all the evils; but he\n\n",
    "\n\n",
    "printed twice",
  ],
  // A word misread, and a word set twice, as the CCEL text has them too (Homilies 2 and 3 on Titus).
  ["titus", "1", "11", "St. John Chrysostom", "the cause of their destination who perish", "the cause of their destruction who perish", "misread: destruction"],
  ["titus", "1", "12", "St. John Chrysostom", "whence he was move moved to say", "whence he was moved to say", "a word set twice"],
  // A stop read as a comma (St Bede on the Apocalypse).
  ["revelation", "21", "19", "St. Bede", "foam of sea waves, By the jasper", "foam of sea waves. By the jasper", "a stop read as a comma"],
  ["revelation", "21", "19", "St. Bede", "that it may not fail, And that it is produced", "that it may not fail. And that it is produced", "a stop read as a comma"],
  ["revelation", "21", "20", "St. Bede", "with burning sparks, And by the appearance", "with burning sparks. And by the appearance", "a stop read as a comma"],
  ["revelation", "21", "20", "St. Bede", "a separate foundation, For although", "a separate foundation. For although", "a stop read as a comma"],
  ["revelation", "21", "20", "St. Bede", "not hereby justified” And so also", "not hereby justified.” And so also", "the stop lost"],
];

/**
 * Words cut from a note: `from` these words to its end, `afterLast` these words to its end (where
 * what follows must stand earlier in the note too, printed twice), or a last paragraph `tail`.
 */
const CUTS = [
  { note: ["hebrews", "1", "4", "St. Athanasius"], from: "Excursus B. On §22 (Note 3).", why: "the editor's Excursus B, then a heading and a rule" },
  { note: ["1-john", "5", "1", "St. Augustine"], from: "* * * * * * * *", why: "the editor's note on the lost end of Homily X" },
  { note: ["acts", "10", "1", "St. John Chrysostom"], afterLast: "world without end. Amen.", why: "part of the recapitulation printed again after the Amen" },
  { note: ["matthew", "6", "10", "St. Augustine"], tail: "Greek.", why: "a footnote's word" },
  { note: ["mark", "9", "50", "St. Augustine"], tail: "His body.", why: "a footnote's words" },
  // Build 102 note 3: the note stopped at "a narrative which is", the chapter's opening printed again and cut off.
  { note: ["matthew", "16", "19", "St. Augustine"], afterLast: "at that specific time.", why: "the chapter's opening printed again, cut off" },
];

/** A last paragraph that heads the part after the note, or is the editor's. */
const HEADINGS = [
  /^BOOK [IVXLC]+$/,
  /^(?:Chap|C)\. [ivxlc]+\.$/,
  /^\[[A-Z ]+ INTERPRETATION\]$/,
  /^Moralia Index$/,
  /^\d+\.$/,
  /^(?:\d+\. )?Another(?: of the same)?\.$/,
  /^Discourse [IVX]+\.$/,
  /^Section [IVXLC]+\.$/,
  /^Other Fragments on the Psalms\.$/,
  /^(?:FROM|THE)$/,
  /^[ivxlc]+\.$/,
  /^(?:Aleph|Beth|Gimel|Daleth|He|Vau|Zain|Cheth|Teth|Jod|Caph|Lamed|Mem|Nun|Samech|Ain|Pe|Tzaddi|Koph|Resh|Schin|Tau)\.$/,
  /^(?:Argument|Preface)\.$/,
  /^N\. ?T\.$/,
  /^(?:-{6,}|_{6,})$/,
  /^\[\d+\.?\]$/,
];
/** A paragraph that closes a homily. */
const DOXOLOGY = /(?:Amen\.|&c\.|etc\.)["”’]?$/;
/** What may stand after the doxology and still be a footnote's scrap, not a part of the homily. */
const SCRAP_MAX = 90;
const SCRAPS_MAX = 160;

/** The volumes whose opening single quotes are put back, and the notes each one holds. */
const QUOTED = [
  { flag: "--npnf204", author: /Athanasius/, citation: "NPNF2-04" },
  { flag: "--anf01", author: /Justin/, citation: "ANF01" },
];

const QUOTE_MARKS = new Set(["'", "‘", "’", '"', "“", "”"]);

// ---------------------------------------------------------------------------------------------

/** Each paragraph's place in the text: [start, end) of its words, without the space around them. */
export function paragraphs(text) {
  const out = [];
  const re = /\S[\s\S]*?(?=\n\s*\n|\s*$)/g;
  for (let m; (m = re.exec(text)); ) {
    out.push([m.index, m.index + m[0].length]);
    if (re.lastIndex === m.index) re.lastIndex += 1;
  }
  return out;
}

/** The note's end by rule (ENDS above): its words to keep, and each piece cut. */
export function trimEnd(text) {
  let t = text.replace(/\s+$/, "");
  const cut = [];
  for (let guard = 0; guard < 30; guard += 1) {
    const ps = paragraphs(t);
    if (ps.length === 0) break;
    const [ls, le] = ps[ps.length - 1];
    const last = t.slice(ls, le);
    // A heading, or scraps after the doxology, go only where words stand before them; a mark or a rule
    // at the end of the one paragraph goes too.
    if (ps.length > 1 && HEADINGS.some((re) => re.test(last))) {
      cut.push(last);
      t = t.slice(0, ps[ps.length - 2][1]);
      continue;
    }
    const mark = /\s*\[\d+\.?\]$/.exec(t);
    if (mark && mark.index > ls) {
      cut.push(mark[0].trim());
      t = t.slice(0, mark.index);
      continue;
    }
    const rule = /\s+(?:-{6,}|_{6,})$/.exec(t);
    if (rule && rule.index > ls) {
      cut.push(rule[0].trim());
      t = t.slice(0, rule.index);
      continue;
    }
    let d = ps.length - 2;
    while (d >= 0 && !DOXOLOGY.test(t.slice(ps[d][0], ps[d][1]))) d -= 1;
    if (ps.length > 1 && d >= 0) {
      const after = ps.slice(d + 1).map(([s, e]) => t.slice(s, e));
      if (after.every((p) => p.length <= SCRAP_MAX) && after.join("").length <= SCRAPS_MAX) {
        cut.push(...after);
        t = t.slice(0, ps[d][1]);
        continue;
      }
    }
    break;
  }
  return { text: t, cut };
}

/** The words of a text with no space and no quotation mark, each letter's place, and whether an opening single quote stood before it. */
export function keyOf(s) {
  const key = [];
  const at = [];
  const opens = [];
  let open = false;
  for (let i = 0; i < s.length; i += 1) {
    const c = s[i];
    if (c === "‘") {
      open = true;
      continue;
    }
    if (/\s/.test(c) || QUOTE_MARKS.has(c)) continue;
    key.push(c);
    at.push(i);
    opens.push(open);
    open = false;
  }
  return { key: key.join(""), at, opens };
}

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

/** A ThML volume's running text: its footnotes and markup out, its dashes as the notes write them. */
export function thmlText(xml) {
  return xml
    .replace(/<note\b[\s\S]*?<\/note>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) =>
      e[0] === "#" ? String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : (ENTITIES[e] ?? m),
    )
    .replace(/—/g, "--");
}

/** Where opening single quotes go back into a note: the places, before each of which one is set. */
export function quotePlaces(text, volumeKey) {
  const places = [];
  let missed = 0;
  for (const [s, e] of paragraphs(text)) {
    const p = keyOf(text.slice(s, e));
    if (p.key.length < 20) continue;
    const at = volumeKey.key.indexOf(p.key);
    if (at < 0 || volumeKey.key.indexOf(p.key, at + 1) >= 0) {
      missed += 1;
      continue;
    }
    for (let j = 0; j < p.key.length; j += 1) {
      if (!volumeKey.opens[at + j]) continue;
      const i = s + p.at[j];
      const before = text[i - 1];
      if (before === "'" || before === "‘") continue;
      places.push(i);
    }
  }
  return { places, missed };
}

/** The text with an opening single quote set before each place. */
export function setQuotes(text, places) {
  let out = "";
  let from = 0;
  for (const i of [...places].sort((a, b) => a - b)) {
    out += `${text.slice(from, i)}'`;
    from = i;
  }
  return out + text.slice(from);
}

/** A summary's line carried into the note's new words: the same words, with the fixes and quotes made in them. */
export function carryPassage(passage, newText, fixes) {
  let words = passage;
  for (const [, , , , was, now] of fixes) if (words.includes(was)) words = words.split(was).join(now);
  if (newText.includes(words)) return words;
  const p = keyOf(words);
  const t = keyOf(newText);
  if (!p.key) return null;
  const at = t.key.indexOf(p.key);
  if (at < 0 || t.key.indexOf(p.key, at + 1) >= 0) return null;
  const first = t.at[at];
  const lead = p.at[0];
  const inserted = newText[first - 1] === "'" && words[lead - 1] !== "'";
  const start = first - lead - (inserted ? 1 : 0);
  const end = t.at[at + p.key.length - 1] + 1 + (words.length - 1 - p.at[p.at.length - 1]);
  const out = newText.slice(start, end);
  return out.trim() === out && out.replace(/'/g, "") === words.replace(/'/g, "") ? out : null;
}

// ---------------------------------------------------------------------------------------------

const files = new Map();
function chapterFile(book, chapter) {
  const key = `${book}/${chapter}`;
  if (!files.has(key)) {
    const file = path.join(NOTES, book, `${chapter}.json`);
    files.set(key, { file, doc: JSON.parse(fs.readFileSync(file, "utf8")), changed: false });
  }
  return files.get(key);
}

const works = new Map();
function workFile(work) {
  if (!works.has(work)) {
    const file = path.join(WORKS, `${work}.json`);
    works.set(work, fs.existsSync(file) ? { file, doc: JSON.parse(fs.readFileSync(file, "utf8")), changed: false } : null);
  }
  return works.get(work);
}

function findNote(book, chapter, verse, author) {
  const f = chapterFile(book, chapter);
  const list = f.doc[verse] ?? [];
  const hits = list.filter((n) => !n.summary && n.author?.startsWith(author));
  return { f, hits };
}

/** The one section of the works library a note points to, or null. */
function sectionOf(note) {
  if (!note.at?.work) return null;
  const w = workFile(note.at.work);
  const sections = w?.doc.sections?.filter((s) => s.n === note.at.section) ?? [];
  return sections.length === 1 ? { w, section: sections[0] } : null;
}

const sectionText = (section) => section.paragraphs.join("\n\n");
/** Each works section put right, and its words before. */
const sectionWas = new Map();

/** The same words put right in the works library, where its section has them once. */
function fixInWork(note, was, now, log) {
  const at = sectionOf(note);
  if (!at) return;
  const text = sectionText(at.section);
  if (text.split(was).length !== 2) {
    log.push(`    works: ${note.at.work} §${note.at.section} has the words ${text.split(was).length - 1} times; left as it is`);
    return;
  }
  if (!sectionWas.has(at.section)) sectionWas.set(at.section, text);
  at.section.paragraphs = text.replace(was, now).split("\n\n");
  at.w.changed = true;
  log.push(`    works: ${note.at.work} §${note.at.section} put right too`);
}

export function fixAll({ write = false, volumes = {} } = {}) {
  const log = [];
  const counts = { fixed: 0, fixedAlready: 0, cut: 0, ends: 0, quotes: 0, quoteNotes: 0, missedParagraphs: 0 };
  const touched = new Map(); // note -> { before, fixes }
  const remember = (note) => {
    if (!touched.has(note)) touched.set(note, { before: note.text, fixes: [] });
    return touched.get(note);
  };

  for (const fix of FIXES) {
    const [book, chapter, verse, author, was, now, why] = fix;
    const { f, hits } = findNote(book, chapter, verse, author);
    const withWas = hits.filter((n) => n.text.includes(was));
    if (withWas.length === 0) {
      if (!hits.some((n) => n.text.includes(now))) throw new Error(`${book} ${chapter}:${verse} (${author}): the words "${was.slice(0, 50)}" are not in the note`);
      counts.fixedAlready += 1;
      continue;
    }
    if (withWas.length > 1 || withWas[0].text.split(was).length !== 2) throw new Error(`${book} ${chapter}:${verse}: "${was.slice(0, 50)}" stands more than once`);
    const note = withWas[0];
    remember(note).fixes.push(fix);
    fixInWork(note, was, now, log);
    note.text = note.text.replace(was, now);
    f.changed = true;
    counts.fixed += 1;
    log.push(`fix  ${book} ${chapter}:${verse} ${note.author}: ${JSON.stringify(was.slice(0, 60))} -> ${JSON.stringify(now.slice(0, 60))} (${why})`);
  }

  for (const c of CUTS) {
    const [book, chapter, verse, author] = c.note;
    const { f, hits } = findNote(book, chapter, verse, author);
    let done = false;
    for (const note of hits) {
      const t = note.text;
      let at = -1;
      if (c.from) at = t.split(c.from).length === 2 ? t.indexOf(c.from) : -1;
      if (c.afterLast) {
        const i = t.lastIndexOf(c.afterLast);
        const rest = i < 0 ? "" : t.slice(i + c.afterLast.length).trim();
        if (rest && t.slice(0, i).includes(rest.slice(0, 400))) at = i + c.afterLast.length;
      }
      if (c.tail) {
        const ps = paragraphs(t);
        const last = ps.length > 1 ? t.slice(...ps[ps.length - 1]) : "";
        if (last === c.tail) at = ps[ps.length - 2][1];
      }
      if (at < 0) continue;
      remember(note);
      const kept = t.slice(0, at).replace(/\s+$/, "");
      log.push(`cut  ${book} ${chapter}:${verse} ${note.author}: ${t.length - kept.length} characters from ${JSON.stringify(t.slice(at, at + 50).trim())} (${c.why})`);
      note.text = kept;
      f.changed = true;
      counts.cut += 1;
      done = true;
    }
    if (!done) log.push(`cut  ${book} ${chapter}:${verse}: nothing to cut (cut already)`);
  }

  // ENDS, and QUOTES, over every note of the Fathers.
  const volumeKeys = {};
  for (const v of QUOTED) if (volumes[v.flag]) volumeKeys[v.flag] = keyOf(thmlText(fs.readFileSync(volumes[v.flag], "utf8")));
  for (const book of fs.readdirSync(NOTES).sort()) {
    for (const name of fs.readdirSync(path.join(NOTES, book)).sort()) {
      if (!name.endsWith(".json")) continue;
      const chapter = name.replace(/\.json$/, "");
      const f = chapterFile(book, chapter);
      for (const [verse, list] of Object.entries(f.doc)) {
        for (const note of list) {
          if (note.summary || typeof note.text !== "string") continue;
          const end = trimEnd(note.text);
          if (end.cut.length) {
            remember(note);
            log.push(`end  ${book} ${chapter}:${verse} ${note.author}: ${end.cut.map((c) => JSON.stringify(c.slice(0, 60))).join(", ")}`);
            note.text = end.text;
            f.changed = true;
            counts.ends += 1;
          }
          for (const v of QUOTED) {
            const vk = volumeKeys[v.flag];
            if (!vk || !v.author.test(note.author ?? "") || note.citation !== v.citation) continue;
            const { places, missed } = quotePlaces(note.text, vk);
            counts.missedParagraphs += missed;
            if (missed) log.push(`     ${book} ${chapter}:${verse} ${note.author}: ${missed} paragraph(s) not found word for word in ${v.citation}; their quotes left`);
            if (!places.length) continue;
            remember(note);
            note.text = setQuotes(note.text, places);
            f.changed = true;
            counts.quotes += places.length;
            counts.quoteNotes += 1;
            log.push(`quot ${book} ${chapter}:${verse} ${note.author}: ${places.length} opening quotes put back`);
          }
        }
      }
    }
  }

  // Each summary's lines, carried into its note's new words.
  for (const [note, { before, fixes }] of touched) {
    if (!Array.isArray(note.passages)) continue;
    note.passages = note.passages.map((p) => {
      const carried = before.includes(p) ? carryPassage(p, note.text, fixes) : null;
      if (carried === null || carried.length <= 40) throw new Error(`${note.author}, ${note.work}: a summary line no longer stands in the note: "${p.slice(0, 60)}"`);
      return carried;
    });
  }

  // Every note the works library held whole, still whole where its section was put right.
  for (const { doc } of files.values()) {
    for (const list of Object.values(doc)) {
      for (const note of list) {
        const at = note.at?.work ? sectionOf(note) : null;
        if (!at || !sectionWas.has(at.section)) continue;
        const was = touched.get(note)?.before ?? note.text;
        if (sectionWas.get(at.section).includes(was) && !sectionText(at.section).includes(note.text)) {
          throw new Error(`${note.author}, ${note.work}: no longer found whole in ${note.at.work} §${note.at.section}`);
        }
      }
    }
  }

  if (write) {
    for (const { file, doc, changed } of files.values()) if (changed) fs.writeFileSync(file, `${JSON.stringify(doc, null, 2)}\n`);
    for (const w of works.values()) if (w?.changed) fs.writeFileSync(w.file, `${JSON.stringify(w.doc, null, 2)}\n`);
  }
  for (const line of log) console.log(line);
  console.log(
    `\n${counts.fixed} words put right (${counts.fixedAlready} right already), ${counts.cut} cuts, ${counts.ends} ends trimmed, ` +
      `${counts.quotes} opening quotes put back in ${counts.quoteNotes} notes (${counts.missedParagraphs} paragraphs not matched). ` +
      `${write ? "Written." : "Nothing written: --write changes them."}`,
  );
  return counts;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const arg = (flag) => {
    const i = process.argv.indexOf(flag);
    return i > 0 ? process.argv[i + 1] : undefined;
  };
  const volumes = {};
  for (const v of QUOTED) if (arg(v.flag)) volumes[v.flag] = arg(v.flag);
  fixAll({ write: process.argv.includes("--write"), volumes });
}
