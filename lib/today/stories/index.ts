"use client";

// The saints' stories (N33): one to ten cards for a saint, a minute or two, opened from his place on Today.
// The words are Saint Additions' (docs/plans/update-notes/saints/story/), one file for each saint, taken as they stand once a
// reader who did not write them has held them to the books.

import { useCallback, useSyncExternalStore } from "react";

import type { Cite, ShownCite } from "@/lib/citations/cite";
import type { ReaderType } from "@/lib/onboarding/readerType";

import anthony from "./anthony-the-great.json";
import type { SceneWord } from "./scenes";

/**
 * One card. `scene` is a word of the shelf (./scenes.ts): without one the card shows his icon, or stands alone where it is one
 * quotation. `cite` says where its quotation stands, and `shown` is the line under it: the card reads no other file, so the
 * line is written with the words (lib/today/__tests__/story.test.ts holds both to the book).
 */
export type StoryCard = { scene?: SceneWord; title?: string; day?: string; text: string; gloss?: string; cite?: Cite; shown?: ShownCite };
export type SaintStory = { slug: string; minutes: number; cards: StoryCard[] };
/** What the last card opens: it alone changes with the reader (lib/onboarding/road.ts). `minutes` where it is known. */
export type StoryDoor = { label: string; href: string };

const STORIES: Readonly<Record<string, SaintStory>> = { "anthony-the-great": anthony as SaintStory };
const DOORS: Readonly<Record<string, Record<ReaderType, StoryDoor>>> = {
  "anthony-the-great": {
    // No prayer to St. Anthony stands in the app, so an Orthodox reader has the book those words are from, at the place.
    orthodox: { label: "Read his Life by St. Athanasius", href: "/saints/anthony-the-great/life-of-antony#p-2-93" },
    learning: { label: "Read his life, 3 min", href: "/saints/anthony-the-great" },
    new: { label: "What is a monk?", href: "/dictionary#monastic" },
  },
};

export const storyOf = (slug: string | null | undefined): SaintStory | null => (slug ? (STORIES[slug] ?? null) : null);
export const doorOf = (slug: string, type: ReaderType): StoryDoor => DOORS[slug]?.[type] ?? { label: "Read his life", href: `/saints/${slug}` };

/** Its first sentence: the reason to tap, under his name on Today. */
export const hookOf = (story: SaintStory): string => /^.*?[.?!](?=\s|$)/.exec(story.cards[0].text)?.[0] ?? story.cards[0].text;
/** What the last card leaves with the reader: it stands in the hook's place for the rest of the day. */
export const keptOf = (story: SaintStory): string => /“[^”]*”(?!.*“)/.exec(story.cards[story.cards.length - 1].text)?.[0] ?? story.cards[story.cards.length - 1].text;

/** Opens the day's story from elsewhere: the streak's sheet, the end of a prayer. */
export const OPEN_STORY = "purify:story.open";
const KEY = "purify:story.read";
const EVENT = "purify:story";
const subscribe = (on: () => void) => {
  window.addEventListener(EVENT, on);
  return () => window.removeEventListener(EVENT, on);
};
const kept = () => {
  try {
    return window.localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
};

/** Whether this day's story has been read to its end on this device, and the way to say so. */
export function useStoryRead(slug: string | null, day: string): [boolean, () => void] {
  const stored = useSyncExternalStore(subscribe, kept, () => "");
  const mark = `${day} ${slug}`;
  const read = useCallback(() => {
    try {
      window.localStorage.setItem(KEY, mark);
    } catch {
      // Blocked storage: the ring comes back, and nothing else is lost.
    }
    window.dispatchEvent(new Event(EVENT));
  }, [mark]);
  return [slug !== null && stored === mark, read];
}
