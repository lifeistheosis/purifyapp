import type { EraId, ThemeId, TraditionId } from "./catalog";
import type { Provenance } from "./provenance";
import type { Card } from "./select";

/**
 * What a book's own page (components/reading/BookFront.tsx) and About this book (components/reading/AboutBook.tsx) say of
 * it: one shape for a Father's work (lib/reading/cards.ts, bookPage) and a council's document, so both are drawn by the
 * same two components.
 */
export type Book = {
  /** Its card's key: the covers pack is laid by it (lib/reading/packedCovers.ts). */
  key: string;
  title: string;
  subtitle?: string;
  cover?: Card["cover"];
  /** "By" its author, "About" the saint a Life is about, the council itself, or no one: a work no one signed. */
  byline: Card["byline"] | "council";
  author: string | null;
  /** The page of the one it names. */
  authorHref: string | null;
  minutes: number;
  /** An excerpt, not the whole. */
  selections?: true;
  era?: EraId;
  traditions?: TraditionId[];
  /** The themes it speaks of, its own best ones first. */
  themes?: ThemeId[];
  /** What it is, in our words. */
  blurb?: string;
  /** Where its words come from: checked against an edition, or ours. */
  provenance?: Provenance | null;
  /** The edition a council's words are from. */
  edition?: string;
  /** Its first part's number: where Start reading opens. */
  first: number;
  /** How many chapters its contents list. */
  total: number;
  /** Read on one page: no part of it has a name of its own over its words. */
  one?: true;
};
