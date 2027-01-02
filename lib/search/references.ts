// A typed Bible reference, as rows for the one search.
//
// The corpus (./buildCorpus.ts) is a list, and a list can hold the 78 books
// but not every verse in them. So "john 3:16" found nothing in the app-wide
// search, while the Bible's own search bar opened it at once: the same
// reader, the same words, two answers depending on which box they typed in.
// This turns the query into rows the palette puts at the head of its Bible
// group, using the same parser as that search bar (lib/bible/books.ts,
// lib/bible/parseReferences.ts), so the two cannot disagree.
//
// Only a reference with a chapter in it becomes a row. A bare book name is
// left to the corpus, which already lists the books, and so are the passages
// known by name (Susanna, Bel and the Dragon), which are corpus rows too.
//
// A book is found by its name in the reader's own language as well as by its
// English one: "Ιωάννην 3:16", "Ioan 3:16" and "Juan 3:16" all open John 3.
// A verse is read with a space for its colon ("rom 8 28"), as a thumb writes
// it: what was typed is first put as a reference is printed (asPrinted,
// lib/bible/books.ts), which the picker of the books does by the same line.
//
// And a place people know by a name ("the Ten Commandments", "the lord is my
// shepherd") is that place (./called.ts, KNOWN_PLACES).
//
// Loaded by the palette on first open rather than with the page: the palette
// is mounted on every screen and most readers never open it.

import { asPrinted, localBookNames, searchBible } from "@/lib/bible/books";
import { hebrewLine, septuagintOf } from "@/lib/bible/psalmNumbers";
import {
  isMultiReferenceQuery,
  parseReferences,
  referenceHref,
  type Reference,
} from "@/lib/bible/parseReferences";
import { KNOWN_PLACES } from "./called";
import type { SearchItem } from "./types";
import { isLittle, wordsOf } from "./words";

type Translate = (key: string, replacements?: Record<string, string | number>) => string;
type TranslatePlural = (
  keyBase: string,
  count: number,
  replacements?: Record<string, string | number>,
) => string;

/** Each book's name in a language, by slug. */
export type LocalBooks = Readonly<Record<string, string>>;

/**
 * The most rows one query adds. "john 3" names John and 1 John, "cor 13" both
 * letters to Corinth; three leaves room for those and keeps a loose match
 * from pushing the rest of the results off a phone's first screen.
 */
const MOST = 3;

/** The reference at the end of a query: " 3", " 3:16", " 2:14-26". */
const TRAILING_REFERENCE = /\s+\d{1,3}(?::\d{1,3}(?:\s*[-–]\s*\d{1,3})?)?$/;

/** Lower case, no accents, letters and digits only. */
function fold(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * The book the reader named, without its number: "1 cor 13:4" gives "cor",
 * "song of solomon 2" gives "song of solomon".
 */
function namedBook(query: string): string {
  return fold(query.trim().replace(TRAILING_REFERENCE, "")).replace(/^[1-4]\s*/, "").trim();
}

/** Whether some word of the book's name begins the way the reader typed it. */
function beginsAWord(bookName: string | undefined, typed: string): boolean {
  return !!bookName && typed.length > 0 && ` ${fold(bookName)}`.includes(` ${typed}`);
}

/** A place in a book as it is said aloud: one psalm is "Psalm 23", and the book of them "Psalms". */
function place(slug: string, name: string, at: string | number, t: Translate): string {
  return slug === "psalms" ? t("today.greet.psalm", { ref: at }) : `${name} ${at}`;
}

function label(ref: Reference, books: LocalBooks, t: Translate): string {
  const at =
    ref.kind === "verse"
      ? `${ref.chapter}:${ref.verse}`
      : ref.kind === "range"
        ? `${ref.chapter}:${ref.verseFrom}–${ref.verseTo}`
        : ref.chapter;
  return place(ref.book.slug, books[ref.book.slug] ?? ref.book.name, at, t);
}

function sublabel(ref: Reference, t: Translate, tn: TranslatePlural): string {
  if (ref.kind === "verse") {
    return t("bible.hitVerseSub", { verse: ref.verse, chapter: ref.chapter });
  }
  if (ref.kind === "range") {
    return tn("bible.hitRangeSub", ref.verseTo - ref.verseFrom + 1, {
      from: ref.verseFrom,
      to: ref.verseTo,
      chapter: ref.chapter,
    });
  }
  return t("bible.hitChapterSub", { chapter: ref.chapter, total: ref.book.chapters });
}

function key(ref: Reference): string {
  const at =
    ref.kind === "verse"
      ? `${ref.chapter}-${ref.verse}`
      : ref.kind === "range"
        ? `${ref.chapter}-${ref.verseFrom}-${ref.verseTo}`
        : `${ref.chapter}`;
  return `ref-${ref.book.slug}-${at}`;
}

/**
 * The references one query names, most likely first: a row per book it could
 * mean, three at most.
 */
export function referencesIn(typedQuery: string, books: LocalBooks = {}): Reference[] {
  const query = asPrinted(typedQuery);
  const hits = searchBible(query, 8, {}, books).filter(
    // A passage found by its name is the corpus's to show, once.
    (h): h is Reference => h.kind !== "book" && !("passage" in h && h.passage),
  );
  // searchBible takes a book whose English name merely CONTAINS what was
  // typed, so "the 5" offered Esther and Matthew. Keep the books a word of
  // whose name begins that way, in English or in the reader's language. When
  // none does, the match came through an abbreviation ("mt 5", "jn 3"), which
  // is exact, and everything is kept.
  const typed = namedBook(query);
  const close = hits.filter(
    (h) => beginsAWord(h.book.name, typed) || beginsAWord(books[h.book.slug], typed),
  );
  return (close.length > 0 ? close : hits).slice(0, MOST);
}

/**
 * The books a query names by the Bible's own reckoning, an abbreviation
 * included ("mt", "1 cor", "ps"), as the Bible's search bar found them before
 * it opened the one search (1.8). The one search's list finds a book by its
 * name alone, so these are put beside what the list finds.
 */
export function bookSlugsIn(rawQuery: string, t: Translate): string[] {
  const query = asPrinted(rawQuery);
  // A chapter or a verse is a reference (referenceItems), and a book too
  // short for the chapter typed is no answer to it ("john 3:16" is not 2 John).
  if (!query || isMultiReferenceQuery(query) || TRAILING_REFERENCE.test(query)) return [];
  const books = localBookNames(t);
  const hits = searchBible(query, 8, {}, books).filter((h) => h.kind === "book");
  // As referencesIn keeps them: a book a word of whose name begins as typed,
  // or, when none does, the abbreviation's own book. A book that only holds
  // the letters somewhere ("ni" in Chronicles) was named by neither.
  const typed = namedBook(query);
  const close = hits.filter((h) => beginsAWord(h.book.name, typed) || beginsAWord(books[h.book.slug], typed));
  const short = hits.filter((h) => !fold(h.book.name).includes(typed) && !fold(books[h.book.slug] ?? "").includes(typed));
  return (close.length > 0 ? close : short).map((h) => h.book.slug);
}

/** What a reader may say before such a name, and the name is the same: "the parable of the good samaritan". */
const BEFORE_A_PLACE = new Set(["parable", "story", "verse", "verses", "passage", "chapter", "bible", "jesus"]);
/** From this many letters on, the beginning of a name's last word is enough to know it by. */
const ENOUGH = 4;

/** A name's own words, the little ones let go, and an apostrophe no word of its own: "Noah's ark" is noahs, ark. */
const named = (s: string): string[] => wordsOf(s.replace(/['\u2019\u02bc]/g, "")).filter((w) => !isLittle(w));
let places: { at: string; words: readonly string[] }[] | undefined;

/** The place of Scripture that what is typed is a name of, its last word perhaps not yet whole. */
function placeKnownAs(typed: string): string | null {
  places ??= KNOWN_PLACES.flatMap(([at, ...names]) => names.map((name) => ({ at, words: named(name) })));
  const words = named(typed);
  const found = (line: readonly string[]) =>
    places?.find((p) => p.words.length === line.length && p.words.every((w, i) => w === line[i] || (i === line.length - 1 && line[i].length >= ENOUGH && w.startsWith(line[i]))))?.at ?? null;
  const past = words.filter((w) => !BEFORE_A_PLACE.has(w));
  return words.length ? (found(words) ?? (past.length && past.length < words.length ? found(past) : null)) : null;
}

export function referenceItems(
  rawQuery: string,
  t: Translate,
  tn: TranslatePlural,
): SearchItem[] {
  const known = placeKnownAs(rawQuery);
  const query = known ?? rawQuery.trim();
  if (!query) return [];
  const books = localBookNames(t);

  // Several, parted by a comma or a semicolon: the single row the Bible's
  // search bar gives, all of them stacked on one page. That page reads the
  // same query with the same parser and the same book names.
  if (isMultiReferenceQuery(query)) {
    const refs = parseReferences(query, books);
    // "peter, paul" has a comma and no reference in it.
    if (refs.length === 0) return [];
    return [
      {
        id: "ref-multi",
        label: tn("bible.openReferences", refs.length),
        sublabel: refs.map((r) => label(r, books, t)).join(" · "),
        href: `/bible/multi?q=${encodeURIComponent(query)}`,
        group: "Bible",
      },
    ];
  }

  const items: SearchItem[] = [];
  for (const ref of referencesIn(query, books)) {
    items.push({
      id: key(ref),
      label: label(ref, books, t),
      sublabel: sublabel(ref, t, tn),
      href: referenceHref(ref),
      group: "Bible" as const,
    });
    if (!known) items.push(...otherPsalms(ref, t));
  }
  return items;
}

/**
 * A psalm named by the number most Bibles give it, beside ours (1.7, the
 * owner's yes of 2026-10-15). "Psalm 23" keeps opening our 23 first, as it
 * always has, and our 22, "The Lord is my shepherd", is offered right under
 * it with the line that says why. Nothing jumps on its own: to an Orthodox
 * reader "Psalm 50" is "Have mercy on me", which is ours. The chapter is
 * opened, not a verse, because verse numbers can differ by one where a
 * psalm's title is counted.
 */
function otherPsalms(ref: Reference, t: Translate): SearchItem[] {
  if (ref.book.slug !== "psalms") return [];
  return septuagintOf(ref.chapter)
    .filter((lxx) => lxx !== ref.chapter)
    .map((lxx) => {
      const line = hebrewLine(lxx);
      return {
        id: `ref-psalms-other-${ref.chapter}-${lxx}`,
        label: place(ref.book.slug, ref.book.name, lxx, t),
        sublabel: line ? t(line.key, line.values) : "",
        href: `/bible/psalms/${lxx}`,
        group: "Bible" as const,
      };
    });
}
