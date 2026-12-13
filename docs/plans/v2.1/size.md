# The app's size before 2.1 (measured 2026-12-09)

His word, 2026-12-09: "yes measure and see what you can optimize and then we will add stuff optimally". Measured by the 2.1 chat (session_01VuYTwbeHrdh46zsjppvCih). Fixes 1 to 3 built the same day at his word, "do those fixes": see "Built" below.

## The measure

The Android export cut the store workflow's way (`node scripts/gate/export.mjs --platform android`, from `28d89022d`, the main web's public key as his standing word allows):

| | Now | Ceiling (`lib/build/exportSize.ts`) |
|---|---|---|
| Packed, file by file (about what a phone downloads) | **85.3 MB** | 85.0 MB |
| On disk (what an iPhone keeps) | 232.0 MB in 7,698 files | 240 MB |

**The build stops:** the branch is 0.3 MB over the packed ceiling, so no store build can be cut from it today. 2.0's build 111 was 84.9 MB (cut from `f051c595`); the 141 commits on the branch since then added 0.4 MB and took the last of the room. The disk ceiling is close too: 8 MB left.

Where the weight is, packed:

| Folder | Packed | On disk | What it is |
|---|---|---|---|
| `bible-data` | 15.6 MB | 55.9 MB | the Greek and Hebrew word by word (8.5), the Fathers' commentary (4.8), the cross-references (2.0) |
| `saints` | 16.0 MB | 38.8 MB | the 264 saint icons (9.5), and the pages of 321 saints and their works (6.5) |
| `saints-data` | 12.2 MB | 33.5 MB | the Fathers' works |
| `bible` | 11.2 MB | 42.5 MB | 1,364 chapter pages |
| `_next` | 8.2 MB | 23.1 MB | the app's code (3.4), the 21 languages (2.6), the fonts (2.1) |
| `covers` | 5.9 MB | 5.9 MB | covers carried for offline (64 files) |
| `audio` | 3.8 MB | 3.8 MB | the six background sounds and their pictures, the anthem's art |
| everything else | 12.4 MB | 32.4 MB | Discover's tiles, History, theology, councils, themes, icons, the other pages |

## What can come off without a reader seeing any change

### 1. The start-up scripts, once (about 7.5 MB)

Every page in the apps carries eight small scripts that prepare the first frame as the app opens (whose things the device holds, the reader's palette, motion, the language, the kept day, the store, and two more; `app/layout.tsx`). They run once, from the front door, when the app starts. A page reached inside the app never runs them again (the app's framework does not run a script it draws later), yet each of the 2,519 pages carries their full words: about 3 KB a page, 7.5 MB in all, 9% of the app.

The fix: after the export, each inner page keeps the scripts' tags and loses their words; the front door keeps everything. The same kind of step as the three prunes the build already makes (`scripts/native-build.mjs`); the website is not touched.

**Measured on a copy (2026-12-09):** all 2,519 pages rewritten and read back whole; 85.3 MB to **77.7 MB** packed, 232.0 to 213.2 MB on disk. The export walk on that copy: see "The walk" below.

Size: small. Easy. Risk: low (it rests on how the app's framework treats a page's scripts, which the walk and a phone walk check).

### 2. The search engines' data, out of the apps (about 0.2 MB)

612 saint, work and History pages carry a block of data written for Google (`application/ld+json`). Nothing in the apps reads it. Written for the website alone. Size: tiny. Easy. Safe.

### 3. The covers' second copy (about 2.7 MB)

28 covers carried for offline (the Fathers' portraits on the councils, How you feel's doors) ship twice: as AVIF, which the app draws, and as JPEG, kept for a phone that cannot draw an AVIF. The councils' History pictures already work the lighter way: the AVIF in the app, the JPEG from the website behind it. The fix does the same for these 28. Size: small. Easy. Risk: low. The one difference: an iPhone older than iOS 16.4 with no signal shows the plain plate for these 28 pictures (it already does for the councils' pictures).

**After 1 to 3: about 74.8 MB packed and 210 MB on disk, about 10 MB of room under the ceiling.**

## What 2.1's pieces cost, measured from what the app carries now

| Piece | About |
|---|---|
| A saint: its page (7 KB), its icon (37 KB), its line in the app's list | 45 KB a saint; 50 saints, 2.3 MB |
| A chant: its words' timings (the recording streams, as every chant's does) | 10 to 25 KB a chant; 30 chants, 0.5 MB |
| The History journey in the apps: its grounds, its two relief pictures, its code | 0.3 MB |
| The life of Christ: the words and the map, its icons streamed as History's pictures are | 0.5 to 1 MB |
| The same, with its 80 icons carried for offline | 3 MB more |
| The jurisdictions' calendars | 0.1 MB |

So 2.1 as scoped needs about 4 to 7 MB, inside the 10 MB that 1 to 3 free.

## Kept back: his calls, only if 2.1 ever needs more room

Each of these changes what a reader has with no signal, so none is recommended now.

| Lever | Frees | What the reader loses |
|---|---|---|
| The Greek and Hebrew word by word as a download, as the Bibles are | 8.5 MB | the interlinear with no signal until downloaded |
| The Fathers' works fetched when first opened | up to 12.2 MB | a work never opened, with no signal |
| The Fathers' commentary as a download | 4.8 MB | the commentary with no signal until downloaded |
| The saint icons as AVIF | 2.9 MB | icons on an iPhone older than iOS 16.4 with no signal |

Looked at and left: the background sounds (already mono, 45 to 80 kbps), the fonts and the 21 languages (the app works offline with them), the code (no dead weight found worth a risk).

## The walk

`scripts/export-walk.mjs` serves an export as the phones' shells do, with no network, and taps through it.

- **The rewritten copy (fix 1 alone), sections 1 to 55:** 1,567 checks passed, 29 failed. 27 of them fail word for word on the untouched export too ("Found on the way", below). The other two were timing checks of a flick (sections 50 and 55), walked while the machine ran the type check and the unit tests beside it; both pass on the built export, walked alone.
- **The untouched export** (`0ebb1502`), sections 30, 33, 48, 50 and 55: 262 passed, the same 27 failed.
- **The built export, all three fixes** (`6c5de47d`), sections 21, 30, 33, 35, 38, 41, 48, 50, 55 and 56 to 75: 791 passed, the same 27 failed and nothing else. Section 21: a page carries the pre-paint scripts' tags and not their words, and the front door keeps all eight; John 1 is 27.6 KB to read. Section 35: exactly the carried files ship, 36 of them. Section 41, with no network: the reading room draws 38 carried covers, every one loaded, each from the bundle's own AVIF.
- **The built export again, the screens with pictures** (sections 13, 22, 24, 36, 40, 42, 43, 46 and 51: no signal, Today, the first open, a saint, Saved, History, every iPad, You, a Father's work): 416 passed, none failed.

## Built (2026-12-09, `6c5de47d`)

His word: "do those fixes".

1. **The pre-paint scripts' words, in the front door alone.** `scripts/lib/prepaint-words.mjs`, run by `scripts/native-build.mjs` after its prunes: a script is a pre-paint script when its element carries `suppressHydrationWarning` and inline words (every one in `app/layout.tsx` does; a test holds that). Byte-exact on React's text rows; a row anything else refers to, and a payload's last row, are left whole. 15,115 inline scripts and 5,038 text rows in 2,519 payloads. Its output on the first export was byte-identical to the copy the walk passed. Tests: `lib/build/__tests__/prepaintWords.test.ts`; the walk's section 21 now fails a page that carries the words, or a front door that lost them.
2. **The search engines' data on the website alone.** The saint, work and History pages write it under `!IS_STATIC_EXPORT`. Test: `lib/build/__tests__/searchDataWebsiteOnly.test.ts` (it fails on the old pages).
3. **The carried covers as their AVIF alone.** `lib/media/carried.ts` carries each cover's AVIF and not its JPEG; `avifFor` gives the bundle's AVIF for any carried one, whichever address its JPEG has. Found while building it: four places draw a portrait alone, with no AVIF offered first (the You tab's covers, a walkthrough's portraits, a shared picture's face, a passage's look), and would have shown their fallback with no signal; they ask `plainPictureUrl` now, which gives the bundle's AVIF, so a phone that draws an AVIF sees exactly what it saw. On an iPhone older than iOS 16.4, those four places show their fallback (in the You tab and the walkthroughs, the plate with the cross) for these 28 portraits, with or without signal. Tests: `lib/media/__tests__/carried.test.ts` and the councils' and theology tests moved to the rule; the walk's sections 35 and 41 read it.

**The export after** (`node scripts/gate/export.mjs --platform android`, cut from the change as first committed, `d148cc17`, which `6c5de47d` is after a rebase onto the arbiter's admin-only `6cd020bb`): **74.8 MB packed and 209.6 MB on disk in 7,670 files**, under both ceilings (85 and 240); the build passes its guard. Room: 10.2 MB packed.

| Folder | Before | After |
|---|---|---|
| `bible` | 11.2 MB | 7.2 MB |
| `saints` | 16.0 MB | 13.8 MB |
| `covers` | 5.9 MB | 3.1 MB |
| `history` | 1.4 MB | 1.3 MB |
| `theology` | 1.2 MB | 1.0 MB |
| The whole export | 85.3 MB | 74.8 MB |

Checks: typecheck 0 errors; unit tests 17,134 passed, 9 skipped, 0 failed (1,427 files); eslint on every changed file clean; the push guard's own run on `6c5de47d` clean. The website build (`npm run build`) green; its saint and work pages still write the search engines' data (read in the built server code, since a local start needs the database's address), and the app's export carries it on no page (it was 612). The iPhone export (`node scripts/gate/export.mjs --platform ios`, from `42819295`): 74.8 MB packed and 209.6 MB on disk, the same as Android's.

## Found on the way, for 2.1: 27 checks of the export walk fail on the branch as it was

The walk was run on the untouched export too (`0ebb1502`, the head before the fixes, cut the same way), to tell what the fixes changed from what was there. 27 checks fail on both, word for word, so they come from the branch, not from these fixes:

- Section 30 (1): the bell does not show a board message published after the build.
- Section 33 (2): Genesis 1 opens with its first verse at 537 of 780 px (360 wide) and 568 of 844 (390 wide), lower than the walk allows.
- Section 48 (24): Prayers' Practices shows three tiles (the Hours, Akathists, Learn to pray) where the walk expects four with Your rule; the daily rule's page and the Devotional chapter's lines differ from what it expects, and at three of its checks an icon is drawn past 1.4 times its own pixels.

Each is either a fault or a walk that did not follow a change made on purpose in 2.0; which, is read one by one. They go into 2.1 (a release ships finished) and must pass before a test build reaches him (the pre-build gate).

### Read and mended (2026-12-09, his word: "fix those"; `a9f3ed19`)

- **A fault, four of the 24 in section 48:** 2.0 stood the Hours two rows tall on a phone and drew them with the cuts made for a tile 169 by 146, so three Hours' icons were drawn far past their own pixels at three pixels to the point: the Sixth Hour's Crucifixion 1.74 times (noon to three, which the walk never looked at), Compline's Theotokos 1.50, the Ninth Hour's Entombment 1.42. His rule on crops is sharp or not at all (`prayersHome.test.ts`). The tall tile has its own cuts now (`lib/prayers/iconCrops.ts`, `tallTileCrop`), each no closer than stays sharp, which in a tall frame shows the icon nearly whole, as the plan said it would (the Crucifixion with the Mother of God and St John). A new test holds every Hour to 1.4 in the tall box and fails on the old cuts (1.74). The look changes a little at those three Hours: a picture before and after went to him, and he said yes on 2026-12-10 ("yes to both").
- **The walk had not followed changes made on purpose,** each with his word on record:
  - Section 48, the other 20: Prayers on a phone, each thing once (his yes of 2026-12-05, `docs/plans/v2.0/prayers-phone/`): three tiles, the Hours tall, no Your rule tile, and the book without the Hours, the Akathists and the Jesus Prayer. The walk now holds that design, walks noon as well, and judges a tablet at its own two pixels to the point (every iPad), where the Akathists' Theotokos is 1.13 times its pixels.
  - Section 33: with the originals on, an Old Testament chapter carries the Hebrew's note (1.9: the Hebrew is a study aid, the Church's Old Testament is the Septuagint, per `docs/editorial-standards.md`), which puts Genesis 1's first verse two thirds down. There the walk holds the first verse to the first screen, over the pill; Genesis 1 with the originals off is held to the top three fifths, as 1.8 drew it. At his yes of 2026-12-10 ("yes to both") the note's credit line moved to the chapter's foot (`11af452c`): the first verse now stands at 497 of 780 and 528 of 844, in the top two thirds, which the walk holds, with the credit at the foot (96 checks, all passed).
  - Section 30: the bell shows no weekly board message since his word of 2026-12-05, "Throw away the weekly notes". The walk now holds that the bell opens and shows none, even one a pack brings (the pack still carries it for the store builds before 2.0).

**Walked on the export cut from `a9f3ed19`** (74.8 MB packed): sections 21, 30 and 48 passed whole (12, 9 and 86 checks: the Prayers page as he approved it, the Hours sharp at 9:41, 12:30, 15:30 and 21:30 at 1.39 to 1.40, a tablet at 0.95 to 1.13 at its own density, the bell with no weekly note); section 33 passed whole once its new check read the first verse's first line rather than its whole box, which holds the Greek and Hebrew rows (94 checks; Genesis 1 with the originals on: the first verse at 537 of 780 and 568 of 844, over the pill; with them off: 411 and 462, in the top three fifths). The before and after of the Hours' tile, from the app's own screens: `hours-tile-sharp.jpg` beside this file.

**Walked again on 2026-12-13** (asked from another chat, with his allow: "fix the 27 failing click-through checks ... before more new content goes in"): the export cut from `73a129c5` (the branch's head, with the eleven new saints; 76.4 MB packed), sections 30, 33 and 48: 9, 95 and 86 checks, every one passed. The 27 stay mended; nothing to fix. (A cloud session's browser is named to the walk in `PW_CHROMIUM=/opt/pw-browsers/chromium`.)

## The order from here

1. ~~The 27 walk checks above~~ mended and walked.
2. 2.1's pieces, each weighed as it is added.
