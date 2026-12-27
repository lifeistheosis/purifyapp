"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { cameBack } from "@/lib/ui/scrollReset";

/**
 * What a reader had open on a page, for when they come back to it: a chapter
 * of the prayer book (components/prayers/PrayerBookContents.tsx), "Every day
 * of the plan" (components/plans/PlanPath.tsx). A row in it leads to another
 * page, and Back used to find it shut, so the row was gone from under the
 * reader's thumb.
 *
 * As a council's Father is kept (lib/councils/fatherShown.ts): for the visit,
 * in memory, by the page's address, and given back only to a reader who came
 * back by a step through history. A visit that goes forward begins as the
 * page does.
 */
const kept = new Map<string, unknown>();

/** How many are kept. A reader's way back is rarely this deep. */
const KEEP = 24;

/** The reader opened or shut it: this is what stands open now. */
export function keepOpen(key: string, now: unknown): void {
  kept.delete(key);
  kept.set(key, now);
  if (kept.size > KEEP) kept.delete(kept.keys().next().value as string);
}

/** What stood open when the reader left, if they have come back; else what the page begins with. */
export function openKept<T>(key: string, first: T): T {
  return kept.has(key) && cameBack() ? (kept.get(key) as T) : first;
}

/**
 * `begin`: what to open as the page is drawn, so on Back it has its right
 * length before the reader's place is put back (lib/ui/returnPlace.ts). The
 * server and a page loaded afresh have nothing kept, so both draw `first`.
 * `keep`: called with what is open after each tap.
 */
export function useOpenKept<T>(part: string, first: T): { begin: T; keep: (now: T) => void } {
  const key = `${usePathname() ?? ""} ${part}`;
  const [begin] = useState(() => openKept(key, first));
  // A visit that went forward lets go of what an earlier one had open.
  useEffect(() => {
    if (!cameBack()) kept.delete(key);
  }, [key]);
  const keep = useCallback((now: T) => keepOpen(key, now), [key]);
  return { begin, keep };
}

/** Test seam. */
export function resetOpenKeptForTests(): void {
  kept.clear();
}
