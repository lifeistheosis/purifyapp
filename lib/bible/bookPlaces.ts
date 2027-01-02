// The reader's place in every book of the Bible, where the last place (lib/bible/lastRead.ts) is one place in one book. A
// reader of the day's Gospel, a psalm and Genesis comes back to each where they left it: the books' picker lights it in the
// book's chapters and lists the newest under "Where you were" (note 4, components/bible/picker/).
//
// Kept on the device as the last place is, and written just before it by the one writer of both
// (components/bible/ReadingProgressBar.tsx), so whoever listens to the last place is told of this one too.

import { useSyncExternalStore } from "react";

import { readLastRead, subscribeLastRead, type LastRead } from "./lastRead";

/** A place: its chapter and verse, how many verses the chapter has (0: not known), and when. */
export type BookPlace = Pick<LastRead, "chapter" | "verse" | "totalVerses" | "ts">;
export type BookPlaces = Readonly<Record<string, BookPlace>>;

export const PLACES_KEY = "purify:bible:places";

const whole = (v: unknown, least: number): number | null => (typeof v === "number" && Number.isInteger(v) && v >= least ? v : null);

/** What is kept, read safely: anything that is not a place is left out. Short names, since a place is written as the reader scrolls. */
export function parsePlaces(raw: string | null): Record<string, BookPlace> {
  const out: Record<string, BookPlace> = {};
  try {
    const kept: unknown = JSON.parse(raw ?? "{}");
    if (!kept || typeof kept !== "object" || Array.isArray(kept)) return out;
    for (const [book, v] of Object.entries(kept as Record<string, unknown>)) {
      if (!Array.isArray(v)) continue;
      const [chapter, verse, totalVerses, ts] = [whole(v[0], 1), whole(v[1], 1), whole(v[2], 0), whole(v[3], 0)];
      if (chapter && verse) out[book] = { chapter, verse, totalVerses: totalVerses ?? 0, ts: ts ?? 0 };
    }
  } catch {
    /* whatever was there is not ours */
  }
  return out;
}

/** The places with one more: the book's own, if it is not older than the one kept. */
export function withPlace(places: BookPlaces, at: LastRead): BookPlaces {
  const was = places[at.book];
  if (was && was.ts > at.ts) return places;
  return { ...places, [at.book]: { chapter: at.chapter, verse: at.verse, totalVerses: at.totalVerses, ts: at.ts } };
}

/** Keeps a place in its book. */
export function keepBookPlace(at: LastRead): void {
  try {
    const next = withPlace(parsePlaces(window.localStorage.getItem(PLACES_KEY)), at);
    window.localStorage.setItem(PLACES_KEY, JSON.stringify(Object.fromEntries(Object.entries(next).map(([book, p]) => [book, [p.chapter, p.verse, p.totalVerses, p.ts]]))));
  } catch {
    /* no room, or none to have: the last place is still kept */
  }
}

/** Every book's place. The last place stands for its book where it is the newer: kept before this was, or come from another device. */
export function readBookPlaces(): BookPlaces {
  if (typeof window === "undefined") return NONE;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(PLACES_KEY);
  } catch {
    return NONE;
  }
  const last = readLastRead();
  const said = `${raw}|${last ? `${last.book}/${last.chapter}/${last.verse}/${last.ts}` : ""}`;
  if (said !== known.said) known = { said, places: last ? withPlace(parsePlaces(raw), last) : parsePlaces(raw) };
  return known.places;
}

const NONE: BookPlaces = {};
/** The last answer, so that a store asked twice says the same thing. */
let known: { said: string; places: BookPlaces } = { said: "", places: NONE };

export function useBookPlaces(): BookPlaces {
  return useSyncExternalStore(subscribeLastRead, readBookPlaces, () => NONE);
}

/** The newest places, without the chapter on the screen: where the reader was before. */
export function placesBefore(places: BookPlaces, here: { book: string; chapter: number }, most = 5): { book: string; place: BookPlace }[] {
  return Object.entries(places)
    .filter(([book, p]) => book !== here.book || p.chapter !== here.chapter)
    .sort(([, a], [, b]) => b.ts - a.ts)
    .slice(0, most)
    .map(([book, place]) => ({ book, place }));
}
