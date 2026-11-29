// The Greek beside the World English Bible (2.0; his word of 2026-11-29: "add
// interlinear greek to the WEB bible version (OT and NT)"; the plan and its
// measures are docs/plans/v2.0/web-interlinear.md).
//
// The WEB is a Bible a reader downloads (lib/bible/downloads/), numbered as its
// edition numbers it. The Greek beside it is the Greek the app already carries
// for its own English (app/bible-data/interlinear): Nestle's New Testament of
// 1904, and the Septuagint beside the Old. So the WEB's Greek is not a second
// copy of the Greek but a list of places: where each verse of a WEB chapter
// stands in the app's numbering, so the reader reads that verse's Greek from
// the app's own file. scripts/bibles/web-greek.mjs writes the list
// (data/bible/web-greek/<book>.json), app/bible-data/web-greek serves it, and
// lib/bible/__tests__/webGreek.test.ts holds it to its sources.
//
// A chapter has its places only when every one of its verses stands, one for
// one, at a verse of the app whose chapter has its Greek beside it: a whole
// chapter or none, so no page shows the Greek beside some verses and not
// others for want of a pairing. A chapter without places shows the note the
// app's English shows where its Greek is numbered apart. A verse the Greek
// itself leaves out (Nestle has no Matthew 17:21) stands without Greek, as it
// does beside the KJV.
//
// In the New Testament the WEB's words are also linked to the Greek, one link
// per word as the page draws them (webWordParts): the Strong's number of the
// Greek word a word renders, or 0. A link is made only where two sources
// agree on it, and only for words that carry meaning, never for the small
// words (FUNCTION_WORDS) a Greek sentence does not hold one for one; the
// script says how, and a recorded check of 300 links by hand is its bar
// (data/bible/web-greek/check.json). The Old Testament has no links: the WEB
// translates the Hebrew there, and its words cannot be linked to Greek ones.
//
// Pure: no React, no window, no node.

/** A run of a chapter's verses: [first WEB verse, last WEB verse, the app's chapter, the app's first verse]. */
export type WebGreekRun = [number, number, number, number];

export type WebGreekChapter = {
  /** Where each verse of the chapter stands in the app's numbering, as runs, one for one. */
  at: WebGreekRun[];
  /** The New Testament: each verse's words (webWords), each the Strong's number it renders or 0. */
  links?: Record<string, number[]>;
};

/** One book's places, as its file holds them. Chapters are the WEB's own. */
export type WebGreekBook = {
  bible: "en-web";
  book: string;
  chapters: Record<string, WebGreekChapter>;
};

// A word as the page draws it: a run of letters and marks up to a space, or up
// to and with a dash where the WEB sets a dash between two words with no space
// ("sins”—he said", Mark 2:10), so each of the two can be linked.
const WORD = /[^\s—]*—|[^\s—]+/g;

/**
 * The verse's words as the page draws them, each with the spaces after it:
 * joined, word and after, they are the verse exactly, so drawing the words
 * changes nothing in the text.
 */
export function webWordParts(text: string): { word: string; after: string }[] {
  const parts: { word: string; after: string }[] = [];
  let last = 0;
  for (const m of text.matchAll(WORD)) {
    const at = m.index ?? 0;
    if (parts.length) parts[parts.length - 1].after = text.slice(last, at);
    else if (at > 0) parts.push({ word: "", after: text.slice(0, at) });
    parts.push({ word: m[0], after: "" });
    last = at + m[0].length;
  }
  if (parts.length) parts[parts.length - 1].after = text.slice(last);
  else if (text) parts.push({ word: "", after: text });
  return parts;
}

/** The verse's words as the page draws them: one link each. */
export function webWords(text: string): string[] {
  return webWordParts(text).map((p) => p.word);
}

/** A word's letters and numbers, lower case: how two editions' words are compared. */
export function normWord(w: string): string {
  return w.replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();
}

/**
 * The small words that get no link: articles, pronouns, the common
 * prepositions, conjunctions and helping verbs. Greek folds most of them into
 * its endings or uses them otherwise, and the WEB's own numbers are most
 * often wrong on them ("the" numbered as καί 5,257 times, measured
 * 2026-11-29), so a link on one would more often mislead than help.
 */
export const FUNCTION_WORDS: ReadonlySet<string> = new Set(
  (
    "the a an of to and in that he for is was with his it not by be as on they but from which unto you your him them " +
    "have i we this all are were who shall there their what will had has my me our us so when then if or into upon also " +
    "no at she her its yet do does did am been being would could should may might must let than these those over " +
    "through out up down off about after before even though although"
  ).split(" "),
);

/**
 * Greek words no word of the WEB is linked to: καί, the article, εἰς and ἐν.
 * A word that carries meaning does not render one of them, and both sources
 * put them where they do not belong (the KJV's own tags have "snare" as εἰς at
 * Romans 11:9 and "men" as καί at 1 Thessalonians 3:12); in the check of 300
 * links by hand (2026-11-29) four of the ten wrong links were to these.
 */
export const UNLINKED_NUMBERS: ReadonlySet<number> = new Set([2532, 3588, 1519, 1722]);

/**
 * A verse's links with every number left out whose English and Greek do not
 * stand the same number of times. The reader finds a word's Greek by order:
 * the second English run with a number is the second Greek word with it
 * (lib/bible/wordAlign.ts). Where the English has that number more or fewer
 * times than the Greek, the order cannot say which Greek word is meant, and a
 * word with no sure partner gets none.
 */
export function evenLinks(links: readonly number[], greekNumbers: readonly (string | undefined)[]): number[] {
  const greek = new Map<number, number>();
  for (const s of greekNumbers) if (s) greek.set(Number(s), (greek.get(Number(s)) ?? 0) + 1);
  const runs = new Map<number, number>();
  links.forEach((s, i) => {
    if (s && links[i - 1] !== s) runs.set(s, (runs.get(s) ?? 0) + 1);
  });
  return links.map((s) => (s && runs.get(s) === greek.get(s) ? s : 0));
}

/** Where a WEB verse stands in the app's numbering, [chapter, verse], or null. */
export function appVerseOf(chapter: WebGreekChapter, webVerse: number): [number, number] | null {
  for (const [first, last, appChapter, appFirst] of chapter.at) {
    if (webVerse >= first && webVerse <= last) return [appChapter, appFirst + (webVerse - first)];
  }
  return null;
}

/** The app's chapters a WEB chapter's verses stand in: the files its Greek is read from. */
export function appChaptersOf(chapter: WebGreekChapter): number[] {
  return [...new Set(chapter.at.map((run) => run[2]))].sort((a, b) => a - b);
}
