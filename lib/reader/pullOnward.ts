// The turn to the next chapter at the end of one (the Bible's KeepScrolling,
// a work's KeepReading) asks for a pull the reader means: a gesture that
// begins with the page already at its end. A fling that runs out at the end
// does not turn the page.
//
// WHY. A reader's report, 2026-11-30, on Android 1.9: "When I scroll through
// the commentaries or select books, everything works normally while my finger
// is touching the screen. However, immediately after I release my finger, the
// page automatically jumps back to the top." Measured on the branch at phone
// size: a swipe that reached the end of The Great Catechism's Prologue turned
// the page to its chapter 2 and stood it at its top 450ms after the finger
// lifted (scrollY 1643 to 0, the address to #s2). The turn asked only that the
// page be at its end within 1.5s of any gesture, so the swipe that brought it
// there was taken as the pull past it. A Father's commentary has short
// chapters, so nearly every swipe ended at an end and turned the page.
//
// Pure, with the clock passed in (lib/reader/__tests__/pullOnward.test.ts).

/** A wheel's turn after this long a pause is a new gesture; closer, it is the same one (a trackpad's glide). */
export const NEW_WHEEL_GAP_MS = 250;

/** A gesture this recent counts as the reader pulling. */
export const PULL_GESTURE_MS = 1500;

export type PullState = {
  /** When the page came to its end, or null while it is not there. */
  endSince: number | null;
  /** When the reader's latest gesture began (a finger down, a new wheel turn, a key). */
  gestureStart: number;
  /** When the reader last moved anything (a finger moving, a wheel, a key). */
  lastGesture: number;
  lastWheel: number;
};

export function newPullState(): PullState {
  return { endSince: null, gestureStart: -Infinity, lastGesture: -Infinity, lastWheel: -Infinity };
}

/** A finger comes down: a gesture begins. */
export function noteTouchStart(s: PullState, now: number): void {
  s.gestureStart = now;
}

/** A finger moves. */
export function noteTouchMove(s: PullState, now: number): void {
  s.lastGesture = now;
}

/** A wheel turns: a new gesture only after a pause, since a trackpad's glide keeps sending them. */
export function noteWheel(s: PullState, now: number): void {
  if (now - s.lastWheel > NEW_WHEEL_GAP_MS) s.gestureStart = now;
  s.lastWheel = now;
  s.lastGesture = now;
}

/** A key that scrolls: each press is its own gesture. */
export function noteKey(s: PullState, now: number): void {
  s.gestureStart = now;
  s.lastGesture = now;
}

/** Where the page stands: the moment it came to its end is kept until it leaves it. */
export function noteEnd(s: PullState, atEnd: boolean, now: number): void {
  if (!atEnd) s.endSince = null;
  else if (s.endSince === null) s.endSince = now;
}

/** The reader is pulling past the end: at the end, with a gesture begun there, and still going. */
export function pullingOnward(s: PullState, now: number): boolean {
  return s.endSince !== null && s.gestureStart >= s.endSince && now - s.lastGesture < PULL_GESTURE_MS;
}
