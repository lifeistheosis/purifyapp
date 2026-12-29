# Build 122: 2.1 for Android, the one for the store

Cut on December 29, 2026, after the checker's yes (`gate-122.md`, 02:36 UTC). Edgar's word for it, typed in the Overseer's
chat on December 28, 05:58 UTC: "perfect let'sock that in".

## What it is

**2.1, build 122**, Android. GitHub Actions "Android build" run 52434461525 (run 122), local-first, the main web, publish
on, from this branch at `f82e2573dfe38c19bb6768f1cc373e5ce1b479c2`. Its app code is the checked commit's,
`af89e2bbc99148042a747aae2dd694f161e947c7`: nothing but `docs/` differs. Started 02:37:08 UTC, on the download page at
02:47 UTC, in the place of 121: `app-release.apk` for his phone, `app-release.aab` for Google Play. **It is not submitted:** he
submits himself. Nobody is told of it by the app before a store serves 2.1.

Beside what 121 has: Begin opens the prayer on a screen of its own (notes 83, 84); a pulled sheet follows the finger (78);
the bar at 80 with thicker icons (79, 81); the next chapter opens past the end (80); sharp pictures (82); no light behind a
verse, a saint's words or today's square; the note's two new lines; the checker's finds 1 to 25, but 12 and the second cause of
14 b, which wait for after 2.1.

## Read before he was told

- **The files are whole:** net.purifyapp.purify, versionCode 122, versionName 2.1, for Android 7 and up, signed with the same
  certificate as 121, so it goes over it. The same 13 permissions.
- **96.3 MB**, and 102.0 for the store's file (121: 95.1 and 100.7).
- **The APK and the store's file carry the same 7,967 files of the app**, byte for byte.
- **Google's three numbers** (`r8.json` in the store's file), each wanted over 25: optimized 48.9, renamed 49.5, removed 49.3.
- **`androidx.activity.EdgeToEdge` keeps its name** in the code.
- **The note's two new lines are in it, and no word of the three lights is left** in its pages, code or styles.
- **Its own pages, taken out of the APK and opened as a phone opens them,** twelve at 390 by 844 and eight at his phone's size
  (434 by 964): each opens, the bar 80 high with its foot on the screen's, and none throws. Begin tapped on Morning prayers and
  on Today: the prayer's own screen, black, its first line lit. Ten of them looked at by eye.

**Not done on this file:** nobody has started it on a phone, signed in on it or bought in it. What was walked by hand and by
machine is the export of the same commit (`gate-122.md`), not this file.

## Known in it

The fasts of January, as in 121 and 2.0 (`theophany-fast/README.md`). If his priest's word and his own typed yes come by
December 29, 23:00 UTC, they go in on this same line, the checker looks at what changed, and both builds are made once more.

## His steps

1. A test build before it can stay: 122 goes over it. Purify from Google Play is uninstalled first, for its signature is
   another; what was kept on the phone alone, without an account, goes with it.
2. Install `app-release.apk` from https://github.com/lifeistheosis/purifyapp/releases/tag/android-release, or the file from
   his chat (sha256 `0f8e1648c54d92f632c1b37142abd7da5eef4d2db18e306aa6d82e70f058aa1f`). The store's file is `app-release.aab`
   there (sha256 `f778cd664361f330daac31c6c59dac7032f44fc107e76a2e5c7f8c6da319d378`).
3. The seven things at the top of `docs/PHONE-WALK.md`. Only the no's are told.
4. His words are written down: `node scripts/drop.mjs phone android --words "..." --build 122`.
