# Test build 117: 2.1, smooth

His word on build 116, 2026-12-24: "so the app feels clunky in regards to things loading in and pages opening up. a
reoptimization is needed to smooth out the app". 116 was to be the last build of 2.1; this one replaces it.

## What it is

**2.1, build 117**, Android. GitHub Actions "Android build" run 51704295305 (run 117), local-first, the main web, publish on,
from branch `build/117` at `86506109a`. Published to the android-release download at 01:59 UTC on 2026-12-25. The store build
numbers in `lib/appUpdate/release.ts` stay 0: no installed app is prompted to fetch it.

What it carries that 116 did not (`smooth.md`, with the figures and the picture):

- A page arrives whole: its words and pictures together, in one movement, and nothing in it fades in after it.
- The tapped tab lights at the tap; a tapped card dims at once and stays so until its page is there.
- The main pages and their first pictures are made ready while the reader is still, after a first tap too.
- The work that changed nothing is gone: the whole screen styled again at every switch, each page's code run twice, the
  computer's half of a page drawn hidden, every saint drawn before any was shown.
- The welcome's question has a fade of its own over Today. A Father's name on Today's saying says it is English.

## Read before he was told

The APK is whole (unzip finds no errors): net.purifyapp.purify, **version 2.1, build 117** (versionCode 117), 91.8 MB, as
116. In its files: the one rule, the question's own fade, the loader's mark, the small rope tile, and no computer's half in
Prayers.

## The gate

Gate 2.1-6b, GitHub Actions run 51704293024, on the same commit: `docs/handoffs/gate-2.1-5-walks/FINDINGS.md`.

## After it, on the branch, for the website alone

- Opened by its own address, Saints and every saint's page was drawn twice (React's error 418), found by rehearsing the
  website and mended (`lib/ui/useTakingOver.ts`). The apps open no page that way.
- The sheet that offers the app on a phone browser leaves no card dimmed behind it.
- The website's build of the final code was then walked: 18 pages opened by address on a phone and a computer, twice each,
  without an error; Discover, the calendar, the shop and the invitation; and the full list of saints, with Back to the last.

## His steps

Uninstall the Purify on the phone first, then install `app-release.apk` from the android-release download. What was kept on
the phone alone, without an account, goes with the old one.

## Next

At his "put it live": 2.1 whole on the website, its note dated that day, then the repository private.
