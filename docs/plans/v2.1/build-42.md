# Build 42: 2.1 for the iPhone with everything, the one for the store

Cut on December 28, 2026, after the last checker's yes (`gate-2-1-last.md`, 01:38 UTC), and started from the Overseer's chat,
where Edgar's word was typed on December 27 about 21:03 UTC: "Send out all the fixes for the website and the app. We'll
approve on all of it."

## What it is

**2.1, build 42**, iPhone and iPad. GitHub Actions "iOS build (signed)" run 52203931727, packing on, upload on, from this branch
at `8d7970045015e31e38642455935c5ad0df479996`. Its app code is the checked commit's,
`6e0d915f76bb7404f077b54d304080df3de01831`: nothing but `docs/` differs. Started 01:40:49 UTC, sent to App Store Connect and put
on https://github.com/lifeistheosis/purifyapp/releases/tag/ios-release by 02:04 UTC, in 41's place there; 41 itself stays with
Apple. **It is not submitted for review:** he submits himself. What is new in it is what is new in 121 (`build-121.md`), and
one thing of its own: it is the first iPhone build that keeps its texts packed.

## Read before he was told

- **The file is whole:** net.purifyapp.purify, version 2.1, build 42, its widgets the same numbers, iPhone and iPad, from iOS 15
  (the widgets from 16).
- **Signed for the App Store:** no list of test phones in it, no debugging; notifications on Apple's real line, Sign in with
  Apple, and the group the widgets read from, in the app and in the widgets. Apple's own check of the file: no errors, and the one
  known notice, that uploads from April 2027 need Xcode 27 (`docs/IOS_BUILD_SETUP.md`). Build 41 had the same.
- **Size: 102.0 MB** to send (41: 107), and about 140 MB open on the phone's disk, 96 of it the app's own pages, where those
  pages took about 250 before. What the App Store shows for it is read on its page once it is served.
- **Every packed text opened:** 7,370 of them, taken out of this file, each as long as it says it is. Held against the iPhone's
  export made here from the same commit: the same pages, texts and pictures; what differs is the build's own name and the
  pieces of code that carry the store's values, as in 121. In the run itself, GitHub's Mac asked the app's own Swift for all 7,974 files:
  none differed, half a millisecond each.
- **It talks to the main web and its database alone,** and carries January 1, 2027 as the day it opens. The EIKON Box is on in it,
  as in 121.
- **Its own pages, unpacked and opened at 390 by 844 with no network:** fourteen pages and the very first opening, none with an error,
  a missing picture or a line past the edge.

**Not done on this file:** nobody has started it on an iPhone, and so the packed texts on a real one are not seen, nor a purchase, a
notification or the widgets. Whether TestFlight shows it already is seen only there: Apple works on a new build for some minutes,
and writes to him if it finds a fault.

## Known in it

The fasts of January, as in 121 (`build-121.md`, "Known in it"). If the mend comes in, 43 is cut.

## His steps

1. On the iPhone: TestFlight, Purify, **2.1 (42)**, Update. What was kept on the phone stays.
2. Inside the app nothing tells of 2.1 before January 1; that is right.
3. First, because it is new in this build: put the phone in airplane mode, open Purify, then a chapter of the Bible, a saint and a
   prayer. Each opens as before, at once.
4. The seven things at the top of `docs/PHONE-WALK.md`, then the whole walk. Only the no's are told.
5. His words are written down: `node scripts/drop.mjs phone ios --words "..." --build 42`.
