/**
 * The movement of the prayer's own screen, its sums (2.1, his note 83 of 2026-12-28: "make a nice smooth animation when you
 * click begin"). Kept here, pure, so the tests can hold them without a browser; the screen that moves is
 * components/prayers/screen/PrayerScreen.tsx, and the hand that moves it useScreenMove.ts beside it.
 *
 * ONE NUMBER, from 0 (the page as it stands) to 1 (the prayer). Everything that moves is worked out from it: the page goes
 * into the dark, the words rise, the bar comes last. The tap runs it on the app's own curve and time; a finger moves the
 * same number, so a pull catches the screen where it is drawn, on its way up or down.
 *
 * Nothing but transforms and opacities, so a phone moves it without drawing the prayer again.
 */

import { throwMs } from "@/lib/ui/useDraggableSheet";

/** --duration-slow (app/globals.css): large surfaces. */
export const SCREEN_MS = 480;
/** A screen let go near its place settles in no less than this. */
export const SETTLE_MIN_MS = 220;
/** With less motion: a plain fade, in the time a sheet's own takes and a breath more, for a whole screen. */
export const FADE_MS = 200;

const clamp = (n: number) => Math.min(1, Math.max(0, n));

/** --ease-house (app/globals.css), cubic-bezier(0.22, 1, 0.36, 1): how far along the way it is, `t` of its time gone. */
export function house(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const at = (a: number, b: number, u: number) => 3 * a * u * (1 - u) * (1 - u) + 3 * b * u * u * (1 - u) + u * u * u;
  let low = 0;
  let high = 1;
  for (let i = 0; i < 24; i += 1) {
    const u = (low + high) / 2;
    if (at(0.22, 0.36, u) < t) low = u;
    else high = u;
  }
  return at(1, 1, (low + high) / 2);
}

export type Layers = {
  /** The whole screen's own opacity: less motion only. */
  screen: number;
  /** The ground over the page: the page going into the dark. */
  ground: number;
  /** How far below their place the words stand, in px. */
  words: number;
  /** The words' own opacity: on a look, where no dark rises with them. */
  ink: number;
  /** The bar, last to come and first to go. */
  bar: number;
};

export type Way = {
  /** Px the words travel. */
  travel: number;
  /** A soft dark rises with the words (the plain palettes), or the ground alone comes (a look, whose ground is a picture). */
  veiled: boolean;
  /**
   * The words stand somewhere down the prayer, or at its end, and not at their beginning. They would cross the whole page as
   * they go, so they go into the ground first and the page comes back after them (and so the other way round, for a prayer
   * opened at one of its parts).
   */
  amid: boolean;
  /** Less motion: a plain fade, nothing travels. */
  still: boolean;
};

/** Where everything stands at `p`. */
export function layersAt(p: number, { travel, veiled, amid, still }: Way): Layers {
  if (still) return { screen: clamp(p), ground: 1, words: 0, ink: 1, bar: 1 };
  return {
    screen: 1,
    // On a look nothing solid rises with the words, so the page is gone before they are over it.
    ground: veiled && !amid ? clamp(p) : clamp(p / 0.6),
    words: Math.max(0, (1 - p) * travel),
    ink: amid ? clamp((p - 0.45) / 0.55) : veiled ? 1 : clamp((p - 0.2) / 0.5),
    // Once the page's own round buttons, which stand in the same two places, have gone into the dark.
    bar: 1 - clamp((1 - p) / 0.22),
  };
}

/** How many places along the way the movement is written down for the phone to run by itself. */
const STEPS = 30;

/** The number at each step of a movement from `from` to `to`. A flicked screen goes on at the finger's own speed. */
export function wayOf(from: number, to: number, thrown: boolean): number[] {
  return Array.from({ length: STEPS + 1 }, (_, i) => numberAt(i / STEPS, from, to, thrown));
}

/** The number when `t` of the movement's time has gone (0 to 1). */
export function numberAt(t: number, from: number, to: number, thrown: boolean): number {
  return from + (to - from) * (thrown ? clamp(t) : house(clamp(t)));
}

/** How long a movement takes: the whole way in SCREEN_MS, a shorter way in less. */
export function timeOf(from: number, to: number, still: boolean): number {
  const way = clamp(Math.abs(to - from));
  if (still) return Math.round(FADE_MS * way);
  return Math.round(Math.max(Math.min(SETTLE_MIN_MS, SCREEN_MS), SCREEN_MS * Math.sqrt(way)));
}

// ── The finger ───────────────────────────────────────────────────────────
// The sheets' own rules of 2026-12-28 (lib/ui/useDraggableSheet.ts), with their own numbers: one thumb, one feel. How fast it
// left is their one sum, liftSpeed.
// lib/prayers/__tests__/screenMove.test.ts holds the two alike.

/** Movement before a finger is a pull. */
export const SLOP_PX = 6;
/** Pulled this far, or this share of its way where that is less, the screen closes. */
export const CLOSE_PX = 140;
export const CLOSE_SHARE = 0.4;

/**
 * Scrolled by no more than this, the words still stand at their beginning. A thumb that brings them back to it rolls a
 * little the other way as it lifts, and leaves them some pixels short (the checker's find 16, December 28, 2026).
 */
export const AT_START_PX = 32;

/**
 * Where the prayer begins: the room laid over its first words (`lead`), and how far down its scroll it opens (`home`).
 * `whole` is where words stand whole under the bar, and `room` what is left over the first line's own heading once that line
 * stands at its place, which a short screen has less of. What stands before the first line may rise into the soft edge by
 * as much as a pull forgives. Taller than that (the Great Fast's rule for bows at the First Hour) it stands whole, and the
 * first line under it: a pull at the beginning closes the prayer, so nobody could reach what was hidden above.
 */
export function beginsAt(whole: number, room: number): { lead: number; home: number } {
  const over = Math.max(0, Math.ceil(whole - room));
  return { lead: Math.floor(Math.max(whole, room)), home: over > AT_START_PX ? 0 : over };
}

/**
 * What a finger moves that has come `moved` px down since it took the screen, with `left` px of the scroll still above: those
 * first, and then the screen, in the one gesture and with no jump under it.
 */
export function sharedBy(moved: number, left: number): { scroll: number; pulled: number } {
  if (left <= 0) return { scroll: 0, pulled: moved };
  return { scroll: Math.max(0, left - moved), pulled: Math.max(0, moved - left) };
}

/**
 * Where the screen goes when the finger lets it go. `y` is how far below its place the words stand, `went` how far the
 * finger has come since it took the screen, `goal` where the screen was going when it was caught (null: it stood still).
 */
export function letGo({ y, went, v, travel, goal }: { y: number; went: number; v: number; travel: number; goal: 0 | 1 | null }): 0 | 1 {
  // Caught on its way and let go where it was caught, it goes on.
  if (goal !== null && Math.abs(went) < SLOP_PX) return goal;
  // Caught and pulled up, it is not asked to leave, however low it still was.
  if (goal !== null && went < 0) return 1;
  const line = Math.min(CLOSE_PX, travel * CLOSE_SHARE);
  return y + v * 180 > line || (v > 1 && y > -8) ? 0 : 1;
}

/** How long a screen flicked away takes to leave at the finger's own speed, or null for a release that is no flick. */
export function thrownMs(left: number, v: number): number | null {
  return throwMs(left, v);
}
