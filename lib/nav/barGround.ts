/**
 * How the website's top bar comes in (components/nav/AppNav.tsx; his word, 2026-12-26, with two pictures of the front
 * page, the bar clear and then dark: "ensure the top bar comes in smooth").
 *
 * The bar has a ground and a line of its own once the page has moved. Until now it waited for 32px and then put on all
 * of it in one frame. A fill of 200ms had been there before and was taken out: one turn of the wheel carried a page's
 * words under a bar still clear, and the two were read through each other (2 Kings and Genesis, 2026-11-29). So:
 *
 *  - On a page of words the ground is there from the start. It is the page's own colour, so nothing of it is seen at the
 *    top of a page, and no word is ever read through the bar (app/globals.css, "The website's bar comes in").
 *  - Over a picture the ground comes in with the page, and the line does everywhere: a little for each pixel, whole
 *    after GROUND_OVER, and always a breath behind (GROUND_SOFT). One turn of the wheel fades it in over a quarter of a
 *    second, no frame of it a step the eye can catch, and it goes the same way back.
 *
 * Held by lib/nav/__tests__/barGround.test.ts.
 */

/**
 * The page has gone this far when the ground is whole, in px. The first thing to meet the bar on the front page is its
 * title, after 58px in the lowest window tried (1024 by 600).
 */
export const GROUND_OVER = 40;

/** How long a breath is, in ms: after it, two thirds of what was left to do is done. */
export const GROUND_SOFT = 120;

/** What the page's place asks for: 0 at its top (and above it, where a phone pulls the page down), 1 past GROUND_OVER. */
export function groundAt(scrollY: number): number {
  return Math.min(1, Math.max(0, scrollY / GROUND_OVER));
}

/** Where the ground stands `ms` later, on its way from `now` to `goal`. It lands on the goal itself, never beside it. */
export function nextGround(now: number, goal: number, ms: number): number {
  const next = goal + (now - goal) * Math.exp(-ms / GROUND_SOFT);
  return Math.abs(goal - next) < 0.01 ? goal : next;
}
