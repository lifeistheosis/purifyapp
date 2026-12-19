/**
 * A verse's Hebrew as the reader shows it, word by word (2.1): split at spaces and after a maqaf. A word
 * counts where it has a letter or a figure once its points, accents and marks are set aside, the same
 * rule by which scripts/bibles/hebrew-strongs.mjs (appWords) numbers a verse, so the n-th counted word
 * here is the n-th number of its line. A sof pasuq or a paseq keeps to the word it follows and counts
 * with it; one standing alone counts as nothing. lib/bible/__tests__/hebrewWords.test.ts holds the two
 * to the same count on every verse.
 */
export type HebrewWord = { word: string; space: boolean; counted: boolean };

const MARKS = /[\u0591-\u05C7\u05BE()/\u200B-\u200D\u2060\s]/g;

export function hebrewWords(text: string): HebrewWord[] {
  const out: HebrewWord[] = [];
  for (const chunk of text.split(/\s+/)) {
    if (!chunk) continue;
    chunk.split(/(?<=\u05BE)/).forEach((part, i) => out.push({ word: part, space: i === 0, counted: part.replace(MARKS, "") !== "" }));
  }
  return out;
}
