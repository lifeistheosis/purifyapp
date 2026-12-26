// The window side of lib/errors/staleBuild.ts: load the page again for a part
// of the website's code that did not come, once a minute at most for the same
// page. Used by the error screen (app/error.tsx) and by the errors list's ears
// (components/errors/ErrorReportBridge.tsx), so a stale part met outside a
// render (a tap that loads a screen's code) is mended the same way, and is
// not reported when the reload mends it.
//
// ASKING AND DOING ARE TWO THINGS. React may draw an error screen, throw that
// drawing away and draw it again before one stands. Until 2.1 the drawing that
// asked also wrote down that the page was being loaded again, so the one that
// stood was told "it just was": the wall, and no reload, each time a tap asked
// for a part that was gone (walked on a built website, 2026-12-25; a page in
// development draws the screen once and never showed it). So a drawing only
// asks, as often as it likes, and what stands loads the page again, once.
// scripts/reader-errors-walk.mjs walks it on a built website.

import { isNativeClient } from "@/lib/platform/native";

import { isMixedBuildError, isStaleBuildError, mayReload, reloadKey } from "./staleBuild";

/**
 * How long a page that has asked to be loaded again is taken to be on its way
 * out. Another part that does not come in that time goes with it, neither
 * shown nor reported; past it the new page has not come, and the error screen
 * says so.
 */
export const LEAVING_MS = 10_000;

let leftAt = Number.NEGATIVE_INFINITY;

const leaving = (): boolean => Date.now() - leftAt < LEAVING_MS;

/** Whether a reload is what brought the page that is open. */
function broughtByReload(): boolean {
  try {
    const [came] = window.performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    return came?.type === "reload";
  } catch {
    return false;
  }
}

/** When this page was last loaded again for a stale part, as the tab keeps it, or null. */
function lastReload(): number | null {
  const key = reloadKey(window.location.pathname);
  try {
    const kept = window.sessionStorage.getItem(key);
    if (kept !== null) return Number(kept);
    // A store that is full reads well and keeps nothing: try it.
    window.sessionStorage.setItem(`${key}:try`, "1");
    window.sessionStorage.removeItem(`${key}:try`);
    return null;
  } catch {
    // Nowhere to keep it. A page that a reload brought is then not loaded
    // again, or a part that is gone for good would load it without end.
    return broughtByReload() ? Date.now() : null;
  }
}

/**
 * Whether this error is a part of the code that loading the page again mends,
 * and the page may be loaded again for it now. It only asks, and gives the
 * same answer however often it is asked: reloadForStalePart() does it.
 */
export function reloadMends(error: unknown): boolean {
  if (typeof window === "undefined" || !isStaleBuildError(error)) return false;
  const app = isNativeClient();
  // The apps carry one build each and cannot mix two: there the same words are
  // a fault of our own, shown and reported at once, never hidden by a reload.
  if (app && isMixedBuildError(error)) return false;
  if (leaving()) return true;
  // With no signal nothing brings the part, and the page would go for the
  // browser's own "no internet". The error screen stands instead, and its Try
  // again gives the page back. An app carries its pages and needs no signal.
  if (!app && window.navigator?.onLine === false) return false;
  // The clock is read last. Where the tab keeps nothing lastReload() answers
  // with the clock itself, and read before it, it was a moment behind: a clock
  // set back, which lets the page be loaded again.
  const last = lastReload();
  return mayReload(Date.now(), last);
}

/**
 * The same, for a stale part met while the page still stands. The page is
 * loaded again only when that can mend it and takes nothing from the reader:
 *  - only for a part they have just tapped or typed for. One the page fetches
 *    by itself (the selection tool as a text opens, a window that opens on its
 *    own) is not worth the page they are reading: it most often failed for a
 *    weak signal, and it comes with the next page.
 *  - not with no signal. The part did not come because nothing can, and the
 *    page would go for the browser's own "no internet".
 *  - not while a field on the page holds words. A post half written, or an
 *    address, would go with the page.
 * Then the failure is reported and the page stays as it is, as before.
 */
export function reloadMendsInPlace(error: unknown): boolean {
  if (!reloadMends(error)) return false;
  if (leaving()) return true;
  const { navigator, document } = window;
  return navigator?.userActivation?.isActive === true && navigator.onLine !== false && !holdsWords(document);
}

/** Loads the page again for a part that did not come, once, and keeps when. Never from a drawing. */
export function reloadForStalePart(): void {
  if (leaving()) return;
  leftAt = Date.now();
  try {
    window.sessionStorage.setItem(reloadKey(window.location.pathname), String(leftAt));
  } catch {
    /* nowhere to keep it: lastReload() asks what brought the page instead */
  }
  window.location.reload();
}

/** The kinds of field whose value is words a reader wrote; a box to tick has a value of its own. */
const WRITTEN = /^(?:text|search|email|url|tel|password|number|date|month|week|time|datetime-local)$/;

/** Whether a field on the page holds something the reader wrote. */
export function holdsWords(doc: Pick<Document, "querySelectorAll"> | undefined): boolean {
  if (!doc) return false;
  for (const field of doc.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("textarea, input")) {
    if ((field.tagName === "TEXTAREA" || WRITTEN.test(field.type)) && field.value.trim() !== "") return true;
  }
  for (const box of doc.querySelectorAll<HTMLElement>('[contenteditable]:not([contenteditable="false"])')) {
    if ((box.textContent ?? "").trim() !== "") return true;
  }
  return false;
}

/** Test seam. */
export function __resetStaleReload(): void {
  leftAt = Number.NEGATIVE_INFINITY;
}
