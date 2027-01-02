// Catena Aurea (the Golden Chain), compiled by St. Thomas Aquinas, in the
// Oxford translation published by J.G.F. and J. Rivington, London, 1842.
// Public domain by publication date.
//
// WHY THIS WORK. The commentary rail is built from NPNF, which is
// overwhelmingly Chrysostom and Augustine, and neither wrote on Mark or Luke.
// Mark therefore had no patristic commentary at all. The Catena is a per-verse
// chain of quotations from roughly eighty Fathers, which is the same shape as
// our own data: {verse: [{author, work, citation, text}]}.
//
// ATTRIBUTION, AND WHY THIS IS SAFE TO INGEST. A catena is a medieval
// compilation, and some of what it hands to a Father is not his. The 1842
// preface says so plainly: "Many of the passages ascribed to S. Chrysostom are
// not found in the works of that Father." Crucially, the edition marks those
// itself, printing "Pseudo-Chrys.", "Pseudo-Jerome", "Pseudo-Aug.". We preserve
// that marking exactly. A note attributed to Pseudo-Jerome is stored as
// Pseudo-Jerome and is never quietly promoted to Jerome.
//
// The `work` field always names the Catena rather than the Father's own book,
// so the chain of custody is visible to the reader: this is what the Golden
// Chain attributes to him, not a direct citation of his collected works.
//
// HOW A LEMMA IS FOUND, AND WHY IT IS NOT A REGEX. The first version of this
// script recognised a lemma by its shape, a line like "  19. And Joseph...".
// That shape is indistinguishable from ordinary numbered prose inside a
// Father's commentary. Mark's volume never does that mid-commentary; Matthew's
// does, and it produced a note anchored at Matthew 3:19, in a chapter with
// seventeen verses. A tighter regex would only be a better guess about
// typography, and would break on the next volume.
//
// So a lemma is not recognised, it is VERIFIED, against the Scripture we
// already ship. That matcher now lives in scripts/lib/lemma-verify.mjs, which
// carries the full argument and the calibration constants; this script is the
// volume-specific part. Mark remains its oracle: 679 of 679 lemmas verified,
// and data/bible/commentary/mark/ byte-identical.
//
// Commentary is never dropped: an unverified line folds into the preceding
// block, so the text survives and only its position stays conservative.
//
// Run from the project root:
//   node scripts/ingest-catena-aurea.mjs --book mark
//   node scripts/ingest-catena-aurea.mjs --book matthew
//   node scripts/ingest-catena-aurea.mjs --book luke     (2.0: volume III, 1843)
//   node scripts/ingest-catena-aurea.mjs --book john     (2.0: volume IV, 1845)
//
// CCEL holds only volumes I and II. Luke and John are read from the Dominican
// House of Studies' pages of the same Oxford translation (isidore.co), turned
// into CCEL's shape by scripts/lib/catena-html.mjs. On those two books the
// library already gives some Fathers' own whole commentaries (St John
// Chrysostom's homilies and St Augustine's tractates on John, St Cyril on Luke
// and on John), so the Golden Chain's extracts of those Fathers are left out
// there (`skipAuthors`): one Father's words on a verse once, not twice in two
// translations (his rule: each thing once on a screen).
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

import { apart, NOT_HIS, readHead } from "./lib/catena-heads.mjs";
import { catenaHtmlToText } from "./lib/catena-html.mjs";
import { righted } from "./lib/catena-slips.mjs";
import { createAlignmentReport, createLemmaVerifier } from "./lib/lemma-verify.mjs";

// Only saints the Orthodox Church venerates speak in the rail (lib/bible/commentaryVoices.ts).
const { inRail } = await import("../lib/bible/commentaryVoices.ts");

// Verse counts (KJV) are a backstop on the verifier: a note anchored past the
// end of its chapter proves something upstream is wrong. Once verification is
// in, this should never fire.
const MARK_VERSES = {
  1: 45, 2: 28, 3: 35, 4: 41, 5: 43, 6: 56, 7: 37, 8: 38,
  9: 50, 10: 52, 11: 33, 12: 44, 13: 37, 14: 72, 15: 47, 16: 20,
};
const MATTHEW_VERSES = {
  1: 25, 2: 23, 3: 17, 4: 25, 5: 48, 6: 34, 7: 29, 8: 34, 9: 38, 10: 42,
  11: 30, 12: 50, 13: 58, 14: 36, 15: 39, 16: 28, 17: 27, 18: 35, 19: 30,
  20: 34, 21: 46, 22: 46, 23: 39, 24: 51, 25: 46, 26: 75, 27: 66, 28: 20,
};

const LUKE_VERSES = {
  1: 80, 2: 52, 3: 38, 4: 44, 5: 39, 6: 49, 7: 50, 8: 56, 9: 62, 10: 42, 11: 54, 12: 59,
  13: 35, 14: 35, 15: 32, 16: 31, 17: 37, 18: 43, 19: 48, 20: 47, 21: 38, 22: 71, 23: 56, 24: 53,
};
const JOHN_VERSES = {
  1: 51, 2: 25, 3: 36, 4: 54, 5: 47, 6: 71, 7: 53, 8: 59, 9: 41, 10: 42, 11: 57,
  12: 50, 13: 38, 14: 31, 15: 27, 16: 33, 17: 26, 18: 40, 19: 42, 20: 31, 21: 25,
};

const VOLUMES = {
  mark: {
    id: "catena2",
    bookSlug: "mark",
    bookName: "Mark",
    chapters: 16,
    work: "Catena Aurea on Mark",
    verseCounts: MARK_VERSES,
  },
  matthew: {
    id: "catena1",
    bookSlug: "matthew",
    bookName: "Matthew",
    chapters: 28,
    work: "Catena Aurea on Matthew",
    verseCounts: MATTHEW_VERSES,
  },
  luke: {
    id: "isidore-luke",
    html: "https://isidore.co/aquinas/english/CALuke.htm",
    bookSlug: "luke",
    bookName: "Luke",
    chapters: 24,
    work: "Catena Aurea on Luke",
    verseCounts: LUKE_VERSES,
    citation: "Catena Aurea (Oxford, Rivington, 1843)",
    year: 1843,
    // St. Dionysius too (2.0): his own interpretation of xxii. 42-48 stands there from ANF 6 (scripts/ingest-ecclesiastes-fathers.mjs).
    skipAuthors: ["St. Cyril of Alexandria", "St. Dionysius of Alexandria"],
  },
  john: {
    id: "isidore-john",
    html: "https://isidore.co/aquinas/english/CAJohn.htm",
    bookSlug: "john",
    bookName: "John",
    chapters: 21,
    work: "Catena Aurea on John",
    verseCounts: JOHN_VERSES,
    citation: "Catena Aurea (Oxford, Rivington, 1845)",
    year: 1845,
    skipAuthors: ["St. John Chrysostom", "St. Augustine", "St. Cyril of Alexandria"],
  },
};

const CITATION = "Catena Aurea (Oxford, Rivington, 1842)";
const SOURCE_NOTE =
  "St. Thomas Aquinas, Catena Aurea, Oxford translation, J.G.F. and J. Rivington, London, 1842. Public domain. Attributions are those printed by the 1842 edition, including its own Pseudo- markings.";

// The speakers the 1842 volumes actually use, mapped onto the names the rest of
// the corpus uses. Pseudo- forms are deliberately distinct entries: they are a
// different claim about authorship, not a variant spelling.
const SPEAKERS = new Map(Object.entries({
  "Chrys": "St. John Chrysostom",
  "Chrysostom": "St. John Chrysostom",
  "Pseudo-Chrys": "Pseudo-Chrysostom",
  // The transcription misspells the Pseudo- prefix in three places. These are
  // real attributions, and leaving them unmapped folded their text into the
  // PREVIOUS Father's note, which is a misattribution rather than a gap.
  "Psuedo-Chrys": "Pseudo-Chrysostom",
  "Pseudo-Chyrs": "Pseudo-Chrysostom",
  "Pseudo-Augustine": "Pseudo-Augustine",
  "Origin": "Origen",
  "Aug": "St. Augustine",
  "Augustine": "St. Augustine",
  "Pseudo-Aug": "Pseudo-Augustine",
  "Jerome": "St. Jerome",
  "Hieron": "St. Jerome",
  "Pseudo-Jerome": "Pseudo-Jerome",
  "Bede": "St. Bede",
  "Theophylact": "Blessed Theophylact",
  // The transcription carries two obvious typos for Theophylact.
  "Theophlyact": "Blessed Theophylact",
  "Theophyact": "Blessed Theophylact",
  "Greg": "St. Gregory the Great",
  "Gregory": "St. Gregory the Great",
  "Greg. Nyss": "St. Gregory of Nyssa",
  "Greg. Naz": "St. Gregory the Theologian",
  "Gregory Nyss": "St. Gregory of Nyssa",
  "Basil": "St. Basil the Great",
  "Cyril": "St. Cyril of Alexandria",
  "Origen": "Origen",
  "Ambrose": "St. Ambrose",
  "Hilary": "St. Hilary of Poitiers",
  "Isidore": "St. Isidore of Seville", // on St. Matthew: his Synonyms; the other Isidore's letters are told apart below
  "Remig": "Remigius",
  "Rabanus": "Rabanus Maurus",
  // Matthew's volume leans on a wider bench than Mark's. Left unmapped these
  // folded into the preceding Father's note, which misattributes rather than
  // merely omits: 200 of them were Rabanus alone.
  "Raban": "Rabanus Maurus",
  "Cyprian": "St. Cyprian of Carthage",
  "Chrysol": "St. Peter Chrysologus",
  "Cassian": "St. John Cassian",
  "Haymo": "Haymo of Halberstadt",
  "Euseb": "Eusebius",
  "Eusebius": "Eusebius",
  "Theodotus": "Theodotus of Ancyra",
  "Damascenus": "St. John of Damascus",
  "Damas": "St. John of Damascus",
  "Hil": "St. Hilary of Poitiers",
  "Gennadius": "Gennadius",
  // Another transcription typo for Chrysostom, alongside the Pseudo- ones.
  "Chyrs": "St. John Chrysostom",
  // The last of Matthew's tail. One note each, but a folded note is attributed
  // to the wrong Father, so they are worth naming.
  "Pseudo-Dionysius": "Pseudo-Dionysius the Areopagite",
  "Psuedo-Aug": "Pseudo-Augustine",
  "Josephus": "Josephus",
  "Maximus": "St. Maximus the Confessor",
  // The bishop of Turin, whom the edition's list of authors on St. Matthew names and whose sermons its margins cite. He
  // stood under the Confessor's name until January 2, 2027.
  "MaximusTurin": "St. Maximus of Turin",
  "Faustus": "Faustus of Riez",
  "Ambrosiaster": "Ambrosiaster",
  "Isid": "St. Isidore of Seville",
  "Nemesius": "Nemesius of Emesa",
  "Severianus": "Severianus of Gabala",
  "Chrysologus": "St. Peter Chrysologus",
  "Titus": "Titus of Bostra",
  "Athanasius": "St. Athanasius the Great",
  "Damascene": "St. John of Damascus",
  "Leo": "St. Leo the Great",
  "Bagster": "Bagster",
  "Gloss": "The Gloss",
  "Glossa": "The Gloss",
  "Anselm": "Anselm",
  "Victor": "Victor of Antioch",
  "Euthymius": "Euthymius Zigabenus",
  "Nyssen": "St. Gregory of Nyssa",
  "Pseudo-Athanasius": "Pseudo-Athanasius",
  "Pseudo-Basil": "Pseudo-Basil",
  "Pseudo-Origen": "Pseudo-Origen",
  "Pseudo-Bede": "Pseudo-Bede",
  "Pseudo-Ambrose": "Pseudo-Ambrose",
  "Pseudo-Gregory": "Pseudo-Gregory",
  "Pseudo-Hilary": "Pseudo-Hilary",
  "Pseudo-Isidore": "Pseudo-Isidore",
  "Pseudo-Leo": "Pseudo-Leo",
  "Pseudo-Cyril": "Pseudo-Cyril",
  "Pseudo-Theophylact": "Pseudo-Theophylact",
  // The Luke and John pages' own labels (2.0, scripts/lib/catena-html.mjs).
  "GreekEx": "Greek Expositor",
  "Nazianzen": "St. Gregory the Theologian",
  "Pelusiot": "St. Isidore of Pelusium",
  "Epiphanius": "St. Epiphanius of Salamis",
  "Alcuin": "Alcuin of York",
  "Ephesus": "Acts of the Council of Ephesus",
  "ClementAlex": "Clement of Alexandria",
  "DionysiusAlex": "St. Dionysius of Alexandria",
  // Writers whose heads were not read before January 2, 2027, so that their words stood under the name before
  // (scripts/lib/catena-heads.mjs). On St. Matthew, Dionysius is the Areopagite.
  "Dionys": "Pseudo-Dionysius the Areopagite",
  "Dionysius": "Pseudo-Dionysius the Areopagite",
  "Damasc": "St. John of Damascus",
  "Paschasius": "Paschasius Radbertus",
  "Lanfranc": "Lanfranc of Canterbury",
  "Petrus Alfonsus": "Petrus Alfonsus",
  "Theod": "Theodotus or Theodoret (the edition does not say which)",
  "Council": "A council's acts",
  "Didymus": "Didymus the Blind",
  [NOT_HIS]: NOT_HIS,
}));

const args = process.argv.slice(2);
const bookArg = args[args.indexOf("--book") + 1];
const vol = VOLUMES[bookArg];
if (!vol) {
  console.error(`Usage: node scripts/ingest-catena-aurea.mjs --book <${Object.keys(VOLUMES).join("|")}>`);
  process.exit(1);
}

// The volume's own date and source: Luke (III) is 1843 and John (IV) 1845, read from isidore.co's pages.
const CITE = vol.citation ?? CITATION;
const SOURCE = vol.html
  ? `St. Thomas Aquinas, Catena Aurea, Oxford translation, J.G.F. and J. Rivington, London, ${vol.year}. Public domain. Read from the Dominican House of Studies' pages of it (${vol.html}). Attributions are those printed by the edition, including its own Pseudo- markings; on this book the extracts of ${vol.skipAuthors.join(", ")} are left out, whose own commentaries the library already gives.`
  : SOURCE_NOTE;

const CACHE = path.join(os.tmpdir(), "purify-catena");
fs.mkdirSync(CACHE, { recursive: true });

async function load(id) {
  const file = path.join(CACHE, `${id}.txt`);
  if (fs.existsSync(file)) return fs.readFileSync(file, "utf8");
  if (vol.html) {
    process.stdout.write(`fetching ${vol.html} ... `);
    const res = await fetch(vol.html);
    if (!res.ok) throw new Error(`${vol.html} -> ${res.status}`);
    const text = catenaHtmlToText(await res.text());
    fs.writeFileSync(file, text, "utf8");
    console.log(`${(text.length / 1024) | 0} KB as text`);
    return text;
  }
  const url = `https://www.ccel.org/ccel/aquinas/${id}/cache/${id}.txt`;
  process.stdout.write(`fetching ${url} ... `);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url} -> ${res.status}`);
  const text = await res.text();
  fs.writeFileSync(file, text, "utf8");
  console.log(`${(text.length / 1024) | 0} KB`);
  return text;
}

// The matcher, and the running tally that becomes the review file.
const VERIFIER = createLemmaVerifier(vol.bookSlug);
const REPORT = createAlignmentReport({
  label: `${vol.work}: lemma alignment`,
  command: `node scripts/ingest-catena-aurea.mjs --book ${bookArg}`,
  source: SOURCE,
});

let raw = await load(vol.id);

// CCEL appends its endnote index after the work: numbered lines of
// "file:///ccel/..." links. They are shaped exactly like lemmas, and the
// verifier correctly refuses every one of them, but they are not part of the
// text and should not be counted against the match rate. Cut them.
const indexAt = raw.search(/^[ \t]*\d{1,4}\.\s+file:\/\//m);
if (indexAt !== -1) raw = raw.slice(0, indexAt);
// Its indexes of Scripture and of pages stand before those, under this word, and were read as St. Mark's last note.
const indexes = raw.search(/^[ \t]*Indexes[ \t]*$/m);
if (indexes !== -1) raw = raw.slice(0, indexes);
// The page's own slips: a heading that shows its tag, and three words with a figure in place of a letter.
raw = raw.replace(/^Chapter \d+&lt;\.h2&gt;[ \t]*$/gm, "").replace(/\b(indu|b|g)1(gence|ind|uttony)\b/g, "$1l$2");
// Mark 6:29. In the book St. Bede's note opens with the verse, "BEDE; There follows, And when his disciples heard of it"; the
// page set his name one sentence late, and the verse stood at the end of St. Gregory's note.
raw = raw.replace(/(There follows: "And when his disciples heard of it,[^"]{20,120}")\s+Bede: (?=Josephus relates)/, "Bede: $1 ");

// ---- Chapter anchors --------------------------------------------------------
// Headings that exist carry their own number, so they are anchors rather than a
// running count. Missing ones are recovered by the verifier below.
const marks = [...raw.matchAll(/^[ \t]*Chapter (\d+)[ \t]*$/gm)];
if (!marks.length) throw new Error(`no chapter headings found in ${vol.id}`);

const missing = [];
for (let n = 1; n <= vol.chapters; n++) {
  if (!marks.some((m) => Number(m[1]) === n)) missing.push(n);
}
if (missing.length) {
  console.log(
    `${vol.bookName}: no heading for chapter ${missing.join(", ")}; recovering those from the text.`,
  );
}

const regions = [];
if (Number(marks[0][1]) !== 1) regions.push({ chapter: 1, body: raw.slice(0, marks[0].index) });
for (let i = 0; i < marks.length; i++) {
  regions.push({
    chapter: Number(marks[i][1]),
    body: raw.slice(
      marks[i].index + marks[i][0].length,
      i + 1 < marks.length ? marks[i + 1].index : raw.length,
    ),
  });
}

const RULE = /_{20,}/;

/**
 * The writer where the edition's bare name would say another: [the name it prints, the writer, which extract].
 * @type {ReadonlyArray<readonly [string, string, (head: { place: string, words: string }) => boolean]>}
 */
const TOLD_APART = [
  // Two sermons of the bishop of Turin: on the Baptist's birth (Matthew 3:1), and "in Serm. Nativ. 4" in the margin of Luke 2:8 (vol. III, p. 70).
  ["Maximus", "MaximusTurin", ({ place, words }) => /Joan\. Bap\. nat/.test(place) || /^But if perhaps the swaddling clothes are mean/.test(words)],
  // "Hieron. vol. xi. 92. De Assumpt." in the margin of Luke 1:27 and 28 (pp. 25 and 27): the letter on the Assumption, written in St. Jerome's name long after him.
  ["Jerome", "Pseudo-Jerome", ({ words }) => /^And rightly an angel is sent to the virgin|^And it is well said, Full of grace/.test(words)],
  // The letters are St. Isidore of Pelusium's.
  ["Isidore", "Pelusiot", ({ place }) => /^Epist\./.test(place)],
];
const writer = (head) => TOLD_APART.find(([name, , is]) => name === head.name && is(head))?.[1] ?? head.name;

function paragraphs(block) {
  return block
    .split(/\n\s*\n/)
    .map((p) => p.replace(RULE, " ").replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .flatMap(apart);
}

let noteCount = 0;
let skippedCount = 0;
let blockCount = 0;
const out = new Map(); // chapter -> { verse -> notes[] }

for (const region of regions) {
  const lines = region.body.split("\n");
  const blocks = [];
  let pending = null;
  let chapter = region.chapter;
  let state = "lemma";

  for (const line of lines) {
    const cand = /^[ \t]{2,}(\d{1,3})\.\s+(\S.*)$/.exec(line);
    if (cand) {
      const n = Number(cand[1]);
      const quoted = cand[2];
      // Verify against this chapter first, then against the next: a candidate
      // that matches the next chapter is where a missing heading belongs.
      const check = VERIFIER.verifyAnchor(quoted, n, chapter);
      if (check.ok) {
        REPORT.pass();
        if (check.chapter !== chapter) chapter = check.chapter;
        if (state === "notes") {
          if (pending) blocks.push(pending);
          pending = null;
        }
        state = "lemma";
        if (!pending) pending = { verse: n, chapter, buf: [] };
        continue;
      }
      // Not the verse it claims to be: ordinary prose. Fall through so it is
      // kept as commentary rather than dropped or turned into an anchor.
      REPORT.fail({ chapter, n, hit: check.score.toFixed(2), quoted: quoted.slice(0, 72) });
    }
    if (RULE.test(line)) {
      state = "notes";
      continue;
    }
    if (state === "notes" && pending) pending.buf.push(line);
  }
  if (pending) blocks.push(pending);

  for (const b of blocks) {
    blockCount++;
    const notes = [];
    // A Father left out on this book (vol.skipAuthors), or a voice the Church
    // does not venerate as a saint (inRail), takes his following paragraphs with him.
    let skipping = false;
    for (const p of paragraphs(b.buf.join("\n"))) {
      const head = readHead(p);
      if (head) {
        const mapped = SPEAKERS.get(writer(head));
        if (mapped === undefined) {
          REPORT.unnamedLabel(head.name);
          if (notes.length && !skipping) notes[notes.length - 1].text += " " + p;
          continue;
        }
        skipping = Boolean(vol.skipAuthors?.includes(mapped)) || !inRail(mapped);
        if (skipping) {
          skippedCount++;
          continue;
        }
        notes.push({
          author: mapped,
          work: head.place ? `${vol.work} (${head.place})` : vol.work,
          citation: CITE,
          text: head.words,
        });
      } else if (notes.length && !skipping) {
        notes[notes.length - 1].text += " " + p;
      }
    }
    // A head alone in its paragraph: its words began in the next. And the page's small slips, put right by the book.
    for (const n of notes) n.text = righted(n.text.trim(), `${vol.bookSlug} ${b.chapter}`);
    if (!notes.length) continue;
    const ch = out.get(b.chapter) ?? {};
    const key = String(b.verse);
    ch[key] = (ch[key] ?? []).concat(notes);
    out.set(b.chapter, ch);
    noteCount += notes.length;
  }
}

// ---- Prove it ---------------------------------------------------------------
REPORT.print({ explain: args.includes("--explain") });
// Written before the gates below, so the evidence exists when one of them fires.
const REVIEW = REPORT.writeReview(`catena-aurea-${vol.bookSlug}`);
if (REPORT.belowFloor()) {
  throw new Error(
    `only ${(REPORT.rate() * 100).toFixed(1)}% of lemma candidates verify. That is a broken matcher, not messy data.`,
  );
}

const absent = [];
for (let n = 1; n <= vol.chapters; n++) if (!out.has(n)) absent.push(n);
if (absent.length) throw new Error(`${vol.bookName}: nothing landed in chapter ${absent.join(", ")}.`);

for (const [ch, verses] of out) {
  if (ch > vol.chapters) throw new Error(`${vol.bookName}: parsed chapter ${ch}, book has ${vol.chapters}.`);
  const max = Math.max(...Object.keys(verses).map(Number));
  const limit = vol.verseCounts[ch];
  if (limit && max > limit) {
    throw new Error(`${vol.bookName} ${ch}: note anchored at verse ${max}, chapter has ${limit}.`);
  }
}

const unnamed = REPORT.unnamedEntries();
if (unnamed.length) {
  console.log(`Unrecognised speaker labels (folded into the previous note, never written as authors):`);
  unnamed.slice(0, 12).forEach(([l, n]) => console.log(`  ${String(n).padStart(4)}  ${l}`));
}

// ---- Merge, never clobber ---------------------------------------------------
const DIR = path.join("data", "bible", "commentary", vol.bookSlug);
fs.mkdirSync(DIR, { recursive: true });

let kept = 0;
for (const [chapter, byVerse] of out) {
  const file = path.join(DIR, `${chapter}.json`);
  const existing = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {};
  for (const verse of Object.keys(byVerse)) {
    const others = (existing[verse] ?? []).filter((n) => n.citation !== CITE);
    kept += others.length;
    existing[verse] = others.concat(byVerse[verse]);
  }
  const ordered = {};
  for (const k of Object.keys(existing).sort((a, b) => Number(a) - Number(b))) ordered[k] = existing[k];
  fs.writeFileSync(file, JSON.stringify(ordered, null, 2) + "\n", "utf8");
}

console.log(
  `${vol.bookName}: ${blockCount} blocks -> ${noteCount} notes across ${out.size} chapters. ` +
    `Other sources preserved: ${kept}.`,
);
console.log(`review: ${REVIEW}`);
if (skippedCount) console.log(`Left out on this book (their own commentaries are in the library): ${skippedCount} extracts.`);
console.log(SOURCE);
