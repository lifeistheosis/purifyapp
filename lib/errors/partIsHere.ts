// A window that opens by itself (a release's tour, a priest's welcome, the end
// of a free week) stands in the frame around every page, where no error screen
// does: a part of its code that did not come took the whole page down with it
// (walked on a built website, 2026-12-25). And each of them is kept on the
// device as shown before it opens, so that reader was never shown it again.
//
// So its code is fetched first, and it opens, and is marked, only once that is
// here. When it does not come, the page a reader is on stays as it is, the
// failure is reported, and the window comes another time.
//
// A window that a TAP opens is another matter (partForTap, below): the reader
// is waiting for it, so what can be mended is mended, and what cannot is said.

import { isNativeClient } from "@/lib/platform/native";

import { sayItDidNotLoad } from "./didNotLoad";
import { reportError } from "./report";
import { mendByReload, whatOfThePart } from "./staleReload";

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

/**
 * Fetches the part of a window that the reader's tap opens: the part, or null when it did not come. It takes nothing with
 * it (components/ui/openedByTap.tsx): the page stays as it is, with whatever is written on it.
 *
 * The website is asked about the part. It has it still: the signal flickered, and the part is asked for once more. It has
 * no such part any more, since it was updated after this page was opened: the page is loaded again, where that takes
 * nothing from the reader (mendByReload). It does not answer, or the reader has written something here: a line says that
 * it did not load, and the next tap asks again.
 *
 * `wanted` is asked after each wait: a reader who has closed the window or left the page is told nothing. `first` is called
 * as the page is loaded again, for what is to go on in the page that comes.
 */
export async function partForTap<T>(load: () => Promise<T>, wanted: () => boolean, first?: () => void): Promise<T | null> {
  let failed: unknown;
  try {
    return await load();
  } catch (error) {
    failed = error;
  }
  let part = await whatOfThePart(failed);
  if (part === "there" && wanted()) {
    try {
      return await load();
    } catch (error) {
      failed = error;
      // An app's own part, asked for twice: only the page loaded again can bring it.
      part = isNativeClient() ? "gone" : "silent";
    }
  }
  if (!wanted()) return null;
  if (part === "gone" && (await mendByReload(failed, wanted, first))) return null;
  if (!wanted()) return null;
  reportError({ source: "screen", message: failed });
  sayItDidNotLoad();
  return null;
}
