# The website's new front page, built (note 64)

**State, December 27, 2026: built whole and checked by its builder. It waits for the Overseer, a fresh checker, his priest's word, and Edgar's yes for `main`.** His yes of December 27 is to the look. No code of it is on the branch: it is `front-page.patch`. The design and its reasons are in `../../suggestions/notes/64-front-page-rest/`.

| A phone | A tablet | A computer |
|---|---|---|
| `phone.jpg` | `tablet.jpg` | `desk.jpg` |

The readers and the counts in the pictures are made up.

## What it is

The first screen stays. Under it, in this order: where the Church of the Apostles went (Christ, the four Apostles, their bishops today), Learn, Sing, Read, Discover, the app on one phone, what readers say, and the church's door, "Come and see." It moves as "What comes" in the note has it. The old sections under the first screen, a computer's and a phone's, go out with it.

## Laying it on

- `git apply --3way docs/plans/v2.1/desktop/front-page/front-page.patch`, or as the last line of `of` in `round-1.json` or `round-2.json`. Clean on both as they stood at 05:15 UTC on December 27.
- **With note 72 (`held.patch`, `held-pictures.patch`):** `lib/history/churches.ts` and `public/history/line/christ.v1.*` are note 72's, taken whole and unchanged. Both patches make these files, so whichever goes second leaves them out (`git apply --exclude`). If note 72 changes them again, its version is the right one; `lib/marketing/__tests__/frontPath.test.ts` says whether this page still stands on it.
- The link under the Apostles takes its words from `study.history.succession.title`: "From Bartholomew back to Christ" today, and note 72's words when that goes up.
- "Open Purify" is left as the first steps (round 2) have it.

## What waits for his priest

In `lib/marketing/frontPath.ts`: `PATH_ASK` (the question, its answer, the sentence under it), `PATH_CHURCH` (Learn) and `PATH_DISCOVER` (Discover). They stand in English in all 21 languages. When they are translated, `ENGLISH` and `IN_PLACE` (`components/marketing/front/path/look.ts`) come off them. If he would rather not begin with Christ, `PATH_ASK.called` set to true draws the way back.

## What was checked, and how it came out

| What | Result |
|---|---|
| Typecheck, unit tests, lint | Round 2 as it stood at 05:15 UTC, with the final page: 0 type errors, 19,177 tests pass. Lint: 0 errors, on round 2 before it grew at 04:43 |
| The website's build | Stands on round 1, and on round 2 before it grew at 04:43. What it gained then was not built with this page |
| The apps' exports | Android and iOS both build, on round 1, before that last mend (the apps do not show this page). The shop stood on two made-up pieces. In them: 17 KB of styles that only the site's own front door loads, and Christ's icon, 224 KB in two files, which no screen of the apps shows yet |
| Contrast, touch, mirror (`mock.mjs`) | 390, 800, 1032 and 1440, English and Arabic; six palettes at 390. All pass |
| Room for the words (`fits.mjs`) | 21 languages, 320 to 1440 wide, low windows too: every word has its room |
| The motion (`comes`, `first`, `jump`, `stays`) | As drawn, on a phone, a tablet on its side and a computer. The phone never covers the heading under it. Nothing takes the scroll away, and nothing shifts by itself |
| Keyboard and screen reader (`tab`, `kbd`, `axe`, `covered`, `back`) | Everything is reached and seen, in order. `axe` has one finding, in the site's footer, there before |
| Speed (`speed.mjs`, a slow phone) | The first picture stands at 3.3 s, as today. 1,518 KB travel, before 1,464. A computer: 0.6 s, as today |
| Smoothness (`glide.mjs`) | A phone made four times slower: 58 pictures a second. A computer: 60; **made four times slower, 32 to 36 on the first way down**, where today's page has 58, and 55 after that |

Mended on the way: long words at 320 wide, the app's words on low laptops, the closing links over the bright door on narrow computers, the door over the words on an upright large tablet, and English full stops in Arabic. In Arabic and Urdu the door's picture is turned, so its opening stands away from the words.

`checks/` holds the scripts written or changed for this page. The others are in the note's folder. They run against a served build: `ROOT=<a built copy> node <script> <port>`.

## Not checked, and known

- **No real iPhone, no Safari, no real phone of any kind.** Everything ran in Chromium.
- **No native reader has read the names.** `names.md` has each one's source, and which want a reader most.
- The motion, smoothness and speed were measured before the last small mends, none of which touches the motion.
- On a computer the wall's edge cuts some icons and their keyboard ring, and one face is half under the top bar when the keyboard reaches it, as in the version he took. On low, wide windows the wall can end with a strip of night beside it.
- With a phone's letters doubled, the top bar's menu button runs past the edge. The live site does the same.
- Sing's button opens the chant's own page, and plays nothing here, until its singers have said yes (`PATH_CHANT.plays`).
