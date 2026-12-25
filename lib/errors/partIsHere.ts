// A window that opens by itself (a release's tour, a priest's welcome, the end
// of a free week) stands in the frame around every page, where no error screen
// does: a part of its code that did not come took the whole page down with it
// (walked on a built website, 2026-12-25). And each of them is kept on the
// device as shown before it opens, so that reader was never shown it again.
//
// So its code is fetched first, and it opens, and is marked, only once that is
// here. When it does not come, the page a reader is on stays as it is, the
// failure is reported, and the window comes another time.

import { reportError } from "./report";

/** Fetches a part before the window it holds opens by itself: true once it is here, false when it did not come. */
export async function partIsHere(load: () => Promise<unknown>): Promise<boolean> {
  try {
    await load();
    return true;
  } catch (error) {
    reportError({ source: "screen", message: error });
    return false;
  }
}
