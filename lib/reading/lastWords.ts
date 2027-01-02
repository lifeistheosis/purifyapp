"use client";

import { useSyncExternalStore } from "react";

import { loadPosition } from "@/lib/reader/position";
import { fetchWorkSection } from "@/lib/saints/writingClient";
import { KEPT_AT, placeIn, visibleBand } from "@/lib/ui/readingPlace";

import { pageOf } from "./pageWords";

/**
 * The words a reader stopped at in each book (N24), for the open book at the head of the Library: the page lies open where
 * it was left. Kept beside the place itself (lib/reader/position.ts), on this device alone, and only for the books opened
 * last. The place is the truth: words of another place than the one kept are not shown.
 *
 *   purify:reading-words = { "<saint>/<work>": { n, p, words, at } }
 */
export type LastWords = { n: number; p: number; words: string; at: number };

const STORAGE_KEY = "purify:reading-words";
const EVENT = "purify:reading-words";
const CAP = 12;

type Store = Record<string, LastWords>;
const EMPTY: Store = {};

function parse(raw: string | null): Store {
  if (!raw) return EMPTY;
  try {
    const value = JSON.parse(raw);
    return value && typeof value === "object" && !Array.isArray(value) ? (value as Store) : EMPTY;
  } catch {
    return EMPTY;
  }
}

/** The store with one book's words in it, the oldest let go past CAP. Pure, for its test. */
export function withWords(store: Store, key: string, next: LastWords): Store {
  const entries = Object.entries({ ...store, [key]: next }).sort((a, b) => b[1].at - a[1].at);
  return Object.fromEntries(entries.slice(0, CAP));
}

let snapRaw: string | null | undefined;
let snap: Store = EMPTY;
function read(): Store {
  if (typeof window === "undefined") return EMPTY;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return EMPTY;
  }
  if (raw !== snapRaw) {
    snapRaw = raw;
    snap = parse(raw);
  }
  return snap;
}

function keep(key: string, next: LastWords): void {
  if (!next.words) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(withWords(read(), key, next)));
    window.dispatchEvent(new CustomEvent(EVENT));
  } catch {
    /* storage full or closed: the page is read from the book's file instead */
  }
}

function subscribe(cb: () => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (!e.key || e.key === STORAGE_KEY) cb();
  };
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", onStorage);
  };
}

/** Every book's words, live. */
export function useLastWords(): Store {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

/** Where a book was left, as its own page has it; the top of the chapter it is in when only that is known (`p` -1). */
export function keptPlace(key: string, chapter = 1): { n: number; p: number } {
  const [saint, work] = key.split("/");
  const at = loadPosition(saint, work);
  return at ? { n: at.sectionN, p: at.paragraph } : { n: chapter, p: -1 };
}

/** A book's words where they are the place's own; null where they have to be read from its file. */
export function wordsAt(store: Store, key: string, place: { n: number; p: number }): string | null {
  const have = store[key];
  return have && have.n === place.n && have.p === place.p ? have.words : null;
}

/** The paragraph after this one on the page, for a page that has room left. */
function nextOn(row: HTMLElement, place: { sectionN: number; paragraph: number }): string {
  const next = document.querySelector<HTMLElement>(`[data-place="${place.sectionN}:${place.paragraph + 1}"] [data-mk-text]`);
  return next && row.compareDocumentPosition(next) & Node.DOCUMENT_POSITION_FOLLOWING ? (next.textContent ?? "") : "";
}

/**
 * Kept as the reader's page stands still (components/saints/useWorkPlace.ts): the sentence over the reading line of the
 * paragraph the place names, by how far down the paragraph the line is, and what follows it.
 */
export function keepWordsOnPage(key: string, place: { sectionN: number; paragraph: number }): void {
  if (typeof document === "undefined") return;
  const row = document.querySelector<HTMLElement>(`[data-place="${place.sectionN}:${place.paragraph}"]`);
  const el = row?.querySelector<HTMLElement>("[data-mk-text]");
  const text = el?.textContent ?? "";
  if (!el || !text.trim()) return;
  const box = el.getBoundingClientRect();
  const line = placeIn(visibleBand(), KEPT_AT);
  const down = box.height > 0 ? Math.min(1, Math.max(0, (line - box.top) / box.height)) : 0;
  keep(key, { n: place.sectionN, p: place.paragraph, words: pageOf([text, nextOn(row!, place)], Math.floor(down * text.length)), at: Date.now() });
}

const asked = new Set<string>();

/**
 * The words of a book begun before they were kept, or read on another device: from the book's own file, once, and kept.
 * In the apps the file is on the device. `into` is how far into its chapter the reader is, 0 to 1, for a place that names
 * no paragraph.
 */
export function readWords(key: string, place: { n: number; p: number }, into = 0): void {
  const ask = `${key}#${place.n}.${place.p}`;
  if (asked.has(ask)) return;
  asked.add(ask);
  const [saint, work] = key.split("/");
  void fetchWorkSection(saint, work, place.n).then((section) => {
    const all = (section?.paragraphs ?? []) as string[];
    const from = place.p >= 0 ? place.p : Math.floor(Math.min(0.999, Math.max(0, into)) * all.length);
    // An empty paragraph is a slot its edition kept: the next that has words.
    const words = pageOf(all.slice(from)) || pageOf(all);
    if (words) keep(key, { ...place, words, at: Date.now() });
    else asked.delete(ask);
  });
}
