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
  return /Loading (CSS )?chunk \S+ failed|Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module/i.test(text);
}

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
