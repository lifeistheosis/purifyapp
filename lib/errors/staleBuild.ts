// A screen that failed only because the website changed under it (2.0; his
// word, 2026-11-29: "mid showcase it hits a wall and then refreshes and fixes
// itself (fix it so that there is no hit a wall bug)").
//
// The website takes silent drops several times an hour, and a reader's page
// keeps the build it was loaded from. When it asks for a part of that build
// the new one no longer has (a screen's code, loaded the first time it is
// opened), the part does not come and the screen fails: "We hit a wall."
// (app/error.tsx). Loading the page afresh brings the new build, and the
// screen with it. So such a failure loads the page again at once, and the
// wall is not shown. Once: a page that fails the same way again within the
// minute shows the wall, so nothing can reload without end.
//
// The version the page was made from is also told to the server on every move
// between pages (next.config.ts, deploymentId), so a move after a drop loads
// the page whole rather than piecing new parts into old.
//
// Pure: no React, no window.

/** Whether an error is a part of the website's code that did not come. */
export function isStaleBuildError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const { name, message } = error as { name?: unknown; message?: unknown };
  if (name === "ChunkLoadError") return true;
  const text = typeof message === "string" ? message : "";
  if (/Loading (CSS )?chunk \S+ failed|Failed to load chunk|Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module/i.test(text)) return true;
  return isMixedBuildError(error);
}

/** Whether an error is one build's part calling into another's (SKEW, below). */
export function isMixedBuildError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const { message } = error as { message?: unknown };
  return typeof message === "string" && SKEW.test(message.trim());
}

// Turbopack's own wording for a part that did not come ("Failed to load
// chunk /_next/static/chunks/x.js?dpl=<an older deploy>") was not in the list
// above until readers' errors of 2026-12-01 to 2026-12-08 showed it, so those
// screens showed the wall and were reported.
//
// A part from one build calling into a part from another: the minified call
// "(0 , E.u)(...)" finds no "u" because the two builds named their exports
// differently ("(0 , E.u) is not a function"). Seen only on the website, only
// from tabs older than the newest of many deploys a day, on screens with
// nothing in common (/saints, /account, /prayers/today, /calendar), and never
// in the apps, which carry one build each and cannot mix: so it is the same
// silent drop, and loading the page afresh mends it. A real fault of this
// shape fails again after the reload, and is then shown and reported.
const SKEW = /^\(0\s*,\s*[\w$]+\.[\w$]+\) is not a function$/;

/** How long after one reload another for the same page is held back. */
export const RELOAD_WINDOW_MS = 60_000;

/** Whether the page may be loaded again now, given when it last was for this reason (null: never). */
export function mayReload(now: number, last: number | null): boolean {
  return last === null || !Number.isFinite(last) || now - last > RELOAD_WINDOW_MS || now < last;
}

/** Where the time of the last such reload is kept, for the page it was on. */
export function reloadKey(pathname: string): string {
  return `purify:stale-reload:${pathname}`;
}
