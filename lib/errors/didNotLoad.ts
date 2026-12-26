// What a tap asked for did not come, and the page stays as it is: one line at the foot says so, so that a tap is never
// left with nothing to show for it (components/errors/DidNotLoad.tsx).

const EVENT = "purify:did-not-load";

/** Say that what the reader tapped for did not load. */
export function sayItDidNotLoad(): void {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(EVENT));
}

/** Told each time; the answer stops it. */
export function onDidNotLoad(run: () => void): () => void {
  window.addEventListener(EVENT, run);
  return () => window.removeEventListener(EVENT, run);
}
