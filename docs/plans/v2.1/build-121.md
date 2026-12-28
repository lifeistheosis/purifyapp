# Build 121: 2.1 for Android with everything, the one for the store

Cut on December 28, 2026, after the last checker's yes (`gate-2-1-last.md`, 01:38 UTC). Edgar's word for it, typed in the
Overseer's chat on December 27 about 21:03 UTC: "Send out all the fixes for the website and the app. We'll approve on all
of it."

## What it is

**2.1, build 121**, Android. GitHub Actions "Android build" run 52203809064 (run 121), local-first, the main web, publish
on, from this branch at `8d7970045015e31e38642455935c5ad0df479996`. Its app code is the checked commit's,
`6e0d915f76bb7404f077b54d304080df3de01831`: nothing but `docs/` differs. Started 01:39:50 UTC, on the download page at
01:50 UTC on 2026-12-28, in the place of 119: `app-release.apk` for his phone, `app-release.aab` for Google Play. **It is not
submitted:** he submits himself. Nobody is told of it by the app before a store serves 2.1.

Beside what 120 has: a tap on Today answers in about half the time; "Begin" and "Continue" clear of the phone's own bars in
all 21 languages; the first steps and Today right on a tablet; the feasts' icons on Today, Christ's face free of the bar;
the day's saint carried into his page; the tour's bar at larger letters; the true sentences on what a free account keeps.

## Read before he was told

- **The files are whole:** net.purifyapp.purify, versionCode 121, versionName 2.1, for Android 7 and up, not a debug build,
  signed with the same certificate as 119, so it goes over a test build before it. The same 13 permissions as 119.
- **95.1 MB**, and 100.7 for the store's file (119: 92.0 and 97.5).
- **The APK and the store's file carry the same 7,973 files of the app**, byte for byte. Beside the export the walks went
  over, the same pages and pictures, 2,624 texts held one by one. What differs is the build's own name and five pieces of
  code that carry the store's own values: its keys, the hour it was built, and the EIKON Box's switch. It talks to the main web
  and its database alone.
- **The EIKON Box is on in it, as it was in 119** (a secret at GitHub; only a reader with Pro sees the Box in You). The walks
  go over an export where it is off, so that one row and its page are not walked.
- **Google's three numbers** (`r8.json` in the store's file), each wanted over 25: optimized 48.9, renamed 49.5, removed 49.3.
- **`androidx.activity.EdgeToEdge` keeps its name** in the code. In 119 it did not.
- **Its own pages, taken out of the APK and opened as a phone opens them,** at 390 by 844 with no network: fourteen pages and the
  very first opening, none with an error, a missing picture or a line past the edge. On the same files the walk's sections
  46, 53, 86 and 87, every check passed: Begin on 252 first screens, the button of 396 later steps, Today's one edge on
  tablets. Today, Pascha, Pentecost and the Dormition by eye.

**Not done on this file:** nobody has started it on a phone, signed in on it or bought in it.

**119's file for Google Play is no longer on the download page:** each publish puts its files in the last one's place. Should
the safety net be wanted, branch `build/119` still stands and GitHub makes it again in ten minutes, under a new number.

## Known in it

The fasts of January, as in 2.0: "No fast" on January 5, a fast on January 6, Theophany itself, and fish on January 2 and 3 for
the old calendar. The mend is made and waits for his priest's word and his own yes (`theophany-fast/README.md`). If they come
before he submits, it goes in on this same line, the checker looks at what changed, and 122 is cut.

## His steps

1. If Purify on the phone came from Google Play, uninstall it first: the store's copy has another signature, and what was
   kept on the phone alone, without an account, goes with it. A test build before it can stay: 121 goes over it.
2. Install `app-release.apk` from https://github.com/lifeistheosis/purifyapp/releases/tag/android-release. The phone's own
   Settings, Apps, Purify says 2.1. Inside the app nothing tells of 2.1 before January 1; that is right.
3. The seven things at the top of `docs/PHONE-WALK.md`, then the whole walk. Only the no's are told.
4. His words are written down: `node scripts/drop.mjs phone android --words "..." --build 121`.
