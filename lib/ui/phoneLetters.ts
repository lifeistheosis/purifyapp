/**
 * How much larger the phone draws every letter: 1, or what the reader chose
 * in the phone's settings (1.15, 1.3).
 *
 * Android's WebView multiplies every size of letters by it, one a script sets
 * too (an iPhone's app does so since 2.1, lib/ui/phoneTextSize.ts), and leaves the boxes as they are; a computed size holds it already. So
 * a size worked out from what is drawn is divided by this before it is set,
 * or the phone makes it larger a second time and the word no longer fits.
 *
 * Asked of an element with no size of its own written on it, and left so.
 */
export function phoneLetters(el: HTMLElement): number {
  el.style.fontSize = "100px";
  const times = parseFloat(getComputedStyle(el).fontSize) / 100;
  el.style.fontSize = "";
  return times > 0 ? times : 1;
}

const CHANGED = "purify:letters";

/** Said once when the factor has changed under a page that stands (lib/ui/phoneTextSize.ts). */
export function sayPhoneLetters(): void {
  window.dispatchEvent(new Event(CHANGED));
}

/** Runs `again` whenever it has, for whoever works a size out; the answer stops it. */
export function onPhoneLetters(again: () => void): () => void {
  window.addEventListener(CHANGED, again);
  return () => window.removeEventListener(CHANGED, again);
}
