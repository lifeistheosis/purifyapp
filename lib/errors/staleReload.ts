// The window side of lib/errors/staleBuild.ts: load the page again for a part
// of the website's code that did not come, once a minute at most for the same
// page. Used by the error screen (app/error.tsx) and by the errors list's ears
// (components/errors/ErrorReportBridge.tsx), so a stale part met outside a
// render (a tap that loads a screen's code) is mended the same way, and is
// not reported when the reload mends it.

import { isNativeClient } from "@/lib/platform/native";

import { isMixedBuildError, isStaleBuildError, mayReload, reloadKey } from "./staleBuild";

/** Whether this error is a stale part and the page may be loaded again for it now; if so, the time is kept. */
export function claimStaleReload(error: unknown): boolean {
  if (typeof window === "undefined" || !isStaleBuildError(error)) return false;
  // The apps carry one build each and cannot mix two: there the same words are
  // a fault of our own, shown and reported at once, never hidden by a reload.
  if (isMixedBuildError(error) && isNativeClient()) return false;
  const key = reloadKey(window.location.pathname);
  let last: number | null = null;
  try {
    const kept = window.sessionStorage.getItem(key);
    last = kept === null ? null : Number(kept);
  } catch {
    /* storage refused: reload, and hold back by nothing */
  }
  if (!mayReload(Date.now(), last)) return false;
  try {
    window.sessionStorage.setItem(key, String(Date.now()));
  } catch {
    /* storage refused */
  }
  return true;
}

/**
 * The same, for a stale part met while the page still stands (a tap that asks
 * for a screen's code). The page is loaded again only when that can mend it
 * and takes nothing from the reader:
 *  - not with no signal. The part did not come because nothing can, and the
 *    page they are reading would go for the browser's own "no internet".
 *  - not while a field on the page holds words. A post half written, or an
 *    address, would go with the page.
 * Then the failure is reported and the page stays as it is, as before.
 */
export function claimStaleReloadInPlace(error: unknown): boolean {
  if (typeof window === "undefined" || !isStaleBuildError(error)) return false;
  if (window.navigator?.onLine === false || holdsWords(window.document)) return false;
  return claimStaleReload(error);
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
