import { BOOKS } from "@/lib/bible/books";

/**
 * Where a reading of the day is read (his note, 2026-12-23: "some of the
 * verses for some of the days actually doesn't have the right time played").
 *
 * The Church's readings do not keep to one chapter. "Hebrews 12:25-26,
 * 13:22-25" is two verses of one and four of the next, "Hebrews 10:35-11:7"
 * runs over a chapter's end, and the Gospel of Holy Thursday is gathered from
 * three evangelists. Until now a reading was held as its first chapter alone,
 * read to that chapter's end: on 156 days of 2027 verses were read that are
 * not the day's, and the rest of the reading was never read.
 *
 * So a reading is a list of places: a chapter and the verses read in it, in
 * the order they are read. Listen (./listen.ts), the walk through the day
 * (./flow.ts), the verses it lights in a chapter and the week's recordings kept
 * on the phone (lib/readAloud/week.ts) all go by this one list.
 *
 * Pure. lib/readings/__tests__/places.test.ts reads every day of three years.
 */
export type ReadingPlace = {
  book: string;
  chapter: number;
  /** The verses read here, as [first, last] spans, in the order they are read. */
  ranges: [number, number][];
};

/** A last verse past any chapter's end: to the end of the chapter. */
export const TO_THE_END = Number.MAX_SAFE_INTEGER;

/** One piece of a reference: "13:3-17", "24-28", "10:35-11:7", "John 13:3-17". */
const PIECE = /^(?:(\d?\s?\D+?)\s+)?(?:(\d+):)?(\d+)(?:\s*-\s*(?:(\d+):)?(\d+))?$/;

const slugOf = (name: string): string | null => BOOKS.find((b) => b.name === name)?.slug ?? null;

/**
 * The places of a reading, from its reference as the Church writes it. `at` is
 * the reading as the calendar holds it: its book, and what is read when the
 * reference cannot be understood (or names no chapter, as "Jude 1-10"), or when
 * the calendar begins it elsewhere on purpose: Genesis 5:32 is 6:1 in the Greek
 * Old Testament's numbering, which is the text shown here.
 */
export function placesOf(label: string, at: { book: string; chapter: number; from: number; to: number }): ReadingPlace[] {
  const plain: ReadingPlace[] = [{ book: at.book, chapter: at.chapter, ranges: [[at.from, at.to]] }];
  // The reference proper, past the book's own name ("1 Peter", "Song of Songs").
  const begins = label.search(/\d+:\d/);
  if (begins < 0) return plain;

  const places: ReadingPlace[] = [];
  const read = (book: string, chapter: number, from: number, to: number) => {
    const last = places[places.length - 1];
    if (last?.book === book && last.chapter === chapter) last.ranges.push([from, to]);
    else places.push({ book, chapter, ranges: [[from, to]] });
  };

  let book = at.book;
  let chapter = 0;
  for (const piece of label.slice(begins).split(/[;,]/)) {
    const m = PIECE.exec(piece.trim());
    if (!m) return plain;
    if (m[1]) {
      const other = slugOf(m[1]);
      if (!other) return plain;
      book = other;
    }
    const starts = m[2] ? Number(m[2]) : chapter;
    const from = Number(m[3]);
    const ends = m[4] ? Number(m[4]) : starts;
    const to = m[5] ? Number(m[5]) : from;
    if (!starts || ends < starts || (ends === starts && to < from)) return plain;
    if (ends === starts) read(book, starts, from, to);
    else {
      read(book, starts, from, TO_THE_END);
      for (let whole = starts + 1; whole < ends; whole++) read(book, whole, 1, TO_THE_END);
      read(book, ends, 1, to);
    }
    chapter = ends;
  }
  return places[0]?.chapter === at.chapter && places[0].ranges[0][0] === at.from ? places : plain;
}

/** Whether a verse is among the spans. */
export function inRanges(verse: number, ranges: readonly [number, number][]): boolean {
  return ranges.some(([a, b]) => verse >= a && verse <= b);
}

/** Where a place opens in the Bible: its chapter, at its first verse. */
export function hrefOfPlace(place: ReadingPlace): string {
  return `/bible/${place.book}/${place.chapter}#v${place.ranges[0][0]}`;
}
