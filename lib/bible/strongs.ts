import "server-only";
import lexicon from "./strongs-greek.json";
import hebrewLexicon from "./strongs-hebrew.json";
import plainLexicon from "./dodson-greek.json";

/**
 * Strong's Greek lexicon, slimmed to lemma, transliteration, and a short
 * definition. Source: Open Scriptures (CC-BY-SA, derived from Strong's 1890).
 *
 * Keys are like "G25", "G3056". The "G" prefix is included so we can
 * disambiguate Greek from Hebrew Strong's numbers later.
 */
export type StrongsEntry = {
 /** Lemma (dictionary form). */
 l: string;
 /** Transliteration with stress marks. */
 t: string;
 /** Definition (concise). */
 d: string;
 /** The plain meaning in a few words, Dodson's (the Greek alone, and not every word: lib/bible/plainMeaning.ts). */
 p?: string;
};

const LEX = lexicon as unknown as Record<string, StrongsEntry>;
/** Dodson's Greek-English Lexicon (public domain; scripts/bibles/dodson.mjs writes it), by the bare number. */
const PLAIN = plainLexicon as unknown as Record<string, string>;

/** Look up a Strong's entry by raw number ("25") or full key ("G25"). */
export function strongs(idOrNum: string): StrongsEntry | null {
 if (!idOrNum) return null;
 const key = idOrNum.startsWith("G") ? idOrNum : `G${idOrNum}`;
 return LEX[key] ?? null;
}

/**
 * The whole lexicon keyed by the bare number a token carries ("25", not
 * "G25"): the one file every chapter's Greek reads from
 * (app/bible-data/strongs.json), in place of a cut-down copy per chapter.
 * Each word's plain meaning goes with it, so its card fetches nothing more for it.
 */
export function strongsAll(): Record<string, StrongsEntry> {
  const out: Record<string, StrongsEntry> = {};
  for (const [key, entry] of Object.entries(LEX)) {
    const n = key.startsWith("G") ? key.slice(1) : key;
    out[n] = PLAIN[n] ? { ...entry, p: PLAIN[n] } : entry;
  }
  return out;
}

/**
 * Resolve a list of token Strong's numbers into a map keyed by the raw
 * number (no "G" prefix), suitable for shipping to a client component.
 */
export function strongsMap(nums: string[]): Record<string, StrongsEntry> {
 const out: Record<string, StrongsEntry> = {};
 for (const n of nums) {
 const e = strongs(n);
 if (e) out[n] = e;
 }
 return out;
}

/**
 * Strong's 1890 Hebrew dictionary (public domain), keyed "H430", the word, its sound and his definition
 * (2.1; scripts/bibles/hebrew-strongs.mjs writes it from Open Scriptures' markup, his own words alone).
 * One file the reader fetches the first time a Hebrew word is tapped (app/bible-data/strongs-hebrew.json).
 */
export function strongsHebrewAll(): Record<string, StrongsEntry> {
  return hebrewLexicon as unknown as Record<string, StrongsEntry>;
}
