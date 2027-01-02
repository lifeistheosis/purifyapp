"use client";

// The saints' stories (N33): one to ten cards for a saint, a minute or two, opened from their place on Today and from their
// own page. The words are Saint Additions' (docs/plans/update-notes/saints/story/), taken as they stand once a reader who did
// not write them has held them to the books.
//
// Each story is a file of its own (./told/), fetched when it is opened or a moment before: with a hundred and fifty of them no
// page may carry them all. What Today says of a story before it is opened stands in ./heads.json, one short entry for each.
// `node scripts/stories.mjs` writes both.

import { useCallback, useSyncExternalStore } from "react";

import { TEST_BUILD } from "@/lib/build/testBuild";
import type { TapPart } from "@/lib/errors/useTapPart";

import heads from "./heads.json";
import type { SaintStory } from "./words";

export type StoryHead = {
  slug: string;
  /** The day it tells of, in the calendar's own writing ("01-17"). */
  day: string;
  minutes: number;
  /** The story's first sentence, under the name until it is read. */
  hook: string;
  /** What it leaves with the reader, for the rest of the day. */
  kept: string;
  /** Where those words stand, when they are not the saint's own. */
  from?: string;
  /** It quotes a book (lib/saints/waitingWorks.ts), or opens out of an icon (`iconWaits`), that waits for a priest's word: so it opens in a build for Ven's own phone alone. */
  waits?: boolean;
};
const HEADS: Readonly<Record<string, StoryHead>> = Object.fromEntries(Object.entries(heads).map(([slug, head]) => [slug, { slug, ...head }]));

/** What is said of a saint's story before it is opened, or null where none is written. */
export const storyOf = (slug: string | null | undefined): StoryHead | null => {
  const head = slug ? HEADS[slug] : undefined;
  return head && (!head.waits || TEST_BUILD) ? head : null;
};

/**
 * His story on Today: on the day it tells of alone. Several saints are kept more than once in a year (St. Athanasius on January
 * 18 and on May 2, the Forerunner on five days), and on another of them the first card would say a date that is not today's.
 * `day` is the day of his calendar ("01-17"), which a reader of the old one comes to thirteen days later. On his own page his
 * story opens on any day (`storyOf`).
 */
export const storyOn = (slug: string | null | undefined, day: string | null | undefined): StoryHead | null => {
  const head = storyOf(slug);
  return head?.day === day ? head : null;
};

const PARTS = new Map<string, TapPart<SaintStory>>();
/** The story itself, as a part of the screen that a tap asks for (lib/errors/useTapPart.ts). */
export function storyPart(slug: string): TapPart<SaintStory> {
  const known = PARTS.get(slug);
  if (known) return known;
  const part: TapPart<SaintStory> = { load: () => import(`./told/${slug}.json`).then((file) => (file.default ?? file) as SaintStory), here: null };
  PARTS.set(slug, part);
  return part;
}
/** Fetches it before the tap, so that the tap finds it. What does not come now is asked for again by the tap. */
export function warmStory(slug: string): void {
  const part = storyPart(slug);
  if (!part.here)
    part.load().then(
      (story) => {
        part.here = story;
      },
      () => {},
    );
}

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
