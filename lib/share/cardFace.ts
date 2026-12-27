import { HERITAGE_STEMS } from "@/lib/marketing/heritagePictures";

import type { Look, QuoteFace } from "./verseCard";

const LISTED: ReadonlySet<string> = new Set(HERITAGE_STEMS);

/**
 * A picture of a work held in Greece or Italy: the app shows it, and nothing that is sent out does
 * (lib/marketing/heritagePictures.ts). Known by its file's name, wherever it is asked from.
 */
export function staysInTheApp(src: string): boolean {
  const file = src.split(/[?#]/)[0].split("/").pop() ?? "";
  return LISTED.has(file.replace(/\.[a-z]+$/, ""));
}

/**
 * The face on a picture of words that a reader sends out: the one the app stands beside them, a saint's, a Desert
 * Father's or a council's, unless the heritage list has it, which no card may show. Then the picture the app carries
 * for when that one cannot be had, where it is free of the list; else none, and the card takes its form for no
 * portrait, the cross over the words. The app's own screens keep every face: this is asked where a card is drawn
 * (./drawVerseCard.ts, prepareQuote) and nowhere else.
 */
export function cardFace(face: QuoteFace | null | undefined): QuoteFace | null {
  if (!face) return null;
  const fallback = face.fallback && !staysInTheApp(face.fallback.src) ? face.fallback : null;
  if (!staysInTheApp(face.src)) return { ...face, fallback };
  return fallback ? { ...fallback, fallback: null } : null;
}

/** The first look a screen gives its words, a Father's portrait over his passage, unless the heritage list has it (components/share/PictureSheet.tsx). */
export function cardLead(lead: Look | undefined): Look | undefined {
  return lead && "src" in lead && staysInTheApp(lead.src) ? undefined : lead;
}
