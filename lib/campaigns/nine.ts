// Nine in the evening (2.1, N46; his Yes of 2026-12-26): one short prayer that everyone who prays with Purify says at the same
// hour, each where they are. It is the Trisagion, from the morning prayers' own file, and it stands under Rublev's Trinity.
//
// The prayer, the hour and the icon wait for a priest's word, so they stand in a test build alone.

import { TEST_BUILD } from "@/lib/build/testBuild";
import type { HeadIcon } from "@/lib/prayers/headIcon";

import type { PrayerRef } from "./model";

export const NINE_HERE: boolean = TEST_BUILD;

/** Nine in the evening, by the reader's own clock. */
export const NINE_HOUR = 21;

/** The prayer's own page. */
export const NINE_HREF = "/campaigns/nine";

/** The Holy Trinity, by St Andrei Rublev. */
export const NINE_ICON: HeadIcon = { src: "/icons/prayer/need/trinity.v1.webp", width: 656, height: 820 };

/** The prayer, by where the prayer book keeps it. */
export const NINE_PRAYER: PrayerRef = { rule: "morning", id: "trisagion" };

/** How many prayed at nine, as the board's route may say it one day: this evening, and the evening before. */
export type NineCount = { tonight: number; last_night: number };

/** The same, out of an answer that may not have it: no route says it yet (docs/plans/update-notes/community/pray/counting.sql). */
export function nineCount(said: unknown): NineCount | undefined {
  const { tonight, last_night } = (said ?? {}) as Partial<Record<keyof NineCount, unknown>>;
  const whole = (n: unknown): n is number => typeof n === "number" && Number.isInteger(n) && n >= 0;
  return whole(tonight) && whole(last_night) ? { tonight, last_night } : undefined;
}

/**
 * What the head of the board says: how many have prayed, or the hour alone. This evening's number only from nine on, since
 * before that it is nobody's; and never a zero.
 */
export function nineSays(count: NineCount | null, hour: number): { line: "tonight" | "lastNight"; many: number } | null {
  if (!count) return null;
  if (hour >= NINE_HOUR && count.tonight > 0) return { line: "tonight", many: count.tonight };
  return count.last_night > 0 ? { line: "lastNight", many: count.last_night } : null;
}

/** "1" while the reader wants to be told at nine. On the device alone: the phone says it by itself (lib/push/nine.ts). */
export const NINE_KEPT = "purify:push.nine";

export function nineKept(): boolean {
  try {
    return localStorage.getItem(NINE_KEPT) === "1";
  } catch {
    return false;
  }
}
