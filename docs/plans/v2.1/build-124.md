# Build 124: the one design on every page, and Today whole

A test build for Ven's own phone, not for a store. The two for the stores stay 122 and 43.

**His word for it,** typed in the Overseer's chat on January 2, 2027, about 00:05 UTC: "I want the most latest build with all of
the implementations, all of the 80 checklist inside, everything we changed. I want the most latest one finalized so I can test
it out while you do the checks." So it went to him before the gate and the checker, as 123 did, and builds follow it as more of
his pages land (`../update-notes/all-in.md`).

## What it is

**2.1, build 124**, Android. GitHub Actions "Android build" run 53229075515, publish on, cut with the inputs `tree` and
`test_build` from `ee00f2e085f32cf23b7a3f59dae76b7bfe84e4c0`. On the download page January 2, 01:30 UTC, in his chat at about
01:40. The first build with the test switch (`lib/build/testBuild.ts`): what waits for a priest's word shows in it, and a picture
the website does not have yet rides inside it. No store's file was made.

**Beside what 123 has:** the design's fifth step on every page (`../update-notes/system/built.md`, 5a to 5d): one kind of card,
button, row, switch, field and sheet in all 22 looks; Today from top to end, with the flame that moves, the verse to learn and
St. Anthony's story (`../update-notes/system/today/README.md`); thirteen saints with a first picture, to be shown to his priest
(`../update-notes/saints/README.md`); the mends of 123's finds 2, 4 in part and 5, and of the share button.

**Not in it, and each is being built now:** Settings, Notifications and the first scenes of Purify Wrapped (they come with 125),
the Bible's picker and the reader's settings, Discover, Search, Prayers, Chants, Orthodox History, Community's page, profiles,
the Library, Ambience, the widgets, the Plus page.

## Read before he was told

- **The file is whole:** net.purifyapp.purify, versionCode 124, versionName 2.1, Android 7 and up, signed with the same
  certificate as 122 and 123, so it goes over them. The same 13 permissions. The run names the commit.
- **98.3 MB**, 7,989 files of the app. Of its web part 86.2 MB packed: over the 85.0 a build for a store may have, let through
  for a test build alone. The pictures that ride in it are the reason, and they leave it once the website has them.
- **Held against an export of the same commit made here:** the same pages; what differs is the build's own number and the names
  that carry it.
- **Its pages, taken out of the APK and opened as his phone opens them** (434 by 964): 24 in Dark, Light, Roses and 2026
  Christmas, and the 87 notes' pictures for the checklist. Each opens, none is wider than the screen, each looked at by eye.
- **On that commit:** types without an error; the whole unit suite, 20,630 passed and one failed. The one was about the gate's
  own workflow file, changed after this commit; it is mended.

**Not done on this file:** nobody has started it on a phone, signed in on it, bought in it or had a notification from it.

## Known in it

- January's fasts, as in 122 (`theophany-fast/README.md`).
- The full player's switch cuts its second word ("Wor…" for "Words"): new in it, mended for 125.
- Today on a day whose feast has no icon (January 1) shows a large empty plate with a small cross.
- In the Bible, while a chapter is read aloud, a strip of cut letters shows between the reading bar and the bottom bar.
- A long word cut on the first week's card and on a look's tile, with the largest letters, as in 123.

## The check after it

The gate on the same commit: GitHub run 53229448159, January 2, 01:27 to about 03:00 UTC, all 84 jobs to their end. 5,962
controls tapped, 4 did not answer: Morning and Evening on Your rule, in English and in Arabic. What is real in the rest:

- "Writings" and "Web" on St. John Chrysostom's page do not answer, and his rows "In Orthodox History" run off the screen.
  Both, and Your rule, are mended for 127.
- Coming back to Today without an account, a drawing at the left jumps down 26 px. "Save" on the Desert Fathers' card and
  "Listen" make a card jump. With Today's chat, for 128.
- The eras' slider in Orthodox History did not follow the thumb. The saints' list is a tenth shorter once its rows are drawn,
  at 360 wide. With the builder.
- About forty of the walk's questions ask for the old Today, the old Your rule and the old saint's page. Each page's own chat
  writes them anew. Until then a walk's "no" on those pages is read by eye.

The checker's own word: `../update-notes/test-builds/check-126.md`, which reads 124 to 126 together.

## His steps

1. 124 goes over 123.
2. Install `app-release.apk` from https://github.com/lifeistheosis/purifyapp/releases/tag/android-release
   (sha256 `bf76521607e78f79f781fd1cc16017bc12bdb8953233a894b21d46f279cac0de`).
3. What he finds is written down: `node scripts/drop.mjs phone android --words "..." --build 124`.
4. His checklist of all 87 notes, before and after, is taken from this file (`../update-notes/checklist/`).
