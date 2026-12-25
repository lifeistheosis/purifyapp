/**
 * The two rules every View Transition this app starts keeps (readers' errors
 * of 2026-12-01 to 2026-12-08: "Transition was aborted because of invalid
 * state", most of the list, on Android above all).
 *
 * The browser aborts a transition when the page goes to the background
 * ("Document hidden"), when the screen changes size (the keyboard, a turn of
 * the phone: "Viewport size changed") or when it cannot picture the page
 * ("Prepaint layout check failed"). The change itself still happens; only the
 * transition's promises are refused, and a refused promise nobody waits on is
 * an "unhandledrejection" the errors list hears.
 *
 * So: no transition is started while the page is hidden, and every promise of
 * one that is started has a catch.
 */

export type TransitionPromises = {
  ready?: Promise<unknown>;
  finished?: Promise<unknown>;
  updateCallbackDone?: Promise<unknown>;
};

/** Whether a transition may be started now: never while the page is in the background. */
export function pageShown(): boolean {
  return typeof document === "undefined" || document.visibilityState !== "hidden";
}

/** Gives each of a transition's promises a catch, so a transition the browser aborts is never an unhandled rejection. */
export function quiet<T extends TransitionPromises>(transition: T): T {
  for (const p of [transition.ready, transition.finished, transition.updateCallbackDone]) {
    if (p && typeof p.catch === "function") p.catch(() => {});
  }
  return transition;
}
