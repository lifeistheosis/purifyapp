"use client";
// What the reader swiped out of the bell (2.1, his word of 2026-12-18: "you could swipe left, remove it"), kept by
// each row's FeedItem key. His answer the same day: removed "On all their devices", which needs one small table of
// what each reader removed (docs/plans/v2.1/notifications-revamp/, its SQL for his yes). Until that table is there,
// the device keeps the list, and a signed-in reader's removals go up to it once it is.

import { useMemo, useSyncExternalStore } from "react";

export const BELL_REMOVED_KEY = "purify:bellRemoved";

type Removed = Record<string, string>;

const EMPTY: Removed = {};
let cache: { raw: string | null; value: Removed } = { raw: null, value: EMPTY };
const listeners = new Set<() => void>();

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(BELL_REMOVED_KEY);
  } catch {
    return null;
  }
}

function read(): Removed {
  if (typeof window === "undefined") return EMPTY;
  const raw = readRaw();
  if (raw === cache.raw) return cache.value;
  let value: Removed = EMPTY;
  try {
    const parsed = raw ? (JSON.parse(raw) as unknown) : null;
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) value = parsed as Removed;
  } catch {
    value = EMPTY;
  }
  cache = { raw, value };
  return value;
}

function write(next: Removed): void {
  try {
    window.localStorage.setItem(BELL_REMOVED_KEY, JSON.stringify(next));
  } catch {
    // A full or closed store: the row comes back on the next open, which is the safe direction.
  }
  for (const f of listeners) f();
}

/** Take a row out of the bell. */
export function removeFromBell(key: string): void {
  write({ ...read(), [key]: new Date().toISOString() });
}

/** Undo: put it back. */
export function restoreToBell(key: string): void {
  const next = { ...read() };
  delete next[key];
  write(next);
}

function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === BELL_REMOVED_KEY) cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

/** The keys the reader removed. */
export function useRemovedKeys(): ReadonlySet<string> {
  const removed = useSyncExternalStore(subscribe, read, () => EMPTY);
  return useMemo(() => new Set(Object.keys(removed)), [removed]);
}
