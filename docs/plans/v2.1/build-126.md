# Build 126: the whole Purify Wrapped, and the home screen widgets drawn anew

A test build for Ven's own phone, not for a store. The two for the stores stay 122 and 43.

**His word for it** is 124's (`build-124.md`): the newest build with everything that is built, for him to try while it is checked.

## What it is

**2.1, build 126**, Android. GitHub Actions "Android build" run 53234493907, publish on, cut with the inputs `tree` and
`test_build` from `78e891e24d043d1bdd45cbb6dbfa09075f892321`. On the download page January 2, 02:24 UTC, and told to him as
right at 02:36 UTC.

**Beside what 125 has (`build-125.md`; what 124 brought is in `build-124.md`):**

| Page | His notes | Where it is written |
|---|---|---|
| Purify 2026 Wrapped, every scene: a reader's year in stones, and Purify's own first year inside it. It plays made-up readers | N85 | `../update-notes/wrapped/README.md` |
| The eight home screen widgets, in the app's own letters and the look he chose, each choice shown as it will look | N71 | `../update-notes/fixes/README.md` |
| "Remember the verse", the widget to learn a verse by | N32 in part | the same |
| No cut letters under the reading bar while a chapter is read aloud; the first week's card keeps long words whole | the fixes | the same |

**Not in it, each on the branch since:** the Bible's picker (N4), the profile (N41), his own real year in the Wrapped (N85), the
stories of the Prophet Malachi and St. John the Forerunner with seven lives (N33, N52). They come with 127.
**Being built:** the reader's settings, Search, Prayers, Chants, the player, Orthodox History, Community's page, You with the
Journal and what is saved, the Library, Ambience, the Plus page, the first steps, the newly drawn Notifications page, the iPhone's
widgets, the Wrapped's video with Save and Share and the look of 2026.

## Read before he was told

- **The file is whole:** net.purifyapp.purify, versionCode 126, versionName 2.1, signed with the same certificate as 122 to 125,
  so it goes over them. The same 13 permissions. No store's file was made, and the last one is off the page.
- **97.3 MB**, 8,004 files of the app. Of its web part 86.3 MB packed: over the 85.0 a build for a store may have, let through for
  a test build alone.
- **Held against an export of the same commit made here:** 7,994 files stand in both. 5,369 are the same to the byte; the other
  2,625 are the same but for the names of the scripts they call and the build's own number.
- **Opened out of the APK as his phone opens it** (434 by 964): 24 pages in Dark, Light, Roses and 2026 Christmas; the Wrapped scene by scene
  for the four made-up readers, 88 screens (every icon whole, no stone over one, no words over a face, nothing wider than the
  phone, no money, no count of readers); the 97 pictures of the 87 notes for the checklist. The widgets by the pictures their builder took of them.
- **On that commit:** the whole unit suite, 20,766 passed, 10 skipped, 1 failed: for a reader who keeps motion off, the
  reading bar still slides (below).

**Not done on this file:** nobody has started it on a phone, placed a widget, signed in on it, bought in it or had a notification from it.

## Known in it

- On "Your rule" the upper half of the tabs Morning and Evening takes no finger (so since before 122). Mended on the branch (`9dfdfe9eb`), with a test for the next one.
- With motion off, the reading bar slides out of the way where it should go at once. Mended with 127.
- The Wrapped: "It was the day of Holy Apostle Thomas." wants its "the".
- January's fasts, as in 122 (`theophany-fast/README.md`).
- Today on a day whose feast has no icon (January 1) shows a large empty plate with a small cross.
- A look's name cut in its tile with the largest letters.
- Discover, for a reader who is not Orthodox: "The" stands alone on the first line under Theology and Walkthroughs.

## The check after it

**The checker's word, January 2, 03:25 UTC: yes, Ven may go on using it** (`../update-notes/test-builds/check-126.md`). Fifteen
finds in 124, 125 and 126 together, each passed on the same hour. The worst two are two sizes of the widgets (4 and 5): they
are mended before January 10, the first day whose number has two figures. What was not looked at goes on with 127.

The whole gate did not walk 126: it went over to 127's commit, which holds everything 126 has (`build-127.md`).

## His steps

1. 126 goes over what he has.
2. Install `app-release.apk` from https://github.com/lifeistheosis/purifyapp/releases/tag/android-release
   (sha256 `9d1bd770388af15426d50e67e521907e99b7f6a750dd7b5ed1ea6f8a4e1c9dd1`).
3. A widget: a long press on the home screen, Widgets, Purify.
