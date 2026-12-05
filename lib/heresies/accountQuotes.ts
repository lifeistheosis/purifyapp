import "server-only";

import type { Cite } from "@/lib/citations/cite";

import { allHeresyFiles } from "./load";

/**
 * The quotations inside a heresy's claim and the Church's response as they
 * are written (1.8): each one's words, and where they stand. The page
 * numbers each where it stands and lists it under the two
 * (app/(app)/heresies/[slug]/page.tsx). Held by
 * lib/citations/__tests__/quotes.test.ts. A party's name in quotation marks
 * ("Spirit-fighters", "Three Chapters") is a term, not a quotation.
 * From 2.0 they stand in each heresy's file (`quotes`, data/heresies).
 */
export const HERESY_QUOTES: Readonly<Record<string, readonly { words: string; cite: Cite }[]>> = Object.fromEntries(
  allHeresyFiles()
    .filter((f) => f.quotes?.length)
    .map((f) => [f.slug, f.quotes!]),
);

/**
 * Quotations a heresy's page gave with no public-domain text behind them,
 * said in our own words instead, without quotation marks, on the owner's
 * word of 2026-10-18, and kept with where we looked (`hiddenQuotes`). Never shown.
 */
export const HIDDEN_HERESY_QUOTES: Readonly<Record<string, readonly { words: string; cite: Cite }[]>> = Object.fromEntries(
  allHeresyFiles()
    .filter((f) => f.hiddenQuotes?.length)
    .map((f) => [f.slug, f.hiddenQuotes!]),
);
