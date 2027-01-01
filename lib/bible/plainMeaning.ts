import type { StrongsEntry } from "./strongs";

/**
 * A Greek word's plain meaning, the first thing its card says (N60, his Yes of 2027-01-01): one line of
 * John Jeffrey Dodson's Greek-English Lexicon, with Strong's entry whole under it. The line comes with the
 * entry, in the one lexicon the card already fetches (lib/bible/strongs.ts, strongsAll).
 *
 * A short line says one thing, and some verses say more. There the card shows Strong's alone, as it did
 * before: the words whose line misleads wherever they stand are left out of the lexicon
 * (scripts/bibles/dodson.mjs, LEFT_OUT), and the verses are here.
 */

/**
 * The Word, and the Spirit: a verse that writes the name with a capital says who He is, and "a word, speech"
 * or "wind, breath, spirit" does not. Held by the verse's own words, in either English Bible; where the two
 * differ (4151 below), both hold back.
 */
const NAMED: Readonly<Record<string, RegExp>> = {
  "3056": /\bWord\b/,
  "4151": /\b(?:Spirits?|Ghost)\b/,
};

/** A word that is sound elsewhere, and the verses where it is not: "john 1:1", by the Greek's own numbers. */
export const APART: Readonly<Record<string, readonly string[]>> = {
  // "A brother", "a sister": the Lord's brethren. Strong's has "near or remote".
  "79": ["matthew 12:50", "matthew 13:56", "mark 3:32", "mark 3:35", "mark 6:3"],
  "80": [
    "matthew 12:46", "matthew 12:47", "matthew 12:48", "matthew 12:49", "matthew 12:50", "matthew 13:55",
    "mark 3:31", "mark 3:32", "mark 3:33", "mark 3:34", "mark 3:35", "mark 6:3",
    "luke 8:19", "luke 8:20", "luke 8:21", "john 2:12", "john 7:3", "john 7:5", "john 7:10",
    "acts 1:14", "1-corinthians 9:5", "galatians 1:19",
  ],
  // "I seize, snatch, obtain by robbery": caught up by the Spirit, to Paradise, to meet the Lord.
  "726": ["acts 8:39", "2-corinthians 12:2", "2-corinthians 12:4", "1-thessalonians 4:17", "revelation 12:5"],
  // "Eating, food, a meal, rust": His flesh, which is meat indeed.
  "1035": ["john 6:55"],
  // "I wait at table", "a waiter, servant": the deacons of the Church, and Phebe of Cenchrea.
  "1247": ["1-timothy 3:10", "1-timothy 3:13"],
  "1249": ["romans 16:1", "philippians 1:1", "1-timothy 3:8", "1-timothy 3:12"],
  // "I make less, make inferior": Jesus, made a little lower than the angels.
  "1642": ["hebrews 2:7", "hebrews 2:9"],
  // "I journey out": the Spirit, who proceedeth from the Father.
  "1607": ["john 15:26"],
  // "I approach, overtake, attack": the Holy Ghost, come upon the Virgin and on the apostles.
  "1904": ["luke 1:35", "acts 1:8"],
  // "Covet, lust after", "inordinate desire, lust": with desire the Lord desired to eat the Passover with them.
  "1937": ["luke 22:15"],
  "1939": ["luke 22:15"],
  // "Visitation of judgment, oversight": the office of a bishop.
  "1984": ["acts 1:20", "1-timothy 3:1"],
  // "I empty, deprive of content, make unreal", "form, shape, outward appearance", "fashion, habit, form,
  // appearance": the Son, in the form of God, who took the form of a servant.
  "2758": ["philippians 2:7"],
  "3444": ["philippians 2:6", "philippians 2:7"],
  "4976": ["philippians 2:7"],
  // "I lay hold of, obtain": whose soever sins the apostles retain.
  "2902": ["john 20:23"],
  // "A sorcerer, magician, wizard": the wise men from the east.
  "3097": ["matthew 2:1", "matthew 2:7", "matthew 2:16"],
  // "A staff, cross, anything made of wood": a green tree, and the tree of life.
  "3586": ["luke 23:31", "revelation 2:7", "revelation 22:2", "revelation 22:14", "revelation 22:19"],
  // "I make wise": the fables "cunningly devised".
  "4679": ["2-peter 1:16"],
  // "A figure, model, type": the print of the nails.
  "5179": ["john 20:25"],
  // "Assurance, substance, reality": the Father's person.
  "5287": ["hebrews 1:3"],
  // "I favor, bestow freely on": the Annunciation.
  "5487": ["luke 1:28"],
  // "I choose by vote": the ordaining of the elders.
  "5500": ["acts 14:23"],
  // "I warn, am publicly called": revealed to Simeon by the Holy Ghost.
  "5537": ["luke 2:26"],
  // The Spirit, where the World English names Him and the King James does not, and the four where it is the other way.
  "4151": [
    "matthew 12:18", "matthew 22:43", "luke 10:21", "acts 6:10", "acts 11:28", "acts 19:21", "acts 20:22", "romans 1:4",
    "romans 8:6", "1-corinthians 2:12", "1-corinthians 14:2", "2-corinthians 3:6", "2-corinthians 3:8", "philippians 3:3",
    "james 4:5", "1-peter 4:14", "1-john 5:8", "revelation 4:2", "revelation 17:3", "revelation 19:10", "revelation 21:10",
    "john 4:24", "romans 8:10", "1-timothy 3:16", "revelation 11:11",
  ],
};

/**
 * The line the card says first, or null where it says Strong's alone. `at` is the verse's place ("john 1:1"),
 * `words` the verse as the reader has it before them.
 */
export function plainMeaning(
  entry: StrongsEntry | null | undefined,
  number: string | undefined,
  at: string,
  words: string,
): string | null {
  if (!entry?.p || !number) return null;
  if (NAMED[number]?.test(words) || APART[number]?.includes(at)) return null;
  return entry.p;
}

/** Whether Strong's whole entry is the plain line again ("a month", "two"): the card says it once. */
export function sayTheSame(plain: string, definition: string): boolean {
  const bare = (s: string) => s.toLowerCase().replace(/[^a-z]+/g, " ").replace(/\b(?:an?|the|i|to)\b/g, " ").split(/\s+/).filter(Boolean).join(" ");
  return bare(plain) === bare(definition);
}
