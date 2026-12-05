# Test build 107

Test build 107 (GitHub Actions run 47581617872, `39583e28`, the walked code plus this record) reached him on 2026-12-05 about 23:30 UTC. The APK was read before it was sent: whole, version 2.0, 7,627 files in its export, the apostolic succession page inside it, each change's mark found in its files, and the weekly note's label and the line under Release notes in none.

His word, 2026-12-05 about 22:10 UTC: "yes this next build include everything and also include the lineage of the patriarchs all the way down to the according apostles (but add all of the saints thats in their lineage)". Told that the other nine patriarchates need careful sourcing, he chose "107 now, 9 lines in 108" (`patriarchs-lineages.md`).

## What is in it, beyond build 106

1. **Build 106 note 1:** switching a chant's words no longer flashes the tab bar and the mini player over the player (`6e43551e`, `build-106.md`).
2. **Build 106 note 2:** new rows in a study tray are one box inside the rows, never boxes that touch (`e265f9b7`, `0213266e`).
3. **What's new as one announcement:** "Purify 2.0 is here." first, the tour as its button, a short About Purify post with the Discord, no weekly note, no line under Release notes; the bell's one announcement is the pinned update (`85570598`, `whats-new-board/`).
4. **The streak at the top right** of the bar on every tab; the rope leaves Today and stays on You (`85570598`, `streak-top/`).
5. **Constantinople's line in the apps:** History's door and the apostolic succession page, Patriarch Bartholomew back to the Apostle Andrew, the website's alone until now (`811cac89`, `apostolic-succession.md`).

## The checks, on the head it is cut from (`811cac89`)

- `npm run typecheck`: no errors. eslint on the changed files: no problems. `npm run test:unit`: 1,404 files passed and 2 skipped, 16,822 tests passed and 13 skipped. The push guard passed on each push.
- Each change has a test that fails on build 106's code (`barsUnderLayer.test.ts`, `newMarks.test.ts`, `announcementBoard.test.ts`, `topBarStreak.test.ts`, `succession.test.ts`, `exportStash.test.ts`).
- The export cut the store workflow's way (`scripts/gate/export.mjs`, Android) holds the page (`history/apostolic-succession/`).
- **The tap walk** (`scripts/tap-walk.mjs`, as a new reader with no Plus in the Android shell, the app's motion on, reading the main web) on the eight screens the build changes: Today, the Bible, Discover, Prayers, You, What's new, History and the apostolic succession page. 339 controls tapped, none failed; 56 sheets and dialogs opened, each held to checkMock's rules, none failed.
- **What the walk could not measure, named:** the numbers of the atlas's year wheel on History's "Where it happened" stand over the map, which is drawn on a canvas with no pixels to read beneath them (49 readings), as on earlier walks.
- checkMock on the export of `85570598`: What's new, its post, the bell and the bar's row on four screens passed, and What's new in Arabic (`whats-new-board/README.md`, `streak-top/README.md`).
