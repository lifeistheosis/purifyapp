"use client";

// Build 103 note 3, the owner, 2026-12-05: "everytime the plus window comes up
// its laggy". The header's Plus drew the whole sheet inside the tap: all
// fourteen parts (the profile's three frames alone are 403 pieces), the
// reviews and the plans, about 700 pieces: at a phone's speed the tap held
// the phone 0.18 to 0.22s, 0.2 to 0.32s the first time, before it began to rise.
//
// It now rises with what its first screen shows, the first two parts and the
// plans, and the rest is drawn once it has risen, a few parts at a time, each
// once the last is drawn and the phone is free; the library and the reviews
// come with the last parts. The commentary sheet's way (lib/bible/sheetCards.ts,
// build 102 note 4). The tap is lighter; the parts below the first screen
// arrive while the reader is still reading the top.

import { startTransition, useEffect, useState } from "react";

import { whenFree } from "@/lib/bible/sheetCards";
import { SHEET_RISE_MS } from "@/lib/ui/useDraggableSheet";

/**
 * The parts the sheet rises with. At 390x844 and 412x915 its first screen
 * shows the first tile and the top of the second above the plans, both as
 * wide as the sheet; on a computer the right column shows the same two.
 */
export const FIRST_PARTS = 2;

/** The parts drawn each time the phone is free, once the sheet has risen. */
export const PARTS_A_STEP = 3;

/** How many parts stand after `shown`: the next step's worth, never past `total`. */
export function nextParts(shown: number, total: number): number {
  return Math.min(total, shown + PARTS_A_STEP);
}

/**
 * How many of `total` parts the sheet draws now: FIRST_PARTS each time it
 * opens, the next step once it has risen (SHEET_RISE_MS), then a step each
 * time the phone is free, until all stand. Closed, the count stays where it
 * was, so a sheet leaving keeps its parts while it slides away.
 */
export function useSheetParts(open: boolean, total: number): number {
  const [shown, setShown] = useState(FIRST_PARTS);
  const [wasOpen, setWasOpen] = useState(open);
  // Opened again: back to the first screen's, in this same drawing, so the
  // tap never draws more than the first screen.
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setShown(FIRST_PARTS);
  }
  useEffect(() => {
    if (!open || shown >= total) return;
    const grow = () => startTransition(() => setShown((n) => nextParts(n, total)));
    if (shown <= FIRST_PARTS) {
      const risen = window.setTimeout(grow, SHEET_RISE_MS);
      return () => window.clearTimeout(risen);
    }
    return whenFree(grow);
  }, [open, shown, total]);
  return Math.min(shown, total);
}
