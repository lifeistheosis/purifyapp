// The look of 2026: "2026 Marble" (N85). Ven, January 2, 2027, on Purify 2026 Wrapped: "some type of incentive ... a
// unique theme to unlock", "no free premium". Who saves or shares theirs keeps the look for good, on the phone and with
// their account; nobody has it another way, and Plus does not open it.
//
// It is the story's own stones by day: a white page, black words, and at the end of every page the floor of a year
// (lib/wrapped/floor.ts): one stone for each day of 2026, black where the reader was here. That floor is laid on the
// phone from the days kept below, and goes nowhere. A phone that does not have them shows Purify's own year.

import { TEST_BUILD } from "@/lib/build/testBuild";

export const MARBLE = "marble2026" as const;

/** The keepsake on the device: the day it was given (YYYY-MM-DD). */
export const MARBLE_KEY = "purify.keepsake.marble2026";
/** The keepsake with the account: the same day, under this name in the account's own record (user_metadata). */
export const MARBLE_META = "purify_keepsake_marble2026";
/** The days of their year, for the floor (packDays): on this phone alone. */
export const MARBLE_DAYS = "purify.keepsake.marble2026.days";

const DAY = /^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

/** A keepsake's day, if it is one. */
export const cleanMarble = (value: unknown): string | null => (typeof value === "string" && DAY.test(value) ? value : null);

/** In a test build the look stands in Settings from the start, so that it can be tried. */
export const MARBLE_FOR_ALL = TEST_BUILD;

/** Said when the look has just been given, so that the account hears of it at once (components/theme/KeepsakeSync.tsx). */
export const KEPT_EVENT = "purify:kept";

/** The days kept for a floor, by the account they are of: a phone may hold several (lib/accounts/switch.ts). */
function floors(): Record<string, string> {
  try {
    const raw: unknown = JSON.parse(window.localStorage.getItem(MARBLE_DAYS) ?? "{}");
    return raw && typeof raw === "object" ? (raw as Record<string, string>) : {};
  } catch {
    return {};
  }
}

let laid: string | null = null;

/** The floor at the end of every page is the one of whoever is signed in; without one of their own, Purify's stands there. */
export async function layFloor(of: string | null): Promise<void> {
  const root = document.documentElement;
  const kept = of ? floors()[of] : undefined;
  const before = laid;
  laid = null;
  if (kept) {
    const { floorOf, unpackDays } = await import("@/lib/wrapped/floor");
    const days = unpackDays(kept);
    if (days) laid = URL.createObjectURL(new Blob([floorOf(days)], { type: "image/svg+xml" }));
  }
  if (laid) root.style.setProperty("--floor", `url("${laid}")`);
  else root.style.removeProperty("--floor");
  if (before) URL.revokeObjectURL(before);
}

/** The days of their year are kept on this phone, and their floor is laid. Too few of them make none (floorDays). */
export async function keepFloor(of: string, days: readonly string[]): Promise<void> {
  const { floorDays, packDays } = await import("@/lib/wrapped/floor");
  const own = floorDays(days);
  if (!own) return;
  try {
    window.localStorage.setItem(MARBLE_DAYS, JSON.stringify({ ...floors(), [of]: packDays(own) }));
  } catch {
    /* storage blocked: Purify's own year stands there */
  }
  await layFloor(of);
}
