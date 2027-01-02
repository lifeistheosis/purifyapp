// What is read stays in sight while the reader's settings are open (note 23:
// "better reader settings design and function"). The sheet is low, the page
// above it is in full light, and each change is seen there as it is made. The
// sums of that, in px of the window; components/reader/settings/PageInSight.tsx
// does what they say.

/** What something covers of the window, from its top to its foot. */
export type Span = { top: number; foot: number };

/** The share of the open window above the sheet that what is read must fill before the page is left where it stands. */
export const ENOUGH = 0.45;

/**
 * How far the page goes so that what is read stands above the sheet: 0 where
 * enough of it does already. Before its beginning (the chapter's name and what
 * stands under it) the page goes on to the first words, and past its end back
 * to the last ones. More than 0 is on, as a scroll is.
 */
export function wayIntoSight(text: Span, open: Span): number {
  const room = open.foot - open.top;
  if (room <= 0 || text.foot <= text.top) return 0;
  const shown = Math.min(text.foot, open.foot) - Math.max(text.top, open.top);
  if (shown >= room * ENOUGH || shown >= text.foot - text.top) return 0;
  return text.top > open.top ? text.top - open.top : Math.min(0, text.foot - open.foot);
}

/** Where a verse stands against the top of the window: `under` it by so much, or with such a share of it `past`. */
export type Held = { under: number } | { past: number };

/** The place of a verse, to hold it there while its letters change. */
export function heldAt(verse: Span, top: number): Held {
  const tall = verse.foot - verse.top;
  return verse.top >= top || tall <= 0 ? { under: verse.top - top } : { past: (top - verse.top) / tall };
}

/** How far the page goes so that the verse, as tall as it is now, stands where it was held. */
export function wayBack(held: Held, verse: Span, top: number): number {
  const want = "under" in held ? top + held.under : top - held.past * (verse.foot - verse.top);
  return verse.top - want;
}

/** How high the sheet may stand when it opens, as a share of the window. */
export const REST_MOST = 0.56;
/** A window lower than this is a phone on its side: the sheet stands beside the page there, whole. */
export const LOW_WINDOW = 500;

/** What the sheet leaves open of the window: what is over it, and on a phone on its side, where it stands beside the page, the whole height. */
export function openBeside(top: number, rest: number, window: number): Span {
  return { top, foot: window < LOW_WINDOW ? window : window - rest };
}

/** The height the sheet opens at: to the foot of what it shows first, never over `REST_MOST`, and whole on a phone on its side. */
export function restHeight(foot: number, tall: number, window: number): number {
  if (window < LOW_WINDOW) return tall;
  return Math.min(tall, foot, Math.round(window * REST_MOST));
}
