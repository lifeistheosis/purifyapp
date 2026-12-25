# Reader errors of 2026-12-01 to 2026-12-08: the saved fix

`fix.patch` is commit 35bdd6cd0 (branch `fix/reader-errors`), made on origin/main 85d2e21f2 and not applied anywhere yet. The Updates section takes it into 2.1. Apply with `git am docs/plans/v2.1/reader-errors/fix.patch` on a main at or near that base.

## What each part fixes

- **IntersectionObserver rootMargin** (`lib/ui/rootMargin.ts`): every margin built from a measured height now goes through one helper. The helper always gives a value the browser accepts, never "--12px" or "-NaNpx". Seven places use it. The first-Liturgy guide's own throw was already mended on 2026-11-23, and these seven had the same shape.
- **View Transitions** (`lib/ui/viewTransition.ts`): no transition starts while the page is hidden, and each of a transition's promises (ready, finished, updateCallbackDone) is caught. This covers the route motion, in-page moves, the palette fade and reader focus.
- **Stale deploys** (`lib/errors/staleBuild.ts`, `lib/errors/staleReload.ts`, `lib/errors/exported.ts`):
  - Turbopack's "Failed to load chunk" and the cross-build "(0 , E.u) is not a function" now count as stale-build errors. The page reloads once instead of showing the wall.
  - The error screen no longer reports a failure that the reload mends.
  - The window's error listeners also reload for such an error raised outside a render.
  - A lazily loaded part (next/dynamic) that lacks its export is now a stale part, not React error #130.
- **Noise filter** (`lib/errors/noise.ts`, applied in `reportError`): leaves out aborted View Transitions (React's own included), wallet extensions touching `window.ethereum`, link-scanning crawlers ("Object Not Found Matching Id"), and a plain dropped connection ("Failed to fetch"). A failed call's 5xx is still reported.

## What was checked then (2026-12-08, on the base above)

- Typecheck: 0 errors.
- Unit tests: all green, with new tests for each noise filter (real errors still pass through), the rootMargin helper, the stale-build patterns and the export guard.
- Lint: 0 errors in the changed files.
- Browser walk on a dev server, at phone size:
  - a page switch, and a page switch while the page is hidden;
  - the first-Liturgy guide, card to card;
  - a stale chunk: the page reloads and nothing is reported;
  - noise next to a real error: only the real error is reported.
- `npm run build:android` exported. Its size guard failed at 85.3 MB packed against an 85.0 MB ceiling, and clean main failed the same way, so that is not this patch.
- Not checked: the share-picture sheet opening in a browser, because its button was not found on the screen walked. React error #130 on Numbers 1 was not reproduced, in dev or on the live site. The export guard is the likely fix, on the evidence that it is deploy skew (website only, never in the apps).

The website gets these on a push to main. The apps get them only with the next app build.
