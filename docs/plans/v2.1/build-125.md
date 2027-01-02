# Build 125: Settings and Discover made anew, and Purify Wrapped begins to move

A test build for Ven's own phone, not for a store. The two for the stores stay 122 and 43.

**His word for it** is 124's (`build-124.md`): the newest build with everything that is built, for him to try while it is checked.

## What it is

**2.1, build 125**, Android. GitHub Actions "Android build" run 53233616098, publish on, cut with the inputs `tree` and
`test_build` from `d1a5ef87664520891d07bd5ec189e78ebb2c4a95`. On the download page January 2, 02:12 UTC.

**Beside what 124 has:**

| Page | His notes | Where it is written |
|---|---|---|
| Settings, one page of seven short groups; five of the eight extra pages came home to it | N10, N11 | `../update-notes/system/built.md`, 5e |
| Security, one list; each thing opens in its own sheet | N40 | the same |
| Notifications: each prayer and each alert has its own switch. Nothing from Community at night, for what the website sends, once its next update is live. The page drawn anew follows | N55 | `../update-notes/admin/README.md` |
| Discover: one great picture and a wall of windows, Find a parish last and smallest | N26, N30 | `../update-notes/discover/README.md` |
| Purify Wrapped: 2026 laid in stones, the badge of the first year, and its door on You | N85 | `../update-notes/wrapped/README.md` |
| The full player's switch: both words whole, in all 21 languages | N49 in part | `../update-notes/fixes/README.md` |

**Not in it, and each is being built:** the whole of Purify Wrapped (on the branch since 02:08 UTC, a few minutes after this was
cut), the widgets, Chants, the Bible's picker and the reader's settings, Search, Prayers, the player, Orthodox History,
Community's page, profiles, You with the Journal and what is saved, the Library, Ambience, the Plus page, the first steps.

## Read before he was told

- **The file is whole:** net.purifyapp.purify, versionCode 125, versionName 2.1, signed with the same certificate as 122 to 124,
  so it goes over them. The same 13 permissions. No store's file was made, and the last one is off the page.
- **98.4 MB**, 8,001 files of the app. Of its web part 86.3 MB packed: over the 85.0 a build for a store may have, let through for
  a test build alone.
- **Held against an export of the same commit made here:** of 4,364 pages, pictures, lists and stylesheets all but two are the same
  to the byte; the two carry the build's own number.
- **Opened out of the APK as his phone opens it** (434 by 964): 24 pages in Dark, Light and 2026 Christmas, and the 87 notes'
  pictures for the checklist. In the export of the same commit: Discover in fourteen states (four looks, Arabic, the largest
  letters, 360 wide, on its side, being arranged, for a reader who is not Orthodox). Settings, Security, Notifications, You and the
  first scenes of the Wrapped in Dark, Light, Roses and 2026 Christmas on the commit before, with nothing of theirs changed since.
- **On that commit:** types without an error; the whole unit suite, 20,738 passed, 10 skipped, none failed.

**Not done on this file:** nobody has started it on a phone, signed in on it, bought in it or had a notification from it.

## Known in it

- January's fasts, as in 122 (`theophany-fast/README.md`).
- Today on a day whose feast has no icon (January 1) shows a large empty plate with a small cross.
- In the Bible, while a chapter is read aloud, a strip of cut letters shows between the reading bar and the bottom bar.
- A long word cut on the first week's card and on a look's tile, with the largest letters, as in 123.
- Discover, for a reader who is not Orthodox: "The" stands alone on the first line under Theology and Walkthroughs.

## The check after it

126 took its place on the page twelve minutes later, so the gate and the checker went over to that one (`build-126.md`). The checker had
walked Discover, Security, Settings and the Wrapped's first scenes on 125: right.

## His steps

1. 125 goes over 124.
2. Install `app-release.apk` from https://github.com/lifeistheosis/purifyapp/releases/tag/android-release
   (sha256 `9cd4be12a42fc65c72496f685bfe4e7baa1d7cd8af796817f4799cae9cf5cebf`).
3. What he finds is written down: `node scripts/drop.mjs phone android --words "..." --build 125`.
4. His checklist of all 87 notes, before and after, is taken from this file (`../update-notes/checklist/`).
