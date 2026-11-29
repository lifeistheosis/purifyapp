import { useCallback, useSyncExternalStore } from "react";

/**
 * The words a reader marks in a verse of a downloaded Bible (2.0; his word of
 * 2026-11-29: "the double click should and hold to drag to highlight system
 * isnt the same? ensure its 1:1 system with the rest").
 *
 * The app's own verses keep their words' marks with the verse
 * (lib/bible/annotations.ts), synced with the account by book, chapter and
 * verse. A downloaded Bible's words are not the app's words, and its verses
 * are numbered as its edition numbers them, so the words marked in it are
 * kept here, on the device, under that Bible's own verse. A whole verse's
 * highlight is the app's verse's and is synced (components/bible/DownloadedVerse.tsx);
 * here only the words, and the whole of a verse the map did not place.
 *
 * Kept outside the synced keys (purify:bible:), so the account's sync never
 * sends the server a verse it does not know, nor the apps in the stores a
 * book they cannot name.
 */
export type WordMarks = {
  /** The words marked, by their place in the verse. */
  words?: number[];
  /** The whole verse, where the map gave it no verse of the app's. */
  whole?: boolean;
  /** Their colour. */
  color?: string;
};

const EMPTY: WordMarks = {};
const listeners = new Set<() => void>();
const cache = new Map<string, { raw: string | null; value: WordMarks }>();

export function wordMarksKey(bible: string, book: string, chapter: number, verse: number | ""): string {
  return `purify:dlmarks:${bible}:${book}:${chapter}:${verse === "" ? "0" : verse}`;
}

/** The marks kept under a key; nothing where storage is refused. */
export function readWordMarks(key: string): WordMarks {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(key);
  } catch {
    raw = null;
  }
  const known = cache.get(key);
  if (known && known.raw === raw) return known.value;
  let value: WordMarks = EMPTY;
  try {
    const parsed = raw ? (JSON.parse(raw) as WordMarks) : null;
    if (parsed && typeof parsed === "object") {
      const words = Array.isArray(parsed.words) ? parsed.words.filter((n) => Number.isInteger(n) && n >= 0) : [];
      value = {
        ...(words.length ? { words } : {}),
        ...(parsed.whole === true ? { whole: true } : {}),
        ...(typeof parsed.color === "string" ? { color: parsed.color } : {}),
      };
    }
  } catch {
    value = EMPTY;
  }
  cache.set(key, { raw, value });
  return value;
}

export function writeWordMarks(key: string, next: WordMarks): void {
  const empty = !next.whole && !(next.words?.length ?? 0);
  try {
    if (empty) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(next));
  } catch {
    // Storage refused (a private window): the marks hold until the page closes.
  }
  for (const l of listeners) l();
}

/** The words from one to the other marked, or, where all of them already were, unmarked: as the app's verses toggle a range. */
export function toggleWordRange(marks: WordMarks, from: number, to: number, color: string): WordMarks {
  const lo = Math.min(from, to);
  const hi = Math.max(from, to);
  const set = new Set(marks.words ?? []);
  const range: number[] = [];
  for (let i = lo; i <= hi; i++) range.push(i);
  const all = range.every((i) => set.has(i));
  for (const i of range) {
    if (all) set.delete(i);
    else set.add(i);
  }
  const words = [...set].sort((a, b) => a - b);
  return { ...marks, words: words.length ? words : undefined, color: words.length || marks.whole ? (marks.color ?? color) : undefined };
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (!e.key || e.key.startsWith("purify:dlmarks:")) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** A downloaded verse's marks, and the way to keep new ones. */
export function useWordMarks(key: string): [WordMarks, (next: WordMarks) => void] {
  const marks = useSyncExternalStore(
    subscribe,
    () => readWordMarks(key),
    () => EMPTY,
  );
  const set = useCallback((next: WordMarks) => writeWordMarks(key, next), [key]);
  return [marks, set];
}
