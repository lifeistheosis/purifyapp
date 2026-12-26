// The windows that open by themselves, on whatever page a reader is on: they
// take turns.
//
// Each used to look for itself whether something was on the screen, and open
// when nothing was. Filmed on Today with everything due at once (2026-12-26,
// for January 1): a priest's welcome and a gift's box found the screen free in
// the same tenth of a second and came up together, and as one was put away the
// next came up in its place.
//
// Now a reader meets one at a time, in the order below, and never a second one
// within a minute of putting the first away. A window that is due waits for
// those before it, then opens as the reader comes to a page (each host keeps
// its own rules for which pages, and for how long after they arrive).
//
// What a reader opens is not one of these. A tour they start themselves ends
// as one does, so nothing comes up behind it.

/** In the order they come: what introduces Purify and its release first, then what is a reader's own, then what is offered. */
const ORDER = ["questions", "tour", "store", "clergy", "saved", "keep", "gift"] as const;
export type OwnWindow = (typeof ORDER)[number];

/** Between one that was put away and the next. */
export const APART_MS = 60_000;

let up: OwnWindow | null = null;
let lastAway = Number.NEGATIVE_INFINITY;
const waiting = new Set<OwnWindow>();

/** One is due on this page and is looking for its moment: those after it wait. Returns its end. */
export function waitForTurn(which: OwnWindow): () => void {
  waiting.add(which);
  return () => void waiting.delete(which);
}

/** Whether it would be given the screen now. */
export function mayTakeTurn(which: OwnWindow): boolean {
  if (up !== null) return up === which;
  const since = Date.now() - lastAway;
  if (since >= 0 && since < APART_MS) return false;
  return !ORDER.slice(0, ORDER.indexOf(which)).some((before) => waiting.has(before));
}

/** Takes the screen, before anything is waited for (a script, a profile), so no other comes up meanwhile. */
export function takeTurn(which: OwnWindow): boolean {
  if (!mayTakeTurn(which)) return false;
  up = which;
  waiting.delete(which);
  return true;
}

/** It was put away: the next waits a minute. */
export function endTurn(which: OwnWindow): void {
  if (up === which) up = null;
  lastAway = Date.now();
}

/** It took the screen and never came up (its script did not come, the reader moved on): nobody waits for it. */
export function passTurn(which: OwnWindow): void {
  if (up === which) up = null;
}

/** Test seam. */
export function resetTurnsForTests(): void {
  up = null;
  lastAway = Number.NEGATIVE_INFINITY;
  waiting.clear();
}
