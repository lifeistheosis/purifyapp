// How a turn of the wheel steps through a reader's choices (components/bible/WheelPicker.tsx).
//
// A mouse's notch is one step, whatever its size: Chrome on Windows sends 100
// pixels a notch, a Mac's mouse a few pixels at a time. A trackpad's glide
// sends many small amounts, and steps once for every STEP_PX of travel. No
// event steps more than once, so a hard flick cannot skip past the choice a
// reader was looking for.

/** Pixels of travel for one step. */
export const STEP_PX = 40;

/** A wheel event's travel in pixels, whatever unit the device reports it in. */
export function wheelPixels(deltaY: number, deltaMode: number, pageHeight: number): number {
  if (deltaMode === 1) return deltaY * 16; // lines
  if (deltaMode === 2) return deltaY * pageHeight; // pages
  return deltaY;
}

/** The step an event takes, with the travel the last ones left over, and what it leaves for the next. */
export function stepOf(carried: number, px: number): { step: -1 | 0 | 1; carried: number } {
  // A turn the other way starts afresh, so a reader changing their mind is answered at once.
  const total = Math.sign(carried) !== 0 && Math.sign(carried) !== Math.sign(px) ? px : carried + px;
  if (Math.abs(total) < STEP_PX) return { step: 0, carried: total };
  return { step: total > 0 ? 1 : -1, carried: 0 };
}

/** The choice a step lands on: it stops at either end, never wrapping round. */
export function stepTo(index: number, step: -1 | 0 | 1, count: number): number {
  return Math.min(Math.max(index + step, 0), Math.max(count - 1, 0));
}
