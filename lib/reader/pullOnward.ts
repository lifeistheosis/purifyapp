// The turn to the next chapter at the end of one (the Bible's, components/reader/WayOn.tsx,
// and a book's, components/reading/PartEnd.tsx) asks for a pull the reader means: a gesture that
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
// AND A THUMB IS NOT A STICK (2026-12-28, Ven on Android 121: "when you scroll all the way down it doesnt go to the
// next section"). It rolls back 3 to 8 px as it lifts, and the page drifts 15 to 22 px off its end: with an end 4 px
// deep the hold was called off, and the next pull, begun off the end, never counted. For a finger the end is therefore
// a place, not a line, and since a place is wide, the finger's own way has to count
// (docs/plans/v2.1/pull-onward/README.md). A wheel and a key ask what they always asked.
//
// Pure, with the clock, the finger's height and the page's place passed in (lib/reader/__tests__/pullOnward.test.ts).

/** A wheel's turn after this long a pause is a new gesture; closer, it is the same one (a trackpad's glide). */
export const NEW_WHEEL_GAP_MS = 250;

/** A gesture this recent counts as the reader pulling. */
export const PULL_GESTURE_MS = 1500;

/** This near its end, a wheel and a key find the page at its end. */
export const END_PX = 4;
/** And a finger: a thumb's roll leaves the page up to some twenty px off. Nothing to read stands in these. */
export const FINGER_END_PX = 48;
/** A pull is a finger this far up from where it came down. */
export const PULL_UP_PX = 16;
/** A finger back by more than this from its highest point is going back: a thumb's roll is 3 to 8. */
export const GO_BACK_PX = 32;
/** One long drag that brought the page to its end goes on into the next chapter this far past it, while it is held. */
export const CARRY_ON_PX = 120;

type Finger = {
  down: boolean;
  /** Its height where it came down, or where it last turned back (up the screen is less). */
  from: number;
  /** The highest it has been since. */
  high: number;
  /** Where the page stood as it came down. */
  page: number;
  /** It has gone back, and not up again. */
  back: boolean;
  /** Never once gone back: only such a one is one long drag. */
  one: boolean;
};

export type PullState = {
  /** When the page came to its end, or null while it is not there. */
  endSince: number | null;
  /** The same for a finger, whose end is deeper. */
  nearSince: number | null;
  /** When the reader's latest gesture began (a finger down, a new wheel turn, a key). */
  gestureStart: number;
  /** When the reader last moved anything (a finger moving, a wheel, a key). */
  lastGesture: number;
  lastWheel: number;
  /** The finger, when the latest gesture is one's. */
  finger: Finger | null;
  /** Where the page stands, never past its end. */
  page: number;
};

export function newPullState(): PullState {
  return { endSince: null, nearSince: null, gestureStart: -Infinity, lastGesture: -Infinity, lastWheel: -Infinity, finger: null, page: 0 };
}

/** A finger comes down: a gesture begins. */
export function noteTouchStart(s: PullState, now: number, y: number): void {
  s.gestureStart = now;
  s.finger = { down: true, from: y, high: y, page: s.page, back: false, one: true };
}

/** A finger moves. */
export function noteTouchMove(s: PullState, now: number, y: number): void {
  s.lastGesture = now;
  const f = s.finger;
  if (!f) return;
  f.high = Math.min(f.high, y);
  if (y - f.high > GO_BACK_PX) {
    f.from = f.high = y;
    f.back = true;
    f.one = false;
  } else if (f.from - f.high >= PULL_UP_PX) f.back = false;
}

/** A finger lifts, or is taken away. A pull goes on without it; one long drag does not. */
export function noteTouchEnd(s: PullState): void {
  if (s.finger) s.finger.down = false;
}

/** A wheel turns: a new gesture only after a pause, since a trackpad's glide keeps sending them. */
export function noteWheel(s: PullState, now: number): void {
  if (now - s.lastWheel > NEW_WHEEL_GAP_MS) s.gestureStart = now;
  s.lastWheel = now;
  s.lastGesture = now;
  s.finger = null;
}

/** A key that scrolls: each press is its own gesture. */
export function noteKey(s: PullState, now: number): void {
  s.gestureStart = now;
  s.lastGesture = now;
  s.finger = null;
}

/** Where the page stands, and how far that is from its end: the moment it came there is kept until it leaves. */
export function noteEnd(s: PullState, left: number, page: number, now: number): void {
  s.page = page;
  if (left > END_PX) s.endSince = null;
  else s.endSince ??= now;
  if (left > FINGER_END_PX) s.nearSince = null;
  else s.nearSince ??= now;
}

/** One long drag: down still, and further up than the page could follow. */
function carriesOn(s: PullState, f: Finger): boolean {
  return f.down && f.one && f.from - f.high - (s.page - f.page) >= CARRY_ON_PX;
}

/** The reader is pulling past the end: at the end, with a gesture begun there, and still going. */
export function pullingOnward(s: PullState, now: number): boolean {
  if (now - s.lastGesture >= PULL_GESTURE_MS) return false;
  const f = s.finger;
  if (!f) return s.endSince !== null && s.gestureStart >= s.endSince;
  if (s.nearSince === null || f.back) return false;
  return s.gestureStart >= s.nearSince ? f.from - f.high >= PULL_UP_PX : carriesOn(s, f);
}

/** A pull once begun is held on to, until the page or the finger goes back, or one long drag is let go of. */
export function stillHeld(s: PullState): boolean {
  const f = s.finger;
  if (!f) return s.endSince !== null;
  return s.nearSince !== null && !f.back && (s.gestureStart >= s.nearSince || carriesOn(s, f));
}
