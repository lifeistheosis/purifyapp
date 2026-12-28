/**
 * Space on a computer's prayer pages, its sums (2.1; his note 2 of 2026-12-23): kept here, pure, so the tests can hold
 * them without a browser. The page is measured and moved in components/prayers/service/useSpaceKey.ts.
 *
 * One press begins, and each press after it glides to the next part: the next prayer's first line over the middle of the
 * screen, where the scroll lights it, as Begin sets the first one. A prayer longer than the screen first brings up the
 * line the reader has not seen yet, so no press carries them past words they have not read (and none of those words is
 * counted as prayed, usePassedSteps.ts). After the last prayer it glides to the end of the rule, which answers. Shift and
 * Space goes back: to the beginning of this prayer, then to the one before it, then to the head of the page.
 *
 * Every measure is from the top of the page, but the band's, which is from the top of the screen (lib/ui/readingPlace.ts).
 */

import { ON_PLACE_PX, lineAt } from "@/lib/prayers/easyScroll";
import { HAIR_PX, LIT_AT, placeIn, type Span } from "@/lib/ui/readingPlace";

/** A line of a prayer, and the prayer it stands in. */
export type SpaceLine = Span & { step: string };

export type SpaceMove =
  /** A prayer, from its first line. */
  | { to: "part"; step: string }
  /** Further down the prayer being prayed: the first line not wholly seen yet. */
  | { to: "line"; line: number }
  /** Further down one line taller than the room under the middle: this far into it. */
  | { to: "within"; line: number; into: number }
  /** The end of the rule. */
  | { to: "end" }
  /** The head of the page, where Begin stands. */
  | { to: "head" };

/** Closer than this to where a press would take the page is being there already. */
export const THERE_PX = 4;
/** One row of a line taller than the screen stays in sight, so the eye finds its place. */
export const ROW_PX = 48;

/**
 * What a press does, or null when there is nowhere left to go and Space is the browser's own again. `y` is where the
 * page stands, or where the last press is still taking it, and `foot` how far it can go; `end` is the top of the
 * rule's end.
 */
export function spaceMove({ lines, end, band, y, foot, back }: { lines: readonly SpaceLine[]; end: number | null; band: Span; y: number; foot: number; back: boolean }): SpaceMove | null {
  if (lines.length === 0) return null;
  const reach = (top: number) => Math.min(foot, Math.max(0, top));
  const standsAt = (i: number) => reach(lines[i].top - (placeIn(band, LIT_AT) - HAIR_PX));
  const middle = y + placeIn(band, LIT_AT) + ON_PLACE_PX;
  const lit = lineAt(lines.map((l) => l.top), middle);
  const firstOf = (i: number) => lines.findIndex((l) => l.step === lines[i].step);

  if (back) {
    if (y <= THERE_PX) return null;
    if (lit < 0) return { to: "head" };
    const first = firstOf(lit);
    if (y > standsAt(first) + THERE_PX) return { to: "part", step: lines[first].step };
    return first > 0 ? { to: "part", step: lines[first - 1].step } : { to: "head" };
  }

  if (lit < 0) return { to: "part", step: lines[0].step };
  const seenTo = y + band.bottom + 1;
  let next = lit;
  while (next < lines.length && lines[next].step === lines[lit].step && lines[next].bottom <= seenTo) next += 1;
  if (next === lines.length) {
    return end !== null && reach(end - (placeIn(band) - HAIR_PX)) > y + THERE_PX ? { to: "end" } : null;
  }
  if (next === lit) {
    const into = middle - lines[lit].top + Math.max(ROW_PX, y + band.bottom - middle - ROW_PX);
    return y < foot - THERE_PX ? { to: "within", line: lit, into } : null;
  }
  if (standsAt(next) <= y + THERE_PX) return null;
  return lines[next].step === lines[lit].step ? { to: "line", line: next } : { to: "part", step: lines[next].step };
}

/** What takes Space for itself, by its tag or its role: a press there is never the page's. */
const TAKES_SPACE =
  'a[href], button, input, textarea, select, summary, audio, video, [contenteditable]:not([contenteditable="false"]), ' +
  '[role="button"], [role="link"], [role="tab"], [role="switch"], [role="checkbox"], [role="radio"], [role="slider"], [role="option"], [role="menuitem"], [role="textbox"], [role="combobox"], [role="dialog"]';

/**
 * Whether a press of Space at this element is the page's: not in a field, not on a button, not in a window that is open.
 * `own` is the window the words themselves stand in, the prayer's own screen (2.1): there the press is theirs.
 */
export function spaceIsThePages(at: { closest: (selector: string) => unknown } | null, own: unknown = null): boolean {
  const taker = at?.closest(TAKES_SPACE) ?? null;
  return taker === null || taker === own;
}
