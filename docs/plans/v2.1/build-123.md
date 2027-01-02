# Build 123: the first with his notes of December 29, for his phone

A test build for Ven's own phone, not for a store. Nobody else is told of it, and the two for the stores stay 122 and 43.

**His word for it,** typed in the Overseer's chat on January 1, 2027, 23:33 UTC: "implement the light fix and the sizing fix.
Once those are done, don't run the check, but finalize the build and then run the check after while I'm using the app. And then
if you see any fixes that need to be made, just resend the new build." So this one build went to him before the pre-build gate
(`.claude/rules/release.md`), and the gate and the checker came after it. What they find is mended on the same line and goes to
him as 124.

## What it is

**2.1, build 123**, Android. GitHub Actions "Android build" run 53217540343 (run 123), local-first, the main web, publish on,
cut with the input `tree` from `4c0e71b0bb74c23a7660e5b9c9eecf0f2f30a18c`: the commit the gate had walked, `9ec875ba3`, and
seven small mends on top (`docs/plans/update-notes/fixes/README.md`, the line for 123). The branch itself was further on by
then, with half of the design's step 5, and nothing of that is in it. Started 23:39 UTC, on the download page at 23:46 UTC in
the place of 122, in his chat at 23:48 UTC.

**Beside what 122 has:** every row of the table "His notes that are in it" (`../update-notes/test-builds/check-123.md`), and the
seven mends: the Bible's front page in the light looks, its picture to both edges; what was dark on a pale page (The Fast, the
head of a sheet, the reader's pill, the Pray list); the bar over an icon when words come late; Android's own Back on the first
steps; no black shade on the names under Search's pictures and on "Words" and "Size" under a picture to share, the two he
named; five questions of the export's walk.

**Android's own part** differs from 122 in its widgets alone: they change their prayer at the hours the app does.

## Read before he was told

- **The files are whole:** net.purifyapp.purify, versionCode 123, versionName 2.1, for Android 7 and up, signed with the same
  certificate as 122, so it goes over it. The same 13 permissions. The page and the run both name the commit.
- **96.0 MB**, and 101.7 for the store's file (122: 96.3 and 102.0).
- **The APK and the store's file carry the same 7,961 files of the app**, byte for byte.
- **Google's three numbers**, each wanted over 25: optimized 48.9, renamed 49.5, removed 49.3.
- **`androidx.activity.EdgeToEdge` keeps its name** in the code.
- **Both of his fixes are in its styles and code**, read there.
- **Its own pages, taken out of the APK and opened as a phone opens them:** 24 at his phone's size (434 by 964), in Dark, Light,
  Roses and 2026 Christmas. Each opens, none wider than the screen, the bar 104 high with its foot on the screen's. Looked at
  by eye, the light ones beside 122's.
- On the line itself, before the build: types and lint without an error. The unit suite once: 20,446 passed and two failed that
  asked for an old class by name. Both were set right and their two folders passed. The suite was not run whole again before
  the build; the gate does.

**Not done on this file:** nobody has started it on a phone, signed in on it, bought in it or had a notification from it.

## Known in it

- January's fasts, as in 122 (`theophany-fast/README.md`).
- "Pray without ceasing." lies over the face of Christ on Prayers, and a chant's name over an icon: the pages are drawn anew
  (N25, N15).
- On Today between 11:00 and 17:00, in a language other than English, Begin opens the midday prayers in English without saying
  so. The prayer rope's words stand behind the bar on a phone's side. Both are with the fixes.
- Not in it, and not missed: the rest of the one design, Today in its shorter form, the verse to learn, the streak, the saint's
  story.

## The check after it

**Through, January 2, 01:17 UTC: yes, he may go on using it.** All fifteen rows of `check-123.md` have their word, fourteen of
them a yes. The word and its eight finds: `../update-notes/test-builds/gate-123.md`. The gate on the same commit (GitHub run
53217542412): every job ended, 5,982 controls tapped, none failed.

Mended in 124: the language of a prayer begun from Today, the black bands in the light looks, the rope with the phone on its
side, the share button over a small face. Open, and small: a long word cut on the first week's card and on a look's tile with
the largest letters, the smallest phone with the largest letters, and a round button that lies on a face at the top of some
pages, which goes with each page's own step.

## His steps

1. 123 goes over 122. Purify from Google Play is uninstalled first, for its signature is another.
2. Install `app-release.apk` from https://github.com/lifeistheosis/purifyapp/releases/tag/android-release, or the file from his
   chat (sha256 `1126b8fad179c215bf0b58f0571488ddf10557fb9dbac82661a27a0147d17754`; the store's file
   `c887f1d29b13c6c6f1575d704d1f4ddf25ca69a4c044d74f7d8d9af157e76b73`).
3. What he finds is written down: `node scripts/drop.mjs phone android --words "..." --build 123`.
4. Five minutes, when it suits him: the test notification to his own phone (`docs/plans/update-notes/README.md`).
