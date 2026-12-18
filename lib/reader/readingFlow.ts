import { useSyncExternalStore } from "react";
import { PARAGRAPHS_ATTR, PARAGRAPHS_KEY } from "./flowDefault";

/**
 * How a chapter flows (1.7, the owner's "Do all of these" of 2026-10-15):
 * whether the next chapter opens by itself at the end of this one, and
 * whether the verses run as paragraphs. Per device, beside the reader's
 * other preferences (components/reader/ReaderPrefs.tsx), and kept apart from
 * them so that store's snapshot stays as it was.
 */
const KEEP_SCROLLING_KEY = "purify.reader.keepScrolling";

/** paragraphs: the reader's own choice, or null where they never chose (then the book decides:
 *  lib/reader/flowDefault.ts, paragraphsIn). */
export type ReadingFlow = { keepScrolling: boolean; paragraphs: boolean | null };

const DEFAULT: ReadingFlow = { keepScrolling: true, paragraphs: null };
const listeners = new Set<() => void>();
let cache: { k: string | null; p: string | null; val: ReadingFlow } | null = null;

function read(): ReadingFlow {
  if (typeof window === "undefined") return DEFAULT;
  let k: string | null = null;
  let p: string | null = null;
  try {
    k = window.localStorage.getItem(KEEP_SCROLLING_KEY);
    p = window.localStorage.getItem(PARAGRAPHS_KEY);
  } catch {
    return DEFAULT;
  }
  if (cache && cache.k === k && cache.p === p) return cache.val;
  // On unless turned off; paragraphs as chosen, or the book's own way where never chosen.
  const val = { keepScrolling: k !== "0", paragraphs: p === "1" ? true : p === "0" ? false : null };
  cache = { k, p, val };
  return val;
}

function write(key: string, on: boolean): void {
  try {
    window.localStorage.setItem(key, on ? "1" : "0");
  } catch {
    /* a private window keeps nothing */
  }
  cache = null;
  listeners.forEach((l) => l());
}

export function setKeepScrolling(on: boolean): void {
  write(KEEP_SCROLLING_KEY, on);
}

export function setParagraphs(on: boolean): void {
  write(PARAGRAPHS_KEY, on);
  // The chapter's paragraphs are drawn from <html> (app/globals.css), as the prepaint left it.
  document.documentElement.setAttribute(PARAGRAPHS_ATTR, on ? "on" : "off");
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEEP_SCROLLING_KEY || e.key === PARAGRAPHS_KEY) {
      cache = null;
      if (e.key === PARAGRAPHS_KEY) {
        const root = document.documentElement;
        if (e.newValue === "1" || e.newValue === "0") root.setAttribute(PARAGRAPHS_ATTR, e.newValue === "1" ? "on" : "off");
        else root.removeAttribute(PARAGRAPHS_ATTR);
      }
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useReadingFlow(): ReadingFlow {
  return useSyncExternalStore(subscribe, read, () => DEFAULT);
}
