// The Golden Chain's notes put right where the import broke them (January 2, 2027; Saint Additions found the first of them).
//
// A reader met three faults in the notes of the Catena Aurea on the four Gospels:
//
// 1. Another writer's words at the end of a saint's note. The import took a paragraph whose writer it could not read for the
//    next lines of the writer before, so the medieval Gloss, Paschasius or Titus of Bostra stood under St. Jerome's,
//    St. Ambrose's or St. Gregory's name.
// 2. The end of a name at a note's head ("US; The fruit of repentance", from MAXIMUS), or the editor's own footnote there.
// 3. Notes that were missing: where such a paragraph was another saint's, his words stood in the note before, not under his name.
//
// The reading is mended in scripts/lib/catena-heads.mjs and scripts/ingest-catena-aurea.mjs. This lays a fresh reading over
// the app's notes, and only its difference: the notes were mended by hand since they were taken in (the editor's brackets
// out, the opening quotation marks back, each passage's notes of St. Mark at its last verse too), and none of that is lost.
// At each verse the two lists are walked side by side, by the writer and by the words. A note may end where the reading ends
// it, lose what stands before its words, take back first words that stood at the end of the note before, or come in after the
// note it was cut from. One goes only if GONE names it. Anything else stops the script.
//
// Then WORDS: single words by the printed book of 1841 to 1845, each read in its scans at archive.org (St. Matthew and
// St. Mark: catenaaureacomme01thom, catenaaureacomme02thom; St. Luke: a6788682p103thomuoft, catenaaurept203thomuoft;
// St. John: p1catenaaureaco04thomuoft, a6788682p204thomuoft). And lib/catena-slips.mjs: the small slips of the web pages,
// "Whoso eats My flash". Nothing here writes a word the book does not print.
//
// A fresh reading, in an empty folder that holds a copy of data/bible/{books.json,matthew,mark,luke,john}:
//   for b in matthew mark luke john; do node --experimental-strip-types <here>/scripts/ingest-catena-aurea.mjs --book $b; done
// Then:
//   node scripts/mend-catena-notes.mjs --read <that folder>            says what it would change
//   node scripts/mend-catena-notes.mjs --read <that folder> --write    changes it
// It can run twice: what is put right already is passed over.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { righted, slipIn, slipsOf } from "./lib/catena-slips.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const NOTES = path.join(ROOT, "data", "bible", "commentary");

/** The notes that leave: [book, chapter, verse, the writer we gave, how it begins, why]. */
const GONE = [
  ["matthew", "3", "1", "St. Maximus the Confessor", "Where neither a noisy mob", "a sermon of St. Maximus, bishop of Turin, two centuries before the Confessor"],
  ["matthew", "27", "6", "St. Augustine", "I have lately read in a Hebrew book", "St. Jerome's: it comes back under his name"],
  ["luke", "2", "8", "St. Maximus the Confessor", "US; But if perhaps the swaddling clothes", "a Christmas sermon of the same bishop of Turin"],
  ["luke", "8", "40", "St. Maximus the Confessor", "inus.", "the end of a name, no note"],
  ["john", "5", "14", "St. Gregory the Great", "ation of the wicked", "Alcuin's: his word \"congregation\" was parted at GREG"],
  ["john", "6", "15", "St. Gregory the Great", "ation of the people come about You", "St. Augustine's, parted in the same way; his own homily on the passage is in the library"],
  ["john", "6", "15", "St. Gregory the Great", "ation of the people may come about You", "the same"],
];

/** [book, chapter, verses, the writer, the words as they stand, the words as printed]. They stand in the note once. */
const WORDS = [
  // The opening quotation marks, in the notes that come in.
  ["matthew", "1", ["22"], "St. Jerome", "instead the word, Halma,' which", "instead the word, 'Halma,' which"],
  ["matthew", "1", ["22"], "St. Jerome", "the LXX all render girl.' But the word, Halma,' has", "the LXX all render 'girl.' But the word, 'Halma,' has"],
  ["matthew", "1", ["22"], "St. Jerome", "signifies both girl,' and hidden;' therefore Halma' denotes not only maiden' or virgin,' but hidden,' secret;'", "signifies both 'girl,' and 'hidden;' therefore 'Halma' denotes not only 'maiden' or 'virgin,' but 'hidden,' 'secret;'"],
  ["matthew", "1", ["22"], "St. Jerome", "properly called Halma.' In our tongue also Halma' means", "properly called 'Halma.' In our tongue also 'Halma' means"],
  ["matthew", "1", ["22"], "St. Jerome", "translate, Thou shalt call,' instead", "translate, 'Thou shalt call,' instead"],
  ["matthew", "1", ["22"], "St. Jerome", "the word, Charathi,' which", "the word, 'Charathi,' which"],
  ["matthew", "1", ["22"], "St. Jerome", "may mean, And she shall call,' that", "may mean, 'And she shall call,' that"],
  ["matthew", "1", ["22"], "St. Jerome", "interpreted, God with us.'", "interpreted, 'God with us.'"],
  ["matthew", "3", ["7"], "St. Isidore of Seville", "signifies, divided;' because", "signifies, 'divided;' because"],
  ["matthew", "3", ["7"], "St. Isidore of Seville", "they were divided' or separated' from", "they were 'divided' or 'separated' from"],
  ["matthew", "3", ["7"], "St. Isidore of Seville", "means just;' for", "means 'just;' for"],
  ["matthew", "15", ["21"], "St. John Chrysostom", "unto her, Let thy daughter be healed,' but", "unto her, 'Let thy daughter be healed,' but"],
  // The place as the margin gives it (p. 797): the Enchiridion.
  ["matthew", "23", ["37"], "St. Augustine", "(Euch. 97)", "(Ench. 97)", "work"],
  // A capital the page lost where its note begins.
  ["matthew", "3", ["1"], "St. Jerome", "consider how the salvation of God", "Consider how the salvation of God"],
  ["matthew", "5", ["25"], "St. Augustine", "by the Judge I understand Christ", "By the Judge I understand Christ"],
  ["matthew", "15", ["1"], "St. Jerome", "wonderful infatuation of the Pharisees", "Wonderful infatuation of the Pharisees"],
  ["matthew", "24", ["15"], "St. Augustine", "that no one be found in that day", "That no one be found in that day"],
  ["mark", "3", ["19", "22"], "St. Bede", "the Lord leads the Apostles", "The Lord leads the Apostles"],
  ["mark", "4", ["26", "29"], "Blessed Theophylact", "for we put forth the blade", "For we put forth the blade"],
  ["mark", "14", ["3", "9"], "St. Bede", "and in that he says, \"And they murmured", "And in that he says, \"And they murmured"],
  ["mark", "14", ["32", "42"], "Blessed Theophylact", "but some have understood this", "But some have understood this"],
  ["luke", "13", ["31"], "St. Bede", "you shall not see, that is, unless", "You shall not see, that is, unless"],
  // The page's own question marks at a word it could not read; the book reads on.
  ["matthew", "5", ["25"], "St. Augustine", "all must be sisted [?]. How", "all must be sisted. How"],
  ["matthew", "24", ["15"], "St. Augustine", "the prayer of Jesus Name. [?]", "the prayer of Jesus Nave."],
  ["mark", "16", ["1", "8"], "St. Augustine", "Mark himself has not ['s ec', ap. Aug. (?)] mentioned", "Mark himself has not mentioned"],
  // A full stop the page lost where its note ends.
  ["matthew", "16", ["26"], "St. John Chrysostom", "might not have sorrow in their Lord's death", "might not have sorrow in their Lord's death."],
  ["matthew", "17", ["19"], "St. Jerome", "the corrupter of the whole earth", "the corrupter of the whole earth."],
  // A word the page's scan broke.
  ["mark", "1", ["4", "8"], "St. John Chrysostom", "Wherefore there follow, ", "Wherefore there follows, "],
  ["mark", "3", ["31", "35"], "St. Bede", "By mystically, the mother", "But mystically, the mother"],
  ["luke", "1", ["65"], "Blessed Theophylact", "AS at the silence", "As at the silence"],
  ["luke", "11", ["1"], "St. Maximus the Confessor", "lily brethren", "My brethren"],
  ["luke", "23", ["44"], "Pseudo-Dionysius the Areopagite", "When owe were both", "When we were both"],
];

/** The editor's bracket of the web edition, which the app's notes do not carry: "[ed. note: ...]", "[marg. note: ...]". */
const EDITOR = /^\[(?:(?:ed\.?|marg\.?|margin|see) ?)?note/i;
const LETTER = /[\p{L}\p{N}]/u;

/** Where the bracket that opens at `i` closes, those inside it counted; -1 where it stays open. */
function closing(text, i) {
  for (let end = i, deep = 0; end < text.length; end += 1) {
    if (text[end] === "[") deep += 1;
    else if (text[end] === "]" && --deep === 0) return end;
  }
  return -1;
}

/** A note without the editor's brackets; one that holds a verse of Scripture alone keeps the verse, "[John 8:12]". */
function bare(note) {
  let text = note.text;
  for (let i = text.indexOf("["); i >= 0; i = text.indexOf("[", i + 1)) {
    const end = closing(text, i);
    if (end < 0 || !EDITOR.test(text.slice(i, i + 20))) continue;
    const verse = /note:? ((?:see )?(?:[1-3] )?[A-Z][a-z]+ \d[\d:,; -]*)\]$/.exec(text.slice(i, end + 1))?.[1];
    if (verse) text = `${text.slice(0, i)}[${verse}]${text.slice(end + 1)}`;
    else {
      const before = text.slice(0, i).trimEnd(), after = text.slice(end + 1).trimStart();
      text = `${before}${before && after && !/^[.,;:!?)]/.test(after) ? " " : ""}${after}`;
      i = Math.max(0, before.length - 1);
    }
  }
  return text === note.text ? note : { ...note, text };
}

/** The places of a note's letters and figures, those in brackets left out: the app's own references stand there. */
function places(text) {
  const out = [];
  for (let i = 0; i < text.length; i += 1) {
    const end = text[i] === "[" ? closing(text, i) : -1;
    if (end > 0) i = end;
    else if (LETTER.test(text[i])) out.push(i);
  }
  return out;
}
/** What two copies of a note are compared by. */
const letters = (text) => places(text).map((i) => text[i]).join("").toLowerCase();

/** The part of a note that holds `count` of its letters from the `from`th on, with the marks and the reference that lean on them. */
function part(text, from, count) {
  const at = places(text);
  let start = at[from], end = at[from + count - 1] + 1;
  // An opening mark before the first letter is the words' own; whatever else stands there belongs to what is taken off.
  if (from) while (/["'“‘(]/.test(text[start - 1] ?? "")) start -= 1;
  else start = 0;
  if (from + count === at.length) end = text.length;
  else end += /^[^\p{L}\p{N}\s\[("'“‘]*["']?(?:\s*\[[^\[\]]{3,40}\][.,;:]?)*/u.exec(text.slice(end))[0].length;
  return text.slice(start, end).trim();
}

const STRAY = /^[;,.:\s]+/;
const catena = (note) => note.work.startsWith("Catena Aurea");

/** The app's notes of one verse with the reading laid over them. */
function mended(where, have, read, log) {
  const mine = have.filter(catena).map((note) => ({ note, key: letters(note.text) }));
  const fresh = read.map((note) => ({ note, key: letters(note.text) }));
  const out = new Map(); // each of the app's notes, to what stands in its place
  const first = []; // what comes in before all of them
  let i = 0, last = null;
  const put = (note) => (last ? out.get(last).push(note) : first.push(note));
  for (const { note, key } of fresh) {
    /** The first words of the reading's note that stood at the end of the app's note before. */
    const back = (k) => (k && key.endsWith(mine[k].key) && mine[k - 1].key.endsWith(key.slice(0, key.length - mine[k].key.length)) ? key.length - mine[k].key.length : 0);
    const fits = (m, k) => m.note.author === note.author && (m.key === key || m.key.startsWith(key) || m.key.endsWith(key) || (key.length > 40 && m.key.includes(key)) || back(k) > 0);
    let j = i;
    while (j < mine.length && !fits(mine[j], j)) j += 1;
    if (j === mine.length) {
      // Not among the app's: it comes in, unless the same words stand there under that name already, further up.
      put(note);
      log.push(`in    ${where} ${note.author}: ${note.text.slice(0, 70)}…`);
      continue;
    }
    for (; i < j; i += 1) leave(mine[i].note);
    const m = mine[j];
    i = j + 1;
    last = m.note;
    const at = m.key.indexOf(key), taken = at < 0 ? back(j) : 0;
    const whole = m.key === key ? m.note.text : taken ? `${part(mine[j - 1].note.text, mine[j - 1].key.length - taken, taken)} ${m.note.text}` : part(m.note.text, at, key.length);
    // A mark of the name's left before the words, "; They shall require", where the reading has none.
    const text = STRAY.test(note.text) ? whole : whole.replace(STRAY, "");
    if (letters(text) !== key) throw new Error(`${where}: the note of ${note.author} does not come out as the reading has it`);
    if (text !== m.note.text) {
      const [kind, said] = at || m.note.text.endsWith(text) ? ["head ", `${m.note.text.slice(0, 60)}… -> ${text.slice(0, 50)}…`] : ["cut  ", `…${text.slice(-50)} ‖ ${m.note.text.slice(text.length).trim().slice(0, 70)}…`];
      log.push(`${kind} ${where} ${note.author}: ${said}`);
    }
    if (m.note.work !== note.work) log.push(`place ${where} ${note.author}: ${m.note.work} -> ${note.work}`);
    out.set(m.note, [{ ...m.note, work: note.work, text }]);
  }
  for (; i < mine.length; i += 1) leave(mine[i].note);
  function leave(note) {
    const row = GONE.find(([b, c, v, author, begins]) => where === `${b} ${c}:${v}` && author === note.author && note.text.startsWith(begins));
    if (!row) throw new Error(`${where}: the reading has no note like ${note.author}'s "${note.text.slice(0, 80)}"`);
    log.push(`out   ${where} ${note.author}: ${note.text.slice(0, 50)}… (${row[5]})`);
    out.set(note, []);
    last = note;
  }
  const list = have.flatMap((note) => (catena(note) ? out.get(note) : [note]));
  const at = have.findIndex(catena);
  return first.length ? [...list.slice(0, Math.max(0, at)), ...first, ...list.slice(Math.max(0, at))] : list;
}

/** The notes of a verse with the WORDS that stand in them put right. */
function worded(id, chapter, verse, list, log = []) {
  const out = [...list];
  for (const [b, c, verses, author, was, now, field = "text"] of WORDS) {
    if (b !== id || c !== chapter || !verses.includes(verse)) continue;
    out.forEach((note, i) => {
      if (!catena(note) || note.author !== author || note[field].includes(now) || !note[field].includes(was)) return;
      if (note[field].split(was).length !== 2) throw new Error(`${id} ${chapter}:${verse}: "${was}" stands twice in a note`);
      out[i] = { ...note, [field]: note[field].replace(was, () => now) };
      log.push(`word  ${id} ${chapter}:${verse} ${author}: ${was} -> ${now}`);
    });
  }
  out.forEach((note, i) => {
    if (!catena(note)) return;
    const text = righted(note.text, `${id} ${chapter}`), told = note.passages?.map((words) => righted(words, `${id} ${chapter}`));
    if (text === note.text && (!told || told.every((words, k) => words === note.passages[k]))) return;
    out[i] = { ...note, text, ...(told && { passages: told }) }; // a note told briefly quotes itself
    for (const slip of slipsOf(`${id} ${chapter}`)) if (slipIn(note.text, slip)) log.push(`slip  ${id} ${chapter}:${verse} ${note.author}: ${slip.row}`);
  });
  return out;
}
/** One book's chapters, mended; each file's new text, by its path. */
function book(id, readDir, log) {
  const files = new Map();
  for (const name of fs.readdirSync(path.join(NOTES, id)).sort((a, b) => parseInt(a) - parseInt(b))) {
    const file = path.join(NOTES, id, name), chapter = name.slice(0, -5), raw = fs.readFileSync(file, "utf8");
    const doc = JSON.parse(raw), from = path.join(readDir, "data", "bible", "commentary", id, name);
    const read = fs.existsSync(from) ? JSON.parse(fs.readFileSync(from, "utf8")) : {};
    const before = Object.fromEntries(Object.entries(doc).map(([v, list]) => [v, JSON.stringify(list.filter(catena))]));
    let passage = null; // St. Mark's notes stand at a passage's first verse and again at its last
    for (const verse of Object.keys(doc).sort((a, b) => a - b)) {
      if (read[verse]) passage = verse;
      else if (!doc[verse].some(catena)) continue;
      else if (id !== "mark" || !passage || before[verse] !== before[passage]) throw new Error(`${id} ${chapter}:${verse}: the reading has nothing there`);
      const kept = doc[verse].map((note) => (catena(note) ? bare(note) : note));
      kept.forEach((note, i) => note !== doc[verse][i] && log.push(`note  ${id} ${chapter}:${verse} ${note.author}: the editor's bracket out`));
      const list = worded(id, chapter, verse, kept, log), fresh = worded(id, chapter, passage, read[passage].map(bare));
      doc[verse] = mended(`${id} ${chapter}:${passage}`, list, fresh, read[verse] ? log : []);
    }
    for (const [b, c, verses, author, , now, field = "text"] of WORDS) {
      if (b !== id || c !== chapter) continue;
      for (const verse of verses) if (doc[verse].filter((n) => catena(n) && n.author === author && n[field].includes(now)).length !== 1) throw new Error(`${id} ${chapter}:${verse}: "${now}" stands in no note of ${author}, or in two`);
    }
    const all = Object.values(doc).flat().filter(catena);
    for (const slip of slipsOf(`${id} ${chapter}`)) if (all.some((n) => slipIn(n.text, slip)) || !all.some((n) => n.text.includes(slip.now))) throw new Error(`${id} ${chapter}: no note has "${slip.row}"`);
    for (const verse of Object.keys(read)) if (!doc[verse]) throw new Error(`${id} ${chapter}:${verse}: the app has no notes at a verse of the reading`);
    const text = JSON.stringify(doc, null, 2) + (raw.endsWith("\n") ? "\n" : "");
    if (text !== raw) files.set(file, text);
  }
  return files;
}

const args = process.argv.slice(2), at = args.indexOf("--read");
if (at < 0 || !args[at + 1]) throw new Error("Name the folder of a fresh reading: --read <folder>");
const log = [], files = new Map();
for (const id of ["matthew", "mark", "luke", "john"]) for (const [file, text] of book(id, path.resolve(args[at + 1]), log)) files.set(file, text);
for (const line of log) console.log(line);
const count = (kind) => log.filter((l) => l.startsWith(kind)).length;
console.log(`\n${count("cut ")} notes end sooner, ${count("head ")} lose what stood before their words, ${count("in ")} come in, ${count("out ")} leave, ${count("place ")} have their place mended, ${count("word ") + count("slip ")} words; ${files.size} files.`);
if (args.includes("--write")) {
  for (const [file, text] of files) fs.writeFileSync(file, text);
  console.log("Written.");
} else console.log("Nothing written. Add --write.");
