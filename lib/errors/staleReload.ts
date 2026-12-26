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
//
// THE WEBSITE IS ASKED FIRST. A page is only ever loaded again when the
// website has just answered for it. The browser's own word for a signal
// (navigator.onLine) is yes on any network: on Wi-Fi with no internet behind
// it, on a weak signal, or with the website down for a moment, the page went
// for the browser's own error page, where today's site shows the wall and its
// Try again gives the page back (the small push's check, 2026-12-26). And
// what a reader wrote is never given up for it: once they have written
// something on a page, it is not loaded again by itself.

import { onTheWay } from "@/lib/nav/going";
import { isNativeClient } from "@/lib/platform/native";
import { isRouteExiting } from "@/lib/ui/routeTransition";

import { isMixedBuildError, isStaleBuildError, mayReload, reloadKey } from "./staleBuild";

/**
 * How long a page that has asked to be loaded again is taken to be on its way
 * out. Another part that does not come in that time goes with it, neither
 * shown nor reported; past it the new page has not come, and the error screen
 * says so.
 */
export const LEAVING_MS = 10_000;

/** How long the website has to answer. Past it the page stays, or the error screen shows. */
export const ASK_MS = 3_000;

/** Between two asks while nothing answers. */
const AGAIN_MS = 400;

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
 *  - not once they have written something on it, or while a field holds words.
 *    A post half written, or an address, would go with the page.
 * Then the failure is reported and the page stays as it is, as before.
 */
export function reloadMendsInPlace(error: unknown): boolean {
  if (!reloadMends(error)) return false;
  if (leaving()) return true;
  return justTapped() && window.navigator.onLine !== false && !wroteHere() && !holdsWords(window.document);
}

/** Whether the reader has just tapped or typed: what fails now is most likely what they asked for. */
export function justTapped(): boolean {
  return typeof window !== "undefined" && window.navigator?.userActivation?.isActive === true;
}

/**
 * The website's answer to a small ask at one of its own addresses, from the network itself and never from a store (its own
 * offline worker, public/sw.js, lets every HEAD by). While nothing answers it is asked again, for ASK_MS at most: a signal
 * that is gone for a second or two is back by then. Null when no answer came.
 */
async function ask(address: string): Promise<Response | null> {
  const stop = new AbortController();
  const late = setTimeout(() => stop.abort(), ASK_MS);
  try {
    for (;;) {
      try {
        return await fetch(address, { method: "HEAD", cache: "no-store", signal: stop.signal });
      } catch {
        await new Promise((resolve) => setTimeout(resolve, AGAIN_MS));
        if (stop.signal.aborted) return null;
      }
    }
  } finally {
    clearTimeout(late);
  }
}

let asking: Promise<boolean> | null = null;

/** Whether the website answers for the page that is open. An app carries its pages: they are always there. */
export function siteAnswers(): Promise<boolean> {
  if (isNativeClient()) return Promise.resolve(true);
  if (window.navigator?.onLine === false) return Promise.resolve(false);
  asking ??= ask(window.location.pathname + window.location.search)
    .then((said) => said?.ok === true)
    .finally(() => (asking = null));
  return asking;
}

/** The part's own address, in Turbopack's words for one that did not come. */
const PART = /Failed to load chunk (\/_next\/static\/\S+)/;

/**
 * What the website says of a part that did not come. "gone": it has no such part any more, and only a page loaded again
 * brings what the reader asked for. "there": the signal flickered, and asking for it once more brings it. "silent": no
 * answer. A part of another build, which names no address, is gone by its nature; an app's own part is there.
 */
export async function whatOfThePart(error: unknown): Promise<"gone" | "there" | "silent"> {
  // The page is on its way out already, and this goes with it.
  if (leaving()) return "gone";
  if (isNativeClient()) return "there";
  const address = PART.exec(error instanceof Error ? error.message : "")?.[1];
  if (!address) return "gone";
  if (window.navigator?.onLine === false) return "silent";
  const said = await ask(address);
  if (!said) return "silent";
  return said.ok ? "there" : said.status === 404 || said.status === 410 ? "gone" : "silent";
}

/**
 * Loads the page again for a part that did not come, if that gives it back and takes nothing: the website answers for
 * it, the reader is still on it and not on their way to another, and has written nothing on it. True once it is on its
 * way; false, and the page stays, or the error screen says so. `first` is called as it goes, to keep what the page that
 * comes takes up again (a tour that was asked for).
 */
export async function mendByReload(error: unknown, wanted: () => boolean = () => true, first?: () => void): Promise<boolean> {
  if (leaving()) return true;
  if (!reloadMends(error) || wroteHere()) return false;
  const at = window.location.pathname;
  if (!(await siteAnswers())) return false;
  // Asked again after the wait: a reader goes on tapping and writing meanwhile.
  if (!wanted() || window.location.pathname !== at || onTheWay() || isRouteExiting() || wroteHere() || holdsWords(window.document)) return false;
  first?.();
  reloadForStalePart();
  return true;
}

/** Loads the page again for a part that did not come, once, and keeps when. Never from a drawing, and never before the website has answered (mendByReload). */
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

/** The page a reader has written something on since it opened, or null. */
let wroteOn: string | null = null;

/**
 * Told of every letter typed (components/errors/ErrorReportBridge.tsx). A field can be asked what it holds only while it
 * stands: a reply is gone from the page by the time the error screen is there, and a post begun and closed is kept by
 * the page with no field to show it.
 */
export function noteWriting(target: EventTarget | null): void {
  const field = target as Partial<HTMLInputElement> | null;
  if (field?.tagName === "TEXTAREA" || field?.isContentEditable || (field?.tagName === "INPUT" && WRITTEN.test(field.type ?? ""))) {
    wroteOn = window.location.pathname;
  }
}

/** Another page has opened, or the page was drawn afresh: nothing is written on it yet. */
export function forgetWriting(): void {
  wroteOn = null;
}

/** Whether the reader has written something on this page since it opened, sent or not. */
export function wroteHere(): boolean {
  return wroteOn !== null && wroteOn === window.location.pathname;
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
  asking = null;
  wroteOn = null;
}
