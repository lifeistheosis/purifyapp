/**
 * The words of a work as a reader sees them, set as the house sets type (his word, 2026-11-29:
 * "some works seems to have parsing bugs (the dashes etc)"). Forty-one works came in from plain
 * text, where the printed dash was typed as two to five hyphens ("we have drawn out--choosing a
 * few points"): 2,015 of them. The files keep them: the chapter finders read an edition's
 * "Chapter I.--" (lib/saints/divisions.ts), and a reader's marks are kept against the text as
 * stored (lib/marks/anchor.ts, which finds a mark again by its words when the text changes). They
 * are set on the screen instead.
 *
 * - A Father's own words keep the dash his edition prints (scripts/mock-check.mjs allows it by name,
 *   as the other ninety-four works already show it).
 * - The house's words in a work (an editor's note, a heading, a chapter's summary, an editorial
 *   section) carry no dash (AGENTS.md; lib/saints/__tests__/houseDashes.test.ts): a dash after a
 *   full stop goes, and any other becomes a colon, as St Justin's chapter X takes one.
 */

const TYPED_DASH = /(?<!-)-{2,5}(?!-)/g;

/** A Father's words: the dash his edition prints, where the plain text typed hyphens. */
export function printedWords(text: string): string {
  return text.replace(TYPED_DASH, "—");
}

/** The house's words in a work: no dash; ".--" a full stop and a space, "--" a colon. */
export function houseWords(text: string): string {
  return text.replace(/\.\s*-{2,5}\s*/g, ". ").replace(/\s*-{2,5}\s*/g, ": ");
}
