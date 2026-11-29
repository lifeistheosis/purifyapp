// Which chapters of the World English Bible have the Greek beside them (2.0;
// lib/bible/webGreek.ts says what that takes). A list of 4 KB, carried in the
// page's code, so the reader knows at once, before any file is read, whether
// to offer the Interlinear switch over a WEB chapter and whether to say why
// the Greek is not there.
//
// Pure: no React, no window.

import INDEX from "@/data/bible/web-greek/index.json";

const BOOKS: Readonly<Record<string, readonly number[]>> = (INDEX as { books: Record<string, number[]> }).books;

/** The books with a chapter that has its Greek. */
export function webGreekBooks(): string[] {
  return Object.keys(BOOKS);
}

/** Whether any chapter of this WEB book has the Greek beside it. */
export function webGreekBook(book: string): boolean {
  return Object.hasOwn(BOOKS, book);
}

/** Whether this chapter of the WEB, in its own numbering, has the Greek beside it. */
export function webGreekChapter(book: string, chapter: number): boolean {
  return BOOKS[book]?.includes(chapter) ?? false;
}

/**
 * Whether the Interlinear switch is offered over a chapter. The English
 * offers it where its Greek or Hebrew stands (the page decides, `english`).
 * A Bible the reader downloaded shows only its own words, and the WEB the
 * Greek too, where a chapter of its book has it; the switch over any other
 * Bible would change nothing on the page, so it is not there (2.0; it was,
 * and did nothing, in 1.9).
 */
export function interlinearOffered(english: boolean, shown: string | null, book: string): boolean {
  if (!shown) return english;
  return shown === "en-web" && webGreekBook(book);
}
