"use client";

import { useSyncExternalStore } from "react";

const never = () => () => {};

/**
 * True on the server, and while React takes over markup the server drew; false for anything drawn on the device alone.
 *
 * What a component draws first may depend on how its page came (lib/ui/routeMotion.ts, bySwitch), and the server knows
 * nothing of that: it must be asked only of a component the server did not draw. "Before the first page has opened" is
 * not that question. React takes a page over in parts, the frame first and what stands behind a loading outline later,
 * and by then the frame's effects have run and the first page counts as open: Saints drew eighteen rows where the
 * server had drawn 350, and React threw the page away and drew it again (error 418, found on the website's rehearsal
 * of 2026-12-25).
 */
export function useTakingOver(): boolean {
  return useSyncExternalStore(never, () => false, () => true);
}
