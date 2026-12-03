"use client";

import { useCallback } from "react";

import { loadPosition } from "@/lib/reader/position";
import { readToItsEnd, useReadingProgress } from "@/lib/reading/progress";
import { useReadToEnd } from "@/lib/reading/readToEnd";

/**
 * Whether a work ("saint/work") was read to its end on this device
 * (lib/reading/progress.ts, readToItsEnd), for a screen: the reading room's
 * Continue row, the You tab's Pick up and a work's foot. A book opened and
 * scrolled is in the middle of being read, however few its sections (a
 * reader's review, relayed by the owner on 2026-12-03). Nothing on the server
 * and in the first draw: call it once the page has woken.
 */
export function useReadToItsEnd(): (key: string) => boolean {
  const ends = useReadToEnd();
  const progress = useReadingProgress();
  return useCallback(
    (key: string) => {
      const [saint, work] = key.split("/");
      return readToItsEnd(key, progress[key], ends, Boolean(saint && work && loadPosition(saint, work)));
    },
    [ends, progress],
  );
}
