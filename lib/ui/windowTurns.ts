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
// The minute holds through a reload and an address typed: the tab keeps the
// moment too (2026-12-26, "Welcome back", a reload, and Keep Plus at once).
//
// What a reader opens is not one of these. A tour they start themselves ends
// as one does, so nothing comes up behind it. The website's word about the app
// (components/marketing/AppNudge.tsx) comes up on a tap, so it waits in no
// order, but it keeps the minute as the others do.

/**
 * "today" is no window but a card: the first week's on the website's Today (components/onboarding/WeekOnToday.tsx). It is
 * last but one, so anything due comes before it, and while it stands nothing comes up over it.
 * "review" is the store's own rating window (components/review/ReviewHost.tsx). It can wait for another day, so it is last.
 * "wrapped" is a page: their year in Purify, which plays once by itself over Today (components/wrapped/WrappedByItself.tsx).
 *
 * In the order they come: what introduces Purify and its release first, then what is a reader's own, then what is offered.
 */
const ORDER = ["questions", "tour", "store", "clergy", "saved", "wrapped", "keep", "gift", "today", "review"] as const;
export type OwnWindow = (typeof ORDER)[number];
/** The website's word about the app: it keeps the minute, and waits for no one. */
type OnTap = "app";

/** Between one that was put away and the next. */
export const APART_MS = 60_000;

/** Where the tab keeps when the last was put away. */
const AWAY_KEY = "purify:window.away";

let up: OwnWindow | null = null;
let lastAway = Number.NEGATIVE_INFINITY;
const waiting = new Set<OwnWindow>();

/** One is due on this page and is looking for its moment: those after it wait. Returns its end. */
export function waitForTurn(which: OwnWindow): () => void {
  waiting.add(which);
  return () => void waiting.delete(which);
}

/** Whether a minute has gone since the last one was put away, on this page or the one loaded before it. */
export function minuteGone(): boolean {
  let last = lastAway;
  try {
    last = Math.max(last, Number(window.sessionStorage.getItem(AWAY_KEY)) || 0);
  } catch {
    // No storage: this page's own memory stands.
  }
  const since = Date.now() - last;
  return since < 0 || since >= APART_MS;
}

/** Whether one has the screen now. */
export function someoneIsUp(): boolean {
  return up !== null;
}

/** Whether it would be given the screen now. */
export function mayTakeTurn(which: OwnWindow): boolean {
  if (up !== null) return up === which;
  if (!minuteGone()) return false;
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
export function endTurn(which: OwnWindow | OnTap): void {
  if (up === which) up = null;
  lastAway = Date.now();
  try {
    window.sessionStorage.setItem(AWAY_KEY, String(lastAway));
  } catch {
    // As above.
  }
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
  try {
    window.sessionStorage.removeItem(AWAY_KEY);
  } catch {
    // As above.
  }
}
