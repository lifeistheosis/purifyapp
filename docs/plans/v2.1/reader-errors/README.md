# Reader errors of 2026-12-01 to 2026-12-08: in 2.1

In 2.1 since 2026-12-25. The website gets it on the next push to `main`, the apps with the final build. `fix.patch` is the fix as it was first saved (commit 35bdd6cd0, made on 85d2e21f2); it is the record, not something to apply. What went in is that patch fitted to today's code, and mended where trying it on the screens showed that it did not hold.

## What each part does

- **An observer's margin** (`lib/ui/rootMargin.ts`). A margin built from a measured height goes through one helper, which always gives a value the browser takes, never "--12px" or "-NaNpx". Every place that measures uses it, and a test refuses one written by hand.
- **Page switches** (`lib/ui/viewTransition.ts`). No transition starts while the page is in the background, and each of a transition's promises is caught.
- **A part of the website's code that did not come**, after a silent drop or on a weak signal (`lib/errors/staleBuild.ts`, `staleReload.ts`, `exported.ts`, `partIsHere.ts`):
  - the error screen loads the page again, once in a minute, and shows the wall only if the same part fails again, or on the website with no signal, where the page would go for the browser's own "no internet" (the wall's Try again gives it back);
  - a part a tap asked for outside a drawing loads the page again too, but never with no signal, never while a field holds words, and never for a part the page asked for by itself. Then the page stays as it is and the failure is reported;
  - a part that lacks its export is a missing part, not React's error #130;
  - a window that opens by itself (a release's tour, a priest's welcome, Keep Plus) has its code first and is kept as shown only then. A failure in one takes only the window, never the page.
- **Noise** (`lib/errors/noise.ts`). Left out of the errors list: aborted page switches, wallet extensions, link scanners, a dropped connection. A failed call's 5xx is still reported.

## What trying it found

1. **The saved patch did not mend the wall.** On a built website a tap on a missing part still showed "We hit a wall", with no reload. React draws the error screen more than once before one stands; the first drawing wrote down that the page was being loaded again, so the one that stood was told it just had been. A dev server draws it once, which is why it looked mended on December 8. The live website, 2.0, has the same fault. Now a drawing only asks, and the screen that stands does the reload.
2. **The tour's day.** The tour opens in the frame around every page, where the error screen does not reach. Its code missing, the whole front page went for a bare "This page couldn't load", and the tour was kept as shown, so that reader was never offered it again.
3. The first patch also reloaded a page with no signal, reloaded over words half written, and hid a real fault of the apps behind a reload.

## How it was tried

`scripts/reader-errors-walk.mjs`, on a built website, at phone and computer size:

| Walked | Old code | Now |
|---|---|---|
| A tap on a part that is gone, twice in a minute | the wall, reported | loads again, then the wall |
| The atlas's door, its part gone | the wall | loads again, and opens |
| The same outside a drawing: after a tap, with words in a field, with no signal, by itself | not walked | loads again, stays, stays, stays |
| The tour on its day, its part gone; Take the tour, its part gone | the page is gone | the page stands and the tour comes; loads again and goes on |
| `/history`, a council, a saint: what a margin is measured from pushed above the screen | the wall on all three | stand |
| Seven kinds of noise and one real fault | five of them and the fault reported | the fault alone |
| Four page switches, the screen resized under them | reported | nothing reported |
| Back while the page is in the background | starts a transition | starts none |
| Numbers 1 and seven other pages, read well down | not walked | stand, nothing reported |
| The nine places a picture of words is made from | not walked | the sheet opens at each |
| The first-Liturgy guide, card to card | stands | stands |

The new tests in `lib/errors/__tests__/`, `rootMargin.test.ts` and `observerMargins.test.ts` fail on the old code. The one for finding 1 also fails on the saved patch.

## The wall alone, for the small website push of December 26

`wall-for-main.patch` is finding 1's mend and nothing else, made on main `c7999b53c`: `app/error.tsx` as it stands on this branch, the forty lines of `lib/errors/staleReload.ts` it needs, and their tests. The push of 2.1 changes every part of the site, so with this live first, a page open that day loads itself again instead of showing the wall.

- **Mended after its first check, 2026-12-26.** With no signal the wall stands, as it does today, and the page is not lost. Where the tab keeps nothing, the clock is read last, so once is once on a slow phone too. Each has a test that fails on the patch as it was first checked; nothing else of it changed.
- **On main as it is:** the walk below shows the wall and no reload, and the drawing test fails at "the second".
- **On main plus the patch,** built the same way: a tap on a part that is gone loads the page again, once, and it comes back whole; gone again within the minute, the wall, reported once, and no loop. Eight pages read well down stand. Every test in `lib/errors` and `lib/ui` passes, the website builds, lint is clean.
- **Left for 2.1:** a part that a finger's touch fetches ahead of the tap is still told to the errors list, though the page mends itself.
- **To check it:** `git apply` it on main, build the website, start it on port 3100, then `node scripts/reader-errors-walk.mjs http://localhost:3100 --only stale,healthy` from this branch.
- **When main comes back into this branch,** take this branch's own `staleReload.ts` and its two test files: they hold the same and more. `app/error.tsx` is the same file on both.

## To know

- React's error #130 on Numbers 1 was never reproduced. `exported()` is its likely mend: it was seen on the website alone, never in the apps, which carry one build each.
- "Failed to fetch" is left out as a dropped connection. A call the website refuses to an app (CORS) fails with the same words, so the errors list will not show one. `scripts/apps-compat.mjs` is what holds those.
- Not walked, because they need a reader signed in: the priest's welcome, Keep Plus, and the picture made from a favourite verse. Their code is held by tests.
