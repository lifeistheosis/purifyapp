# Hand-over: 2.1's website, early, 2026-12-26

From the chat that cut it, for Updates' next chat (December 29) and for the Overseer. Updates' own hand-over stands beside this one: `updates.md`.

## Where it stands

- **Ready since December 26, 10:15 UTC: every check passes on tree `f77c718b`, and the fresh checker says yes. The Overseer pushes it, with the website's new front page on top as a second commit.** The record, with the recipe, what is in it, every check and what was not checked: `docs/plans/v2.1/website-early/README.md`.
- **Held back: the two prayers.** `website-early/two-prayers.patch` puts them back in one step, at his typed yes.
- His words, all in the Overseer's chat on December 26: "can we make all the desktop changes live?" (05:39 UTC), "yes to the privacy line" (08:01), "yes to keep plus" (08:08), "put it live once both checks pass" (09:16).

## What was mended on the way (all on the branch, so the final build has it)

| Commit | What |
|---|---|
| `2bd4a64aa` | What's New and the bell say 2.0's line in every language until January 1 |
| `01b4c2414` | The calendar is never empty for a reader far from New York; /pricing keeps "Sign in" when the shop does not answer |
| `858a52a9e` | Small print that was cut or broke sooner than today; the price panel on a small phone |
| `82be00eb9` | The letter's rehearsal, with its own clock |
| `90bb5ba07` | Keep Plus keeps clear of an open menu and of other windows, its day in one piece, "Yearly" whole on a phone |
| `c2a18fae6` | The day of four pages in the sitemap |
| `2dc8d991f` | One selector of `90bb5ba07` moved to `lib/ui/inPageMove.ts`: the whole suite reads every `aria-expanded=` as a control |

## For December 29

- **What goes up on that day is what is new since this tree**, and `node scripts/page-dates.mjs` is run on that tree again. The guard asks it only of a push to `main`, so a rehearsal under another branch's name does not find it missing. Mine did not.
- **The app's export (Android) builds from this tree,** 80.0 MB of the 85.0 allowed. What the app shares with the mends, and wants looking at in the final build: Keep Plus, the price pages, the windows' turns, the small print.
- **The rope's button** is not marked as new on a computer in this tree on January 1. It is mended on the branch (`fcd5dfcc2`) and goes up on the 29th.
- Seven of the old smoke tests (`tests/smoke`) fail on `main`'s own code too: they look for words that have changed since. They want refreshing.

## What misleads

- `scripts/private-check.mjs` says nothing when started by itself: it is a library of the push guard.
- The push guard runs only the unit tests that import what changed. A test that reads files itself (`openedParts.test.ts`) is met by the whole suite alone: run that too before a push to `main`.
- A walk on a busy machine finds faults that are not there. Of mine: a footer read before its script had run, and pages that "never opened".
- Two builds of one tree differ in their part names, never in their words.

## Open, and whose

- **His, in one sentence:** /pricing now asks the subscriptions' service for the prices before a visitor signs in or buys, under a number that names nobody. The privacy page names that service only "if you buy". Signed-in readers' visits do it today already.
- **His:** 2.1's news, its words and its tour open by themselves on January 1. A no to any of them needs a push before that night.
- **After 2.1:** Keep Plus knows an open menu now. The clergy's welcome, the streak's window, the gift's box and the tour can still come over one (`components/community/ClergyWelcomeHost.tsx`, `components/streak/StreakSavedHost.tsx`, `components/gifts/GiftBridge.tsx`, `components/whats-new/tour/TourHost.tsx`): one line each, `OPEN_MENU` of `lib/ui/inPageMove.ts`, as in `KeepPlusHost.tsx`.
- **From the checker, so on today's site already:** on a computer in Arabic and Urdu the front page's cross stands over the headline (the new front page may end it: look), some words of 1 Kings run together, Saints forgets its filter after Back, and the foot says 2026 on January 1 too. The rest of its list: `website-early/checker.md`.
