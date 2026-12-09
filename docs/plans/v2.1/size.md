# The app's size before 2.1 (measured 2026-12-09)

His word, 2026-12-09: "yes measure and see what you can optimize and then we will add stuff optimally". Measured by the 2.1 chat (session_01VuYTwbeHrdh46zsjppvCih). A plan for his yes: nothing below is built until he says so.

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

The export walk (`scripts/export-walk.mjs`, the app as the phones' shells serve it, with no network) on the rewritten copy, started 2026-12-09: sections 1 to 12 (the Bible with and without the Greek, the commentary rail, a long work of the Fathers, the Saints tab, every page's width, the shop, a verse's gestures) passed, 87 checks, none failed. The rest of its 55 sections are running; their result is written here when they end.

## The order, at his yes

1. Fixes 1 to 3, each with a test that fails without it, the record in `docs/build/app-size.md`.
2. The export cut again and walked; the size read against the ceiling.
3. Then 2.1's pieces, each weighed as it is added.
