/**
 * A step inside a page that is several by its # (a book, and each of its
 * chapters a place on it: components/saints/useWorkPlace.ts), and whether it
 * went on to a new one or through what the reader had read.
 *
 * The browser says such a step twice: `popstate`, in the moment of it, and
 * `hashchange`, in a task of its own after. Between the two it puts the page
 * at the number it kept. A page that heard the second alone was still the
 * chapter being left when the number was set; then the page behind was drawn
 * in above the reader, and they stood 300 to 1,100px from the canon they had
 * tapped. On an idle machine the two fall in one frame and nothing shows: it
 * was a finger on a working phone that met it (the check of Android 130, on
 * the canons of Ancyra; the same in every Father's book). So the step is
 * heard as it is made.
 *
 * And a step through history brings the reader back to a place, where a step
 * of the page's own opens a chapter at its top. The browser does not say
 * which it was, so the page says its own before it takes them (stepTo), and
 * a link of the page that was tapped is known by its tap
 * (lib/ui/returnPlace.ts). Any other is back, or forward again.
 *
 * No React here, so it can be tested with a stubbed window.
 */

import { isAddressOf } from "@/lib/nav/addressOpening";
import { keepPart, keepTappedPart, type Row } from "@/lib/ui/returnPlace";

/** The part the page is stepping to of its own accord, from before the step until the browser has told all of it. */
let own: string | null = null;
let through = false;

/** Whether the part on the page was come to by a step through history: back to it, or forward to it again. */
export function steppedThrough(): boolean {
  return through;
}

/**
 * Step to the part at `hash`. What is left is kept for the way back: the link
 * that was tapped, else `seen`, what the reader was at.
 */
export function stepTo(hash: string, seen: () => Row | null): void {
  keepPart(hash, seen);
  own = hash;
  through = false;
  window.location.hash = hash;
}

/**
 * Hear every step inside the page at `pathname`, in the moment it is made.
 * Returns the way to stop. A step to another page is that page's: the one
 * being left is not drawn anew for it.
 */
export function onPartStep(pathname: string, stepped: () => void): () => void {
  const made = () => {
    if (!isAddressOf(pathname)) return;
    through = window.location.hash !== own && !keepTappedPart();
    stepped();
  };
  // The same step told again, for a browser that left the first out: what it was is known already.
  const told = () => {
    own = null;
    stepped();
  };
  window.addEventListener("popstate", made);
  window.addEventListener("hashchange", told);
  return () => {
    window.removeEventListener("popstate", made);
    window.removeEventListener("hashchange", told);
  };
}

/** Test seam. */
export function resetPartStepForTests(): void {
  own = null;
  through = false;
}
