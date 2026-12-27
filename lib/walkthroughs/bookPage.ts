import { IS_STATIC_EXPORT } from "@/lib/platform/buildTarget";

import { BOOK_CHAPTERS, WALKTHROUGHS } from ".";
import { walkCoverSrc } from "./cover";
import { storyOf, type StoryPart } from "./story";
import type { Walkthrough } from "./types";

/** What a walked book's page is given (components/walkthrough/BookWalkClient.tsx). */
export type BookMeta = {
  book: string;
  title: string;
  intro: string;
  how: string;
  /** The book's chapters, written or not. */
  total: number;
  /** The icon's address (the website's, in the apps), or null for the plate. */
  cover: string | null;
  parts: StoryPart[];
};

export function bookMeta(w: Walkthrough): BookMeta {
  return {
    book: w.book,
    title: w.title,
    intro: w.intro,
    how: w.how,
    total: BOOK_CHAPTERS[w.book] ?? w.chapters.length,
    cover: walkCoverSrc(w.cover, IS_STATIC_EXPORT),
    parts: storyOf(w),
  };
}

/**
 * The walk itself while the app has one alone, which Walkthroughs opens in place of a list of one (his rule: no list page for a
 * single item). With the second book it is null, and the list is back by itself.
 */
export function onlyWalk(walks: Record<string, Walkthrough> = WALKTHROUGHS): Walkthrough | null {
  const all = Object.values(walks);
  return all.length === 1 ? all[0] : null;
}
