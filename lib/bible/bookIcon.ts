// A book's icon, small: the one Listen shows for the book (lib/readAloud/covers.ts), in a cut the apps carry, so the books'
// picker has its pictures with no signal (note 4, components/bible/picker/). Made by scripts/book-icons.mjs. A book with no
// icon of its own has our drawing of the open Bible (`drawn`), as Listen has the manuscript plate.

import { FIGURES, readAloudCover, type ReadAloudCover } from "@/lib/readAloud/covers";

export type BookIcon = {
  /** The small cut in the bundle, or null where the website has named a newer picture than this build carries. */
  small: string | null;
  /** The website's own picture, for a phone that reads no AVIF and for a picture newer than the build. */
  full: string;
  cover: ReadAloudCover;
};

/** "/covers/paul.v1.jpg" is "/sections/books/paul.v1.avif". */
const smallOf = (file: string) => `/sections/books/${file.slice(file.lastIndexOf("/") + 1).replace(/\.jpg$/, ".avif")}`;

/** The small cuts this build carries: one for each figure it knows. */
export const SMALL_ICONS: readonly string[] = [...new Set(Object.values(FIGURES).map((f) => smallOf(f.file)))];
const carried = new Set(SMALL_ICONS);

/** The book's icon, or null where it has none and the drawing stands. */
export function bookIcon(slug: string): BookIcon | null {
  const cover = readAloudCover(slug);
  if (cover.src === cover.fallback) return null;
  const small = smallOf(cover.src);
  return { small: carried.has(small) ? small : null, full: cover.src, cover };
}
