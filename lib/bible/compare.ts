// Compare (1.9, the sheet's 14 and PLAN.md row 21b): a verse of the app in
// each Bible the reader may show, where that Bible numbers it.
//
// The places come from data/bibles/maps/<bible>.json (scripts/bibles/
// compare-map.mjs): for every chapter that could be placed surely, the app's
// verses as runs into the Bible's own numbering. A chapter or a verse that is
// not there was not placed surely, and Compare says so rather than show a
// verse that may be the wrong one. The maps are derived from the Copenhagen
// Alliance's mappings and shared, as they are, under CC BY-SA 4.0; the sheet
// says so under the verses.
//
// Each map is its own small file (about 60 KB), fetched with the sheet the
// first time it opens and not before: no page carries it.

import type { BibleId } from "./downloads/catalog";
import type { BibleBookFile } from "./downloads/store";

/** [first app verse, last app verse, the Bible's chapter, its first verse], or for one app verse in two of its verses, [v, v, chapter, first, last]. */
export type CompareRun = [number, number, number, number] | [number, number, number, number, number];

export type CompareMap = {
  bible: string;
  license: string;
  credit: string;
  books: Record<string, Record<string, CompareRun[]> | undefined>;
};

/** Where the app's verse stands in a Bible: its chapter, and its first and last verse there. */
export type ComparePlace = { chapter: number; first: number; last: number };

/** The app's verse in the Bible's numbering, or null where it was not placed surely. */
export function placeIn(map: CompareMap, book: string, chapter: number, verse: number): ComparePlace | null {
  for (const run of map.books[book]?.[String(chapter)] ?? []) {
    if (verse < run[0] || verse > run[1]) continue;
    if (run.length === 5) return { chapter: run[2], first: run[3], last: run[4] };
    const at = run[3] + (verse - run[0]);
    return { chapter: run[2], first: at, last: at };
  }
  return null;
}

/**
 * The app's verse that a Bible's own verse stands for (2.0, the verse's tools
 * in a downloaded Bible: its highlight and note are the app's verse's), looked
 * for in the app's chapter shown and the two beside it, since a page of a
 * Bible may hold a verse the app numbers in the next chapter. Two of the
 * Bible's verses that make one of the app's both give that one. Null where the
 * map did not place it surely.
 */
export function appVerseOf(
  map: CompareMap,
  book: string,
  appChapter: number,
  bibleChapter: number,
  bibleVerse: number,
): { chapter: number; verse: number } | null {
  for (const c of [appChapter, appChapter - 1, appChapter + 1]) {
    for (const run of map.books[book]?.[String(c)] ?? []) {
      if (run[2] !== bibleChapter) continue;
      if (run.length === 5) {
        if (bibleVerse >= run[3] && bibleVerse <= run[4]) return { chapter: c, verse: run[0] };
        continue;
      }
      const at = run[0] + (bibleVerse - run[3]);
      if (at >= run[0] && at <= run[1]) return { chapter: c, verse: at };
    }
  }
  return null;
}

/**
 * The Bibles in the order Compare shows them (N65: "the World English Bible stands last", under six a reader of English cannot
 * read): the one they read in, then those on their phone, then those in their own language, then the rest as the list of Bibles
 * has them.
 */
export function compareOrder<B extends { id: string; language: string }>(bibles: readonly B[], own: { chosen: string | null; saved: readonly string[]; language: string }): B[] {
  const rank = (b: B) => (b.id === own.chosen ? 0 : own.saved.includes(b.id) ? 1 : b.language === own.language ? 2 : 3);
  return bibles.map((b, at) => ({ b, at, rank: rank(b) })).sort((x, y) => x.rank - y.rank || x.at - y.at).map((x) => x.b);
}

/** "50:3", or "1:14-15" for one verse in two. */
export function placeLabel(place: ComparePlace): string {
  return place.last > place.first ? `${place.chapter}:${place.first}-${place.last}` : `${place.chapter}:${place.first}`;
}

/** Whether the Bible numbers the verse as the app does. */
export function sameNumber(place: ComparePlace, chapter: number, verse: number): boolean {
  return place.chapter === chapter && place.first === verse && place.last === verse;
}

/** The Bible's words at the place, its verses joined; null where any of them is missing. */
export function wordsAt(file: BibleBookFile, place: ComparePlace): string | null {
  const verses = file.chapters[place.chapter - 1] ?? [];
  const words: string[] = [];
  for (let v = place.first; v <= place.last; v += 1) {
    const found = verses.find(([label]) => Number(label) === v);
    if (!found) return null;
    words.push(found[1]);
  }
  return words.join(" ");
}

// An explicit import map, as lib/plans/guideContent.ts keeps for the guides:
// the bundler makes one small chunk per Bible, loaded only when asked for.
const MAPS: Record<BibleId, () => Promise<{ default: unknown }>> = {
  "ru-synodal": () => import("@/data/bibles/maps/ru-synodal.json"),
  "grc-lxx-patriarchal": () => import("@/data/bibles/maps/grc-lxx-patriarchal.json"),
  "sr-danicic-karadzic": () => import("@/data/bibles/maps/sr-danicic-karadzic.json"),
  "ar-van-dyck": () => import("@/data/bibles/maps/ar-van-dyck.json"),
  "es-reina-valera-1909": () => import("@/data/bibles/maps/es-reina-valera-1909.json"),
  "pt-almeida-1911": () => import("@/data/bibles/maps/pt-almeida-1911.json"),
  "en-web": () => import("@/data/bibles/maps/en-web.json"),
};

const loaded = new Map<BibleId, Promise<CompareMap | null>>();
/** The maps that have come, for a page that is drawn now and cannot wait. */
const here = new Map<BibleId, CompareMap>();

/** A Bible's map where it has come already; undefined while it has not. */
export function compareMapHere(id: BibleId): CompareMap | undefined {
  return here.get(id);
}

/** A Bible's map, loaded once a visit; null when it cannot be had. */
export function loadCompareMap(id: BibleId): Promise<CompareMap | null> {
  const known = loaded.get(id);
  if (known) return known;
  const p = MAPS[id]()
    .then((m) => {
      const map = m.default as CompareMap;
      here.set(id, map);
      return map;
    })
    .catch(() => {
      loaded.delete(id);
      return null;
    });
  loaded.set(id, p);
  return p;
}
