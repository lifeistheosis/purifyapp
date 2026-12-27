"use client";

import { useSyncExternalStore } from "react";

/**
 * The reader's hour, 0 to 23, for everything on a page that turns with it: Today's greeting, its picture, the prayer
 * behind Begin and the part of the day that is lit all read this one, so none of them can stand an hour from the others.
 * It is asked again as the hour turns and when the page comes back into sight, as the day is (lib/calendar/useToday.ts).
 * Null on the server and on the hydration render: neither knows the reader's clock.
 */
const readers = new Set<() => void>();
let timer: ReturnType<typeof setTimeout> | undefined;

const tell = () => readers.forEach((read) => read());
const back = () => {
  if (!document.hidden) tell();
};

function arm() {
  const now = new Date();
  const left = 3_600_000 - (now.getMinutes() * 60 + now.getSeconds()) * 1000 - now.getMilliseconds();
  // A breath past the hour, so the clock has turned when it is asked.
  timer = setTimeout(() => {
    tell();
    arm();
  }, left + 50);
}

function subscribe(read: () => void): () => void {
  readers.add(read);
  if (readers.size === 1) {
    arm();
    document.addEventListener("visibilitychange", back);
    window.addEventListener("focus", back);
  }
  return () => {
    readers.delete(read);
    if (readers.size) return;
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", back);
    window.removeEventListener("focus", back);
  };
}

const read = () => new Date().getHours();
const none = () => null;

export function useHour(): number | null {
  return useSyncExternalStore(subscribe, read, none);
}
