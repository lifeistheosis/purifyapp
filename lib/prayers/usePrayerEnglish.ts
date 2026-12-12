"use client";

// The English a reader prays in, live (lib/prayers/english.ts). Split from
// english.ts as the calendar's reckoning is (lib/calendar/useCalendarStyleDefault.ts):
// a server module may import that one, never a hook.

import { useCallback, useSyncExternalStore } from "react";

import { PRAYER_ENGLISH_EVENT, PRAYER_ENGLISH_KEY, readPrayerEnglish, writePrayerEnglish, type PrayerEnglish } from "./english";

function subscribe(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  function onStorage(e: StorageEvent) {
    if (e.key === PRAYER_ENGLISH_KEY) cb();
  }
  window.addEventListener("storage", onStorage);
  window.addEventListener(PRAYER_ENGLISH_EVENT, cb);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(PRAYER_ENGLISH_EVENT, cb);
  };
}

/** The choice and its setter. The page is drawn traditional, then as the device says. */
export function usePrayerEnglish(): readonly [PrayerEnglish, (v: PrayerEnglish) => void] {
  const english = useSyncExternalStore<PrayerEnglish>(subscribe, readPrayerEnglish, () => "traditional");
  const set = useCallback((v: PrayerEnglish) => writePrayerEnglish(v), []);
  return [english, set] as const;
}
