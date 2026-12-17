"use client";

// The reader's own Church, kept on this device (lib/calendar/churchChoice.ts): read and written here, and every place
// that shows it told at once in this tab. Choosing a Church also sets the calendar it keeps; the reader may still
// change that after, for a parish that keeps the other.

import { useCallback, useSyncExternalStore } from "react";

import type { CourseOrder } from "./course";
import { paschaReckoningFor, type PaschaReckoning } from "./pascha";
import { useCalendarStyleDefault } from "./useCalendarStyleDefault";
import { CHURCH_EVENT, CHURCH_KEY, courseOrderOf, readChurch } from "./churchChoice";
import { churchById, type ChurchId } from "./churches";
import { writeCalendarStyleDefault } from "./styleDefault";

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
  const church = useSyncExternalStore(subscribe, readChurch, () => null);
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

/** The order of the daily course the reader's Church reads, live (the Slavic until the setting opens). */
export function useCourseOrder(): CourseOrder {
  const church = useSyncExternalStore(subscribe, readChurch, () => null);
  return courseOrderOf(church);
}

/**
 * The Pascha the reader keeps, live: the Western for the Orthodox Church of Finland on the New calendar, the Orthodox
 * for everyone else. The Orthodox on the server and in the first frame, as the order and the calendar are.
 */
export function usePaschaReckoning(): PaschaReckoning {
  const order = useCourseOrder();
  const [style] = useCalendarStyleDefault();
  return paschaReckoningFor(order, style);
}
