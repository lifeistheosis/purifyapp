# Reader errors of 2026-12-01 to 2026-12-08: in 2.1

In 2.1 since 2026-12-25. The website gets it on the next push to `main`, the apps with the final build. `fix.patch` is the fix as it was first saved (commit 35bdd6cd0, made on 85d2e21f2); it is the record, not something to apply. What went in is that patch fitted to today's code, and mended where trying it on the screens showed that it did not hold.

## What each part does

- **An observer's margin** (`lib/ui/rootMargin.ts`). A margin built from a measured height goes through one helper, which always gives a value the browser takes, never "--12px" or "-NaNpx". Every place that measures uses it, and a test refuses one written by hand.
- **Page switches** (`lib/ui/viewTransition.ts`). No transition starts while the page is in the background, and each of a transition's promises is caught.
- **A part of the website's code that did not come**, after a silent drop or on a weak signal (`lib/errors/staleBuild.ts`, `staleReload.ts`, `exported.ts`, `partIsHere.ts`, `components/ui/openedByTap.tsx`):
  - **a window a tap opens takes only itself.** The picture of a verse, a note's sheet, the atlas, a preview of Plus: its code is asked for by the tap, and when it does not come the page stays where it was, with whatever is written on it. One line at the foot says "That did not load. Try again in a moment.", and the next tap asks again. Until December 26 the page was loaded again for it, or was the wall;
  - **the website is asked first.** A page is loaded again only when the website has just answered for it, in three seconds at most, and only to bring a part that it says is gone. When it has the part still, the signal flickered, and the part is asked for once more. The browser's own word for a signal is yes on any Wi-Fi, so with the website down the page went for the browser's own error page, and the reader's place with it;
  - **what a reader wrote is never given up for it.** Once something has been written on a page, sent or not, it is not loaded again by itself. Nor is it when the reader has tapped a link since and is on the way to another page;
  - a page whose own code did not come has nothing to keep: it loads again once in a minute, when the website answers for it, and is the wall when it does not. The wall's Try again then brings it;
  - a part that fails with nothing of ours waiting for it is reported. The page loads again only after the reader's own tap, by the same rules, and no line is said, since it could be false;
  - a part that lacks its export is a missing part, not React's error #130;
  - a window that opens by itself (a release's tour, a priest's welcome, Keep Plus) has its code first and is kept as shown only then. A failure in one takes only the window, never the page.
- **Noise** (`lib/errors/noise.ts`). Left out of the errors list: aborted page switches, wallet extensions, link scanners, a dropped connection. A failed call's 5xx is still reported.

## What trying it found

1. **The saved patch did not mend the wall.** On a built website a tap on a missing part still showed "We hit a wall", with no reload. React draws the error screen more than once before one stands; the first drawing wrote down that the page was being loaded again, so the one that stood was told it just had been. A dev server draws it once, which is why it looked mended on December 8. The live website, 2.0, has the same fault. Now a drawing only asks, and the screen that stands does the reload.
2. **The tour's day.** The tour opens in the frame around every page, where the error screen does not reach. Its code missing, the whole front page went for a bare "This page couldn't load", and the tour was kept as shown, so that reader was never offered it again.
3. The first patch also reloaded a page with no signal, reloaded over words half written, and hid a real fault of the apps behind a reload.

4. **The reload could lose the page itself** (the check before the small push of December 26). With the signal up and the website silent, a tap for a verse's picture put the browser's own error page where the chapter had been; and a reply or a post half written in Community went with the page, with no word said, because by the time the error screen stands the fields are gone. Hence the three rules in bold above.

## How it was tried

`scripts/reader-errors-walk.mjs`, on a built website, at phone and computer size. The website is stopped for real, by a small server of the walk's own in front of it: the browser's offline switch tells the page that there is no signal, which a Wi-Fi with no internet behind it never does.

The first six are walked against the branch as it stood before (`b2ed1b1a`), the rest against main.

| Walked | Old code | Now |
|---|---|---|
| **The website stopped under the open page**, then a tap on each of the twelve windows | all twelve pages go for the browser's own error page | the page stands where it was and a line says so; with the website back the next tap opens it, no load |
| **The parts lost for two seconds**, the website up | the page loads again, and the window never opens | the window opens by itself about two seconds later, nothing said |
| **Words half written**, then Share as a picture, its part gone: a reply; a post begun and closed; a profile's status and About me | all three go with the page, with no word said | every word stays, and a line says that the picture did not load |
| **A link tapped while the website is being asked** | the reader arrives (nothing was asked) | the reader arrives, no load, no line |
| **A page whose own code is gone** | loads again once, whole; with the website silent, the browser's own error page | loads again once, whole; with the website silent, the wall, and Try again brings it |
| **A preview of Plus**, the website stopped | the plans' page is gone | the plans stand, a line says so, and the next tap opens it |
| A tap on a part that is gone, twice in a minute | the wall, reported | loads again, then the page stands with the line |
| The same with no signal | the wall | the page stands with the line; with the signal back it opens, no load |
| The same where the tab keeps nothing, on a slow phone | loads more than once | loads once, then the line at each tap |
| The atlas's door, its part gone | the wall | loads again, and opens |
| A part gone with nothing waiting for it: after a tap, with an address half written, with no signal, by itself | not walked | loads again, stays, stays, stays |
| The tour on its day, its part gone; Take the tour, its part gone | the page is gone | the page stands and the tour comes another time; loads again and the tour begins |
| `/history`, a council, a saint: what a margin is measured from pushed above the screen | the wall on all three | stand |
| Seven kinds of noise and one real fault | five of them and the fault reported | the fault alone |
| Four page switches, the screen resized under them | reported | nothing reported |
| Back while the page is in the background | starts a transition | starts none |
| Numbers 1 and seven other pages, read well down | not walked | stand, nothing reported |
| The twelve windows a tap opens | not walked | each opens |
| The first-Liturgy guide, card to card | stands | stands |

The new tests in `lib/errors/__tests__/`, `rootMargin.test.ts` and `observerMargins.test.ts` fail on the old code. The one for finding 1 also fails on the saved patch, and `openedByTap.test.ts` shows on the real React that the old way takes the page with the window.

## The wall alone: left out of the push of December 26

`wall-for-main.patch` was finding 1's mend by itself, for main `c7999b53c`. **It is not to be used as it stands**: it loads the page again without asking the website, which is finding 4. The small push went without it, so until 2.1's website is live a page that was open when the site was updated can still show "We hit a wall", and Try again gives it back. The whole mend goes live with 2.1's website. The check that found it: `docs/plans/v2.1/push-2026-12-26/README.md`, "The mend, and why the reload is left out".

## To know

- React's error #130 on Numbers 1 was never reproduced. `exported()` is its likely mend: it was seen on the website alone, never in the apps, which carry one build each.
- "Failed to fetch" is left out as a dropped connection. A call the website refuses to an app (CORS) fails with the same words, so the errors list will not show one. `scripts/apps-compat.mjs` is what holds those.
- **Known by reading only:** the website can go silent in the moment between its answer and the load. A page change begun by a button of ours, and not by a link, is not known as "on the way". And a part that neither comes nor fails, from a server that takes the ask and says nothing, leaves the tap waiting until the browser gives up on it, as before.
- Not walked, because they open by an account's own state: the priest's welcome and Keep Plus. Their code is held by tests.
- The walk needs a server that lets a made-up reader onto an account's pages, and whose clock stands on the update's day: `scripts/lib/signed-in-stand-in.mjs`, named at the walk's head.
