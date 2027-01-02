// The moment a day is kept is seen once in each place: in the top bar, as the reader comes back from the prayer, and in the
// streak's sheet, the first time it is opened after it. Remembered on the device, by the day.

import { todayKey } from "@/lib/rhythm/dayKey";

export type MomentPlace = "bar" | "sheet";

const key = (place: MomentPlace) => `purify.streak.moment.${place}`;

/** Whether today's moment has still to be seen here. With storage shut it never plays: a moment missed, not one that comes back. */
export function momentDue(place: MomentPlace): boolean {
  try {
    return window.localStorage.getItem(key(place)) !== todayKey();
  } catch {
    return false;
  }
}

export function momentSeen(place: MomentPlace): void {
  try {
    window.localStorage.setItem(key(place), todayKey());
  } catch {
    // A private window: see above.
  }
}
