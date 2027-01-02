/**
 * Where the picker's list of books opens (components/bible/picker/BookList.tsx): the picked book a third of the way down
 * it, and a whole book first under its group's name, so that no name is cut by the one that stays at the top.
 *
 * `tops` is how far the list is gone when each book stands so, in order; `least` is how far it must go for the picked one;
 * `most` is as far as it goes. Near the list's foot it cannot go as far as it would, and stood then wherever it ended, half
 * a book under the name (Hebrews, January 2, 2027): it stops a book sooner instead.
 */
export function booksAt({ tops, least, most }: { tops: readonly number[]; least: number; most: number }): number {
  if (least <= 0) return 0;
  const can = tops.filter((top) => top <= most);
  return can.find((top) => top >= least) ?? can.at(-1) ?? 0;
}
