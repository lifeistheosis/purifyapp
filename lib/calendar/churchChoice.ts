// The reader's own Church as this device keeps it, without React (as the calendar's reckoning is kept,
// lib/calendar/styleDefault.ts), so code that runs outside a component can read it too. The hook is next door,
// lib/calendar/useChurch.ts.

import type { CourseOrder } from "./course";
import { CHURCH_SETTING_OPEN, churchById, type ChurchId } from "./churches";
import { paschaReckoningFor, type PaschaReckoning } from "./pascha";
import { readCalendarStyleDefault } from "./styleDefault";

export const CHURCH_KEY = "purify:church";
/** Fired in this tab when the choice changes, so subscribers refresh without waiting on the cross-tab `storage` event. */
export const CHURCH_EVENT = "purify:church";

/** The reader's Church, or null for none chosen (or nowhere to keep one). */
export function readChurch(): ChurchId | null {
  if (typeof window === "undefined") return null;
  try {
    return churchById(window.localStorage.getItem(CHURCH_KEY))?.id ?? null;
  } catch {
    return null;
  }
}

/**
 * The order of the daily course the reader's Church reads (lib/calendar/course.ts): the Slavic with none chosen, and
 * for every reader while the setting is shut (lib/calendar/churches.ts, CHURCH_SETTING_OPEN).
 */
export function courseOrderOf(id: ChurchId | null): CourseOrder {
  return CHURCH_SETTING_OPEN ? (churchById(id)?.order ?? "slavic") : "slavic";
}

export function readCourseOrder(): CourseOrder {
  return courseOrderOf(readChurch());
}

/**
 * The Pascha the reader keeps (lib/calendar/course.ts, paschaReckoningFor): the Western for the Orthodox Church of
 * Finland on the New calendar, the Orthodox for everyone else, and for every reader while the setting is shut. A
 * component reads it live with usePaschaReckoning (lib/calendar/useChurch.ts).
 */
export function readPaschaReckoning(): PaschaReckoning {
  return paschaReckoningFor(readCourseOrder(), readCalendarStyleDefault());
}
