// The one way the app opens its search.
//
// Search is one full screen, the same from anywhere (components/search/
// CommandPalette.tsx, mounted once in the root frame). Opened from inside a
// place it starts turned to that place, so a caller names the place it stands
// in: `openSearch("theology")` from Theology, `openSearch("bible")` from the
// Bible. With no place named, the screen reads the place from the address
// the reader is on, so the bar's magnifier on Theology opens on Theology too,
// and anywhere that is not a place opens on Everything. `openSearch("all")`
// opens on Everything wherever the reader is.
//
// A CustomEvent on window rather than context, because the callers and the
// screen are mounted in different trees (a page's own field, the bar, a
// sheet). The names a place may take are in ./places.ts (PLACES); a name it
// does not know opens on Everything rather than failing.

/** Dispatched on window to open the search from anywhere. */
export const SEARCH_OPEN_EVENT = "purify:search-open";

/**
 * What an opening says: the place it was opened from, when it names one; the words it begins with, when it has them;
 * and the button or field it was opened by, which the search comes out of and goes back into (N18).
 */
export type SearchOpenDetail = { place?: string; words?: string; from?: Element };

/**
 * Open the one search, turned to `place` when one is given, with `words` typed already where they are given. A button
 * that shows a magnifier passes itself as `from`.
 */
export function openSearch(place?: string, words?: string, from?: Element | null): void {
  if (typeof window === "undefined") return;
  const detail: SearchOpenDetail = { ...(place ? { place } : {}), ...(words ? { words } : {}), ...(from ? { from } : {}) };
  window.dispatchEvent(new CustomEvent<SearchOpenDetail>(SEARCH_OPEN_EVENT, { detail }));
}

/** The place an opening named, read safely from any event that arrives under the name. */
export function placeOf(event: Event): string | undefined {
  const detail = (event as CustomEvent<unknown>).detail;
  if (!detail || typeof detail !== "object") return undefined;
  const place = (detail as { place?: unknown }).place;
  return typeof place === "string" && place.trim() ? place.trim() : undefined;
}

/** The words an opening brought with it, or none. */
export function wordsOf(event: Event): string {
  const words = (event as CustomEvent<{ words?: unknown } | null>).detail?.words;
  return typeof words === "string" ? words.trim() : "";
}

/** The button or field an opening was asked by; none for a computer's keys. */
export function openerOf(event: Event): Element | null {
  const from = (event as CustomEvent<{ from?: unknown } | null>).detail?.from;
  return typeof Element !== "undefined" && from instanceof Element ? from : null;
}
