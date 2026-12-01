// Ingest the chapters of St. Augustine's City of God, Books XV and XVI, that
// expound Genesis iv to l (NPNF I vol. 2, tr. M. Dods, 1887, public domain),
// into the Bible's commentary: Cain and Abel, the two lines, the ages before
// the Flood, the sons of God, the ark, Noah's sons, Babel, and Abraham, Isaac
// and Jacob. 2.0, his word of 2026-12-01: "fully max out the public
// commentaries in English that we can find for eastern orthodox canonical
// saints", and "Do all of it" the same day.
//
//   Source: https://www.ccel.org/ccel/schaff/npnf102/cache/npnf102.txt
//   Run from the project root: node scripts/ingest-augustine-city-of-god-genesis.mjs [--dry] [--list]
//
// Each chapter stands on the verse its title names (the episode it treats),
// in English numbering turned to the app's Greek; the editor's footnotes name
// the right verse only about half the time, so the map below was made from
// the titles and checked against them. Chapters on no one passage (the
// earthly city, the weakness of the saints, monstrous races, the antipodes,
// the three empires, the times after Moses) are not taken; nor are the
// chapters' titles. Nothing is reworded.

import { getText } from "./lib/npnf-homilies.mjs";
import { clean, paragraphsOf, splitFootnotes, toApp, writeNotes } from "./lib/fathers-fragments.mjs";

const SRC_URL = "https://www.ccel.org/ccel/schaff/npnf102/cache/npnf102.txt";
const DRY = process.argv.includes("--dry");
const LIST = process.argv.includes("--list");

/** Book, chapter: the verse of Genesis it treats (English numbering). */
const PLACES = {
  XV: {
    1: [4, 2], // the two lines of the human race: Cain and Abel
    2: [16, 15], // the children of the flesh and of the promise: Hagar's son
    3: [21, 2], // Sarah's barrenness made fruitful
    5: [4, 8], // the first city's founder, a fratricide
    7: [4, 6], // the cause of Cain's crime: "Why art thou wroth?"
    8: [4, 17], // why Cain built a city so early
    9: [5, 5], // the long life of the men before the Flood
    10: [5, 3], // their ages in the Hebrew and in the Seventy
    11: [5, 27], // Methuselah's age
    12: [5, 5], // those who do not believe men lived so long
    13: [5, 3], // whether to follow the Hebrew or the Seventy in the years
    14: [7, 11], // that their years were as long as ours
    15: [4, 1], // whether the first men abstained until so late
    16: [4, 17], // marriage between kin, before the law forbade it
    17: [4, 25], // the two fathers sprung from one: Cain and Seth
    18: [4, 26], // Abel, Seth and Enos, figures of Christ and the Church
    19: [5, 24], // Enoch's translation
    20: [4, 18], // Cain's line ending in the eighth generation
    21: [5, 1], // the genealogy taken up again from Adam
    22: [6, 2], // the sons of God taken by the daughters of men
    23: [6, 4], // whether angels fell in love with women; the giants
    24: [6, 3], // "My spirit shall not always strive with man"
    25: [6, 6], // the anger of God, which does not disturb His peace
    26: [6, 14], // the ark, a figure of Christ and the Church
    27: [6, 19], // the ark and the Flood, history and figure
  },
  XVI: {
    1: [9, 25], // from Noah to Abraham, any who lived after God
    2: [9, 21], // what the sons of Noah prefigured
    3: [10, 1], // the generations of the three sons of Noah
    4: [11, 1], // the diversity of languages and the founding of Babylon
    5: [11, 5], // God coming down to confound the languages
    6: [11, 7], // God's speaking to the angels: "Let us go down"
    7: [8, 19], // whether the remotest islands had their beasts from the ark
    10: [11, 10], // the genealogy of Shem
    11: [10, 25], // the first language, Hebrew, from Heber
    12: [11, 27], // the era of Abraham
    13: [11, 31], // Terah's leaving the Chaldeans
    14: [11, 32], // the years of Terah
    15: [12, 1], // Abraham's going out at God's command
    16: [12, 2], // the order and nature of the promises to Abraham
    18: [12, 7], // the land of Canaan promised again
    19: [12, 15], // Sarah's chastity kept in Egypt
    20: [13, 8], // the parting of Lot and Abraham
    21: [13, 14], // the third promise of the land
    22: [14, 18], // Abraham's victory, and Melchizedek's blessing
    23: [15, 5], // his seed as the stars
    24: [15, 9], // the sacrifice of the heifer of three years
    25: [16, 2], // Hagar, given by Sarah
    26: [17, 4], // a son promised of barren Sarah; the father of nations
    27: [17, 14], // the male not circumcised on the eighth day
    28: [17, 5], // the change of the names of Abraham and Sarah
    29: [18, 2], // the three men, or angels, at the oak of Mamre
    30: [19, 24], // Lot's deliverance and the fire on Sodom; Abimelech
    31: [21, 6], // Isaac, named for the laughter
    32: [22, 2], // Abraham's obedience in the offering of his son
    33: [24, 2], // Rebecca, whom Isaac took to wife
    34: [25, 1], // Abraham's marriage to Keturah
    35: [25, 23], // the answer about the twins in Rebecca's womb
    36: [26, 3], // the oracle and blessing given to Isaac
    37: [25, 27], // what was prefigured in Esau and Jacob
    38: [28, 12], // Jacob's going to Mesopotamia, and the ladder
    39: [32, 28], // why Jacob was also called Israel
    40: [46, 27], // Jacob going into Egypt with seventy-five souls
    41: [49, 8], // the blessing promised to Judah
    42: [48, 14], // the sons of Joseph, blessed with the hands crossed
  },
};

async function main() {
  const raw = await getText("npnf102.txt", SRC_URL);
  const out = [];
  for (const [book, next] of [["XV", "XVI"], ["XVI", "XVII"]]) {
    const a = raw.lastIndexOf(`   Book ${book}.\n`);
    const b = raw.indexOf(`   Book ${next}.\n`, a);
    if (a < 0 || b < 0) throw new Error(`Could not find Book ${book}.`);
    const chapters = [];
    for (const p of paragraphsOf(splitFootnotes(raw.slice(a, b)).text)) {
      const h = /^Chapter (\d+)\.--/.exec(p);
      if (h) chapters.push({ n: Number(h[1]), paras: [] });
      else chapters[chapters.length - 1]?.paras.push(p);
    }
    for (const c of chapters) {
      const at = PLACES[book][c.n];
      if (!at) continue;
      const ref = toApp({ book: "genesis", chapter: at[0], verse: at[1] });
      if (!ref) throw new Error(`Book ${book}, chapter ${c.n}: Genesis ${at[0]}:${at[1]} is not in the app.`);
      const text = c.paras.map(clean).filter(Boolean).join("\n\n");
      if (text) out.push({ ...ref, work: `The City of God, Book ${book}, ch. ${c.n}`, text });
    }
  }
  const expected = Object.keys(PLACES.XV).length + Object.keys(PLACES.XVI).length;
  if (out.length !== expected) throw new Error(`Expected ${expected} chapters, found ${out.length}.`);
  process.stdout.write(`Augustine, City of God on Genesis: ${out.length} notes (${out.map((n) => `${n.chapter}:${n.verse}`).join(", ")})\n`);
  if (LIST) for (const n of out) process.stdout.write(`  genesis ${n.chapter}:${n.verse} [${n.work}] (${n.text.length}) ${n.text.slice(0, 80)}\n`);
  if (DRY) return;
  const w = writeNotes(out, { author: "St. Augustine", citation: "NPNF1-02", workRoot: "The City of God" });
  process.stdout.write(`Wrote ${w.notes} notes, ${w.files} files changed.\n`);
}

await main();
