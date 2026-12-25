/**
 * An IntersectionObserver's rootMargin, always one the browser takes.
 *
 * The constructor throws ("rootMargin must be specified as an absolute length
 * or a percentage") on a value such as "--12px" or "-NaNpx", and the throw
 * takes the whole screen down. Margins built from a measured height went
 * wrong that way when the height was read while the element stood above the
 * screen (negative) or before it had a style (NaN): the first-Liturgy guide
 * on iOS, readers' errors of 2026-12-01 to 2026-12-08. Every margin built from
 * a measurement goes through here.
 *
 * Pure: no window.
 */

/** A whole number of pixels, or 0 for anything that is not a finite number. */
export function px(value: number): string {
  if (typeof value !== "number" || !Number.isFinite(value)) return "0px";
  const n = Math.round(value);
  return n === 0 ? "0px" : `${n}px`;
}

/** The root's top pulled down by `inset` pixels (never pushed up), the rest left as it is. */
export function topInset(inset: number): string {
  return insets(inset, 0);
}

/** The root's top pulled down by `top` pixels and its foot pulled up by `bottom` pixels; neither below 0. */
export function insets(top: number, bottom: number): string {
  const inward = (v: number) => px(-Math.max(0, Number.isFinite(v) ? v : 0));
  return `${inward(top)} 0px ${inward(bottom)} 0px`;
}
