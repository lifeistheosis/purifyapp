import { hintWords, type HintWord, type RememberStep } from "./schedule";

/**
 * Which of a verse's words Remember the verse leaves blank (1.8, the owner's
 * "a mix of A and B with a good design" of round 16): the longer words, one
 * from each stretch of the verse so the blanks are spread through it, and
 * always the same ones for the same verse. Nothing here is random, so the
 * card asks the same thing every day the verse comes back, until it is known.
 */

/** A word shorter than this is never blanked: "the", "and" and "him" are not what is remembered. */
export const MIN_BLANK_LETTERS = 4;
/** At most this many blanks, however long the verse. */
export const MAX_BLANKS = 6;

/** How many blanks a verse of `words` words has: about one in six, at least one. */
export function blankCount(words: number): number {
  return Math.max(1, Math.min(MAX_BLANKS, Math.round(words / 6)));
}

/** Its letters, not its marks or its punctuation. */
function letters(word: string): number {
  return (word.match(/\p{L}/gu) ?? []).length;
}

/**
 * The places, in a verse's words (hintWords), of the words to blank. The
 * verse is cut into blankCount stretches of the same length, and in each the
 * longest word of at least MIN_BLANK_LETTERS letters is blanked, the first
 * of two as long. A stretch with none has no blank, and a verse of short
 * words only still has one: its longest.
 */
export function blanksIn(words: readonly HintWord[]): number[] {
  const spoken = words.flatMap((w, i) => (w.word ? [i] : []));
  if (!spoken.length) return [];
  const parts = blankCount(spoken.length);
  const out: number[] = [];
  for (let part = 0; part < parts; part++) {
    const stretch = spoken.slice(Math.floor((part * spoken.length) / parts), Math.floor(((part + 1) * spoken.length) / parts));
    let best = -1;
    let most = MIN_BLANK_LETTERS - 1;
    for (const i of stretch) {
      const count = letters(words[i].word);
      if (count > most) {
        best = i;
        most = count;
      }
    }
    if (best >= 0) out.push(best);
  }
  if (!out.length) {
    let best = spoken[0];
    for (const i of spoken) if (letters(words[i].word) > letters(words[best].word)) best = i;
    out.push(best);
  }
  return out;
}

/** A verse's word as the card sets it, and whether it is one of the blanks. */
export type BlankedWord = HintWord & { blank: boolean };

/**
 * The places of the words a set names to blank (2.0, docs/plans/v2.0/learn-sets.md): each named
 * word in turn, the first after the one before it, so a word the line says twice is blanked where
 * the set means it. A named word the line does not hold is passed over. Matched without regard to
 * case, on the word without its punctuation.
 */
export function namedBlanks(words: readonly HintWord[], named: readonly string[]): number[] {
  const out: number[] = [];
  let from = 0;
  for (const n of named) {
    const want = n.toLocaleLowerCase("en");
    for (let i = from; i < words.length; i++) {
      if (words[i].word.toLocaleLowerCase("en") === want) {
        out.push(i);
        from = i + 1;
        break;
      }
    }
  }
  return out;
}

/** The verse as its words, each marked blank or not: the words a set names, or the card's own rule. */
export function blankedWords(text: string, named?: readonly string[]): BlankedWord[] {
  const words = hintWords(text);
  const picked = named?.length ? namedBlanks(words, named) : [];
  const blanks = new Set(picked.length ? picked : blanksIn(words));
  return words.map((w, i) => ({ ...w, blank: blanks.has(i) }));
}

/**
 * The verse as its words for a step (1.9): in the first, its longer words
 * blank (blankedWords); in the second and the third, every word blank, the
 * card giving each one's first letter in the second.
 */
export function stepWords(text: string, step: RememberStep, named?: readonly string[]): BlankedWord[] {
  if (step === 1) return blankedWords(text, named);
  return hintWords(text).map((w) => ({ ...w, blank: Boolean(w.word) }));
}

