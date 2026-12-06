# Test build 108

His word, 2026-12-06: "push and send the latest build". The website took the branch first, at that word (`4c56727a..fa3f10ec` on main, the push guard and apps-compat passed; the one migration, `20261205011818_feast_calendar.sql`, his "yes for all" of 2026-12-05, its file the same nine statements he signed, applied by the Supabase integration: the check reads success). Build 108 is cut from the branch after it.

## What is in it, beyond build 107

1. **2026 Christmas** (`christmas-look/`): the season's look, free, on by itself through December 2026 by the phone's own calendar, a holly and fir garland, evergreen ink, Today's lead an evergreen night, the lit tab in red; and the keepsake, kept on the phone and with the account, under "Kept" after December.
2. **The bell** (`bell-count/`): full white with something new, and a red circle with how many.
3. **Shared pictures, sharp in every option** (`share-pictures/`): nothing drawn past 1.15x; forty pictures asked of the website at more of their pixels (the ten page pictures, and thirty cut again from Commons at his word, now live).
4. **The saints of Constantinople's line**: 49 pages for 50 Patriarchs (the second chat's batches 1 to 5, `lineage-saints.md`), 14 with an icon.
5. **The look's pictures stand down wider than a phone** (600px, `lookFootRoom.test.ts`), and the export back under its 85 MB ceiling (`8d6b27c2`).

## His word on the gate's part 3

The pre-build gate lets a saint with no picture through only where he waits on a permission (`lib/saints/__tests__/everySaintAPicture.test.ts`, "the only kind the gate lets through"). 35 of the new Patriarchs wait on a search: no public-domain picture of them has passed (the second chat's report of 2026-12-06: the Vatican's own scans are watermarked, the Menaion icons too small, no Hagia Sophia mosaic of them), and the permission route, a hunt of oca.org day by day and a letter for each found, has not begun. Asked, he chose "Send it now": build 108 goes with those 35 on the plain plate, the one exception to the gate, named here. They are Castinus, Arsacius, Atticus, Sisinnius, Maximian, Flavian, Gennadius, Macedonius II, John II, Epiphanius, John Scholasticus, Cyriacus, Thomas I, Thomas II, Constantine I, Theodore I, John V and George I (one page), Paul III, Callinicus I, Cyrus, Antony Kauleas, Stephen II, Tryphon, Nicholas Chrysoberges, Sergius II, Eustathius, Constantine Leichoudes, John Xiphilinos, Cosmas I, Leo Styppes, Arsenius Autoreianos, Joseph I, Athanasius I, Philotheus and Dionysius I.

## The checks, on the head it is cut from

- `npm run typecheck`: no errors. eslint on the changed files: no problems. `npm run test:unit`: 1,406 files passed and 2 skipped, 16,945 tests passed and 13 skipped. The push guard passed on each push, and on the push to main (860 files, 644 of them code).
- Each change has a test that fails on build 107's code: `christmas.test.ts` (20), `oneTopBar.test.ts` (the bell's count), `drawVerseCard.test.ts` (three that fail with the limit lifted), `largePictures.test.ts`, and the second chat's saints tests (`lib/saints`, `lib/history`, `lib/calendar`).
- The export cut the store workflow's way (`scripts/gate/export.mjs`, Android): 85.0 MB packed against the 85.0 MB ceiling.
- **The tap walk** (`scripts/tap-walk.mjs`, as a new reader with no Plus in the Android shell, the app's motion on, reading the main web as it now is) on the seven screens the build changes: Today, John 1, Discover, Prayers, You, Reading mode and St Stachys's page. 156 controls tapped; 18 sheets and dialogs opened, each held to checkMock's rules, none failed.
  - One tap failed, and it was the walk's: the 2026 Christmas tile, the look being worn, tapped again, does nothing, as every worn look's tile does. The walk takes a chosen tile for a choice already made only where a tile of its group is not chosen, and the season's tile stands alone on its own shelf. The walk now takes a choice spread over shelves, a shelf a group, for one choice (a tile of the same kind on the page not chosen), and a lone toggle that is on still fails; its self-test holds both (`/chosen-shelf/`, `/toggle-dead/`: every case measured as it should be). Walked again, Reading mode: 29 controls, none failed.
  - Held under the finger by the page itself, as before: three of Prayers' parts.
  - **Left for the eye, and looked at:** four verse numbers, 1.2 by 5 pixels, in the miniature of a reading page in the Plus window: a picture of a page, not words to read; the miniature's other words pass at 5.6 to 16.5.
- The website after the push: the new code serves (the season's key in the page), the saint of the day's route answers each post with its calendar and the 1.9 apps are answered as before (`?feasts=both` only for 2.0), and the thirty copies stand under `/covers/share/` for the apps (`Access-Control-Allow-Origin: *`).

## The build

GitHub Actions run 47627269126 (run 108), on `cb76cbc2` (the walked code, the walk's fix and this record), published to the android-release on 2026-12-06 at 08:26 UTC. The APK was read before it was sent: whole (unzip finds no errors), net.purifyapp.purify version 2.0, build 108, 7,693 files in its export; the garland (`themes/christmas-2026.webp`), St Stachys's icon and the pages of the new Patriarchs inside it (St Castinus's among them, on the plain plate); each change's mark in its scripts (the season's key, the bell's count, the share copies' list, the browser's best scaling, the saint of the day by calendar); and none of the share copies themselves, which the website keeps.
