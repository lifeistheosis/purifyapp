/**
 * What stands behind the words in the prayer's own screen, and nothing else in the screen knows which design it is
 * (docs/plans/v2.1/prayer-screen/, "The ground is one part").
 *
 * C, "Only the words" (his pick of 2026-12-28, 15:48 UTC): the palette's own ground and nothing on it, no picture, no
 * grey light, no glow. Its measures are shares of the screen, read from the drawing he picked at his phone's measure, so
 * a short phone keeps them.
 */

import type { CSSProperties } from "react";

import type { Span } from "@/lib/ui/readingPlace";

export type Ground = {
  /** The words' window: come out of nothing, whole, whole until, and gone again. */
  come: number;
  whole: number;
  until: number;
  gone: number;
};

export const ONLY_THE_WORDS: Ground = { come: 0.1, whole: 0.22, until: 0.77, gone: 0.96 };

export const GROUND = ONLY_THE_WORDS;

/** How far under the bar the words are whole, where a short screen's share would leave them under it. */
export const UNDER_BAR_REM = 2.5;

/**
 * The part of the screen the words are read through: the lit line stands over its middle and a prayer is counted at two
 * fifths of it (lib/ui/readingPlace.ts), as on the page. `barFoot` is where the bar ends, `rem` the app's own letter, and
 * `footRoom` what a look's picture takes of the screen's foot: the words are gone before it.
 */
export function bandOf(height: number, { barFoot, rem, footRoom = 0 }: { barFoot: number; rem: number; footRoom?: number }, ground: Ground = GROUND): Span {
  return { top: Math.max(height * ground.whole, barFoot + UNDER_BAR_REM * rem), bottom: Math.min(height * ground.until, height - footRoom) };
}

const share = (n: number) => `${Math.round(n * 1000) / 10}%`;

/** The same measures, for the stylesheet (app/globals.css, "The prayer in a screen of its own"). */
export function groundStyle(ground: Ground = GROUND): CSSProperties {
  return {
    "--words-come": `max(${share(ground.come)}, var(--prayer-bar-foot))`,
    "--words-whole": `max(${share(ground.whole)}, calc(var(--prayer-bar-foot) + ${UNDER_BAR_REM}rem))`,
    "--words-until": share(ground.until),
    "--words-off": share(ground.gone),
    // The same place as a share of the strip at the foot, which begins where the words begin to go.
    "--words-gone": share((ground.gone - ground.until) / (1 - ground.until)),
  } as CSSProperties;
}
