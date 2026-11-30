// Multi-reference parser for the Bible search bar.
//
// Splits a user's query like:
//   "1 Tim 2:5, Prov 8:7, John 2:21"
//   "John 3:16-18; Psalm 23"
// into a list of concrete `SearchHit`s — one per resolvable segment.
//
// Single-reference inputs (no comma or semicolon) return an empty array
// here; those continue to flow through the existing single-result
// path in BibleSearch. Multi-mode is opt-in by punctuation.
//
// Hidden v10.0 setup: this parser is the reuse target for the Catena
// framework — every "show me all the Father commentary on these
// verses" query will route through the same normalization.

import { searchBible, type SearchHit } from "./books";

/**
 * A single parsed Bible reference. Narrower than `SearchHit` because we
 * drop bare-book hits before returning — every entry has a chapter
 * (and possibly verse / range). Lets the result page index `.chapter`
 * without further narrowing.
 */
export type Reference = Exclude<SearchHit, { kind: "book" }>;

/**
 * Where a reference opens. The reader scrolls to `#v16` and lights a whole
 * range for `#v14-26`. One function, because the Bible's search bar and the
 * app-wide search both build these and must not drift apart.
 */
export function referenceHref(ref: Reference): string {
  const chapter = `/bible/${ref.book.slug}/${ref.chapter}`;
  if (ref.kind === "verse") return `${chapter}#v${ref.verse}`;
  if (ref.kind === "range") return `${chapter}#v${ref.verseFrom}-${ref.verseTo}`;
  return chapter;
}

/**
 * Where a written reference opens, for a link that names one ("John 15:26",
 * "Mark 16:9-20", "John 14:16, 26"): the verse, the range or the chapter the
 * search opens for the same words, several on the references' page, a book
 * at its start, and the Bible's books only when the words name nothing.
 *
 * The theology and apologetics pages link their Scripture this way (2.0, his
 * report of 2026-11-30: a cross-reference on the Filioque opened the Bible's
 * books, not the verse). They linked to "/bible?q=", an address the Bible's
 * page does not read; components/bible/BibleQueryJump.tsx now sends an old
 * link of that kind on to where this one goes.
 */
export function scriptureHref(words: string): string {
  const query = words.trim();
  if (!query) return "/bible";
  if (isMultiReferenceQuery(query)) {
    return parseReferences(query).length > 0 ? `/bible/multi?q=${encodeURIComponent(query)}` : "/bible";
  }
  const hit = searchBible(query, 1)[0];
  if (!hit) return "/bible";
  return hit.kind === "book" ? `/bible/${hit.book.slug}` : referenceHref(hit);
}

/**
 * Detect whether a query is intended as a multi-reference query.
 * The contract is simple: a comma or semicolon separator means the user
 * is asking for multiple things at once. We do NOT try to be clever
 * about whitespace alone — "John 1 John 2" should fail loudly, not
 * silently expand.
 */
export function isMultiReferenceQuery(input: string): boolean {
  return /[,;]/.test(input);
}

/**
 * Parse a multi-reference query into the list of hits the result page
 * will render.
 *
 * `localBooks` is each book's name in the reader's language, by slug
 * (lib/bible/books.ts, localBookNames), so a list typed the way the
 * reader's own Bible prints it resolves as the English one does.
 *
 * Behaviour:
 * - Splits on `,` or `;` (whitespace around is ignored).
 * - For each segment, runs the existing `searchBible` and keeps the
 *   top hit IF it resolved past a bare book (i.e. verse / range /
 *   chapter). Bare-book hits mean the segment was ambiguous, so we
 *   drop them rather than route the user to chapter 1 of something
 *   they didn't actually ask for.
 * - Returns an empty array for single-reference inputs (no separator).
 * - Returns whatever subset of segments resolved; the result page
 *   shows unresolved segments as a quiet "could not resolve" row.
 *
 * Examples:
 *   "1 Tim 2:5, Prov 8:7, John 2:21"
 *     -> [verse(1tim, 2, 5), verse(prov, 8, 7), verse(john, 2, 21)]
 *   "John 3:16-18; Psalm 23"
 *     -> [range(john, 3, 16, 18), chapter(psalms, 23)]
 *   "John 3:16"
 *     -> [] (single-ref, not multi-mode)
 */
export function parseReferences(
  input: string,
  localBooks: Readonly<Record<string, string>> = {},
): Reference[] {
  if (!isMultiReferenceQuery(input)) return [];

  const segments = input
    .split(/[,;]/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (segments.length === 0) return [];

  const refs: Reference[] = [];
  for (const seg of segments) {
    // Top hit only. searchBible returns up to N suggestions ranked by
    // its fuzzy match; for a known multi-ref segment we trust the top.
    const hits = searchBible(seg, 1, {}, localBooks);
    if (hits.length === 0) continue;
    const hit = hits[0];
    // Only keep concrete locations. A bare book result here means
    // searchBible couldn't find a chapter number — almost certainly a
    // typo or unsupported abbreviation. Drop it so the result page can
    // flag the segment as unresolved instead of silently sending the
    // reader to chapter 1.
    if (hit.kind === "verse" || hit.kind === "range" || hit.kind === "chapter") {
      refs.push(hit);
    }
  }
  return refs;
}

/**
 * Companion to `parseReferences` that ALSO returns the original raw
 * segment text alongside each hit (or null for unresolved segments).
 * Used by the result page to render "we couldn't find this" rows so
 * the user can see exactly which part of their query failed.
 */
export type ParsedSegment = {
  raw: string;
  hit: Reference | null;
};

export function parseReferencesVerbose(
  input: string,
  localBooks: Readonly<Record<string, string>> = {},
): ParsedSegment[] {
  if (!isMultiReferenceQuery(input)) return [];

  const segments = input
    .split(/[,;]/)
    .map((s) => s.trim())
    .filter(Boolean);

  return segments.map((raw) => {
    const hits = searchBible(raw, 1, {}, localBooks);
    const top = hits[0];
    const hit =
      top && (top.kind === "verse" || top.kind === "range" || top.kind === "chapter")
        ? top
        : null;
    return { raw, hit };
  });
}
