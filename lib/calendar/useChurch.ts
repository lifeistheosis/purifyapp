"use client";

// The reader's own Church, kept on this device (as the calendar's reckoning is, lib/calendar/styleDefault.ts): read
// and written here, and every place that shows it told at once in this tab. Choosing a Church also sets the calendar
// it keeps; the reader may still change that after, for a parish that keeps the other.

import { useCallback, useSyncExternalStore } from "react";

import { churchById, type ChurchId } from "./churches";
import { writeCalendarStyleDefault } from "./styleDefault";

export const CHURCH_KEY = "purify:church";
const CHURCH_EVENT = "purify:church";

function read(): ChurchId | null {
  if (typeof window === "undefined") return null;
  try {
    return churchById(window.localStorage.getItem(CHURCH_KEY))?.id ?? null;
  } catch {
    return null;
  }
}

function subscribe(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === CHURCH_KEY) cb();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(CHURCH_EVENT, cb);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHURCH_EVENT, cb);
  };
}

/** The reader's Church (null for none chosen), and the choosing of one. */
export function useChurch(): readonly [ChurchId | null, (id: ChurchId | null) => void] {
  const church = useSyncExternalStore(subscribe, read, () => null);
  const choose = useCallback((id: ChurchId | null) => {
    try {
      if (id) window.localStorage.setItem(CHURCH_KEY, id);
      else window.localStorage.removeItem(CHURCH_KEY);
    } catch {
      /* a device that keeps nothing keeps the choice for this visit only */
    }
    const chosen = churchById(id);
    if (chosen) writeCalendarStyleDefault(chosen.calendar);
    try {
      window.dispatchEvent(new CustomEvent(CHURCH_EVENT));
    } catch {
      /* ignore */
    }
  }, []);
  return [church, choose] as const;
}
