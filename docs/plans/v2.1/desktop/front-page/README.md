# The website's new front page, built (note 64)

**State, December 27, 2026: built whole and checked by its builder. It waits for the Overseer, a fresh checker, his priest's word, and Edgar's yes for `main`.** His yes of December 27 is to the look. No code of it is on the branch: it is `front-page.patch`. The design and its reasons are in `../../suggestions/notes/64-front-page-rest/`.

| A phone | A tablet | A computer |
|---|---|---|
| `phone.jpg` | `tablet.jpg` | `desk.jpg` |

`stills/` has six: the opening, the four Apostles and "Take Purify with you", on a phone and on a computer. The readers and the counts in all of them are made up.

**To start it:** put this patch last in `of` in a copy of `round-1.json`, `node scripts/overseer/round.mjs <that copy> --at <folder>`, then in that folder `npm ci && npm run build && npm run start`, and open `/`. Without the database's keys it shows the committed store numbers.

## What it is

The first screen stays. Under it, in this order: where the Church of the Apostles went (Christ, the four Apostles, their bishops today), Learn, Sing, Read, Discover, the app on one phone, what readers say, and the church's door, "Come and see." It moves as "What comes" in the note has it. The old sections under the first screen, a computer's and a phone's, go out with it.

## Laying it on

- `git apply --3way docs/plans/v2.1/desktop/front-page/front-page.patch`, or as the last line of `of` in `round-1.json` or `round-2.json`. Clean on both as they stood at 06:30 UTC on December 27. Round 1 with it is the tree `484a7494350f`.
- **With note 72 (`held.patch`, `held-pictures.patch`):** `lib/history/churches.ts` and `public/history/line/christ.v1.*` are note 72's, taken whole and unchanged. Both patches make these files, so whichever goes second leaves them out (`git apply --exclude`). **Note 72 has changed `churches.ts` since (its `held.patch` of 9f1a208f1): take its version, whichever goes first**; its chat ran this page's test with it, and it passes. The two also meet in `en.json`, right under this page's eleven lines: keep the eleven, and note 72's `study.history.succession.door` with the four under it (its README, "For the build", 7). If note 72 changes them again, its version is the right one; `lib/marketing/__tests__/frontPath.test.ts` says whether this page still stands on it.
- The link under the Apostles takes its words from `study.history.succession.title`: "From Bartholomew back to Christ" today, and note 72's words when that goes up.
- "Open Purify" is left as the first steps (round 2) have it.

## For whoever puts it up: the store numbers

Under "Take Purify with you" the numbers are read when the page is asked for, by the same `getStoreProof()` as today's front page. The App Store's comes from Apple itself, kept an hour. Google Play's is what was last saved in the Admin (`site_settings`, `store_ratings`), and so are the readers' words. The date is the older of the two readings, so **an old Google Play reading keeps the date old: read the listing again in the Admin and save it on the day.** The page then has it within a minute. "October 18, 2026" on the live page would mean that one of the two was not read and the number in `lib/marketing/storeRatings.ts` stands in its place.

## What waits for his priest

In `lib/marketing/frontPath.ts`: `PATH_ASK` (the question, its answer, the sentence under it), `PATH_CHURCH` (Learn) and `PATH_DISCOVER` (Discover). They stand in English in all 21 languages. When they are translated, `ENGLISH` and `IN_PLACE` (`components/marketing/front/path/look.ts`) come off them. If he would rather not begin with Christ, `PATH_ASK.called` set to true draws the way back.

## What was checked, and how it came out

| What | Result |
|---|---|
| Typecheck, unit tests, lint | Round 2 as it stood at 06:30 UTC, with this page (tree `ece9bc9ae771`): 0 type errors, 0 lint errors, 19,283 tests pass |
| The website's build | Stands on round 1, and on that same round 2 |
| The apps' exports | Android and iOS both build, on round 1, before that last mend (the apps do not show this page). The shop stood on two made-up pieces. In them: 17 KB of styles that only the site's own front door loads, and Christ's icon, 224 KB in two files, which no screen of the apps shows yet |
| Contrast, touch, mirror (`mock.mjs`) | 390, 800, 1032 and 1440, English and Arabic; six palettes at 390. All pass |
| Room for the words (`fits.mjs`) | 21 languages, 320 to 1440 wide, low windows too: every word has its room |
| The motion (`comes`, `first`, `jump`, `stays`) | As drawn, on a phone, a tablet on its side and a computer. The phone never covers the heading under it. Nothing takes the scroll away, and nothing shifts by itself |
| Keyboard and screen reader (`tab`, `kbd`, `axe`, `covered`, `back`) | Everything is reached and seen, in order. `axe` has one finding, in the site's footer, there before |
| The server's words and the browser's (`hyd.mjs`) | 21 languages, on a phone and on a computer: the same, no React error. Today's page logs #418 in Georgian and Nepali, because Chrome cannot write those months and turns the dates into English. This page writes its dates on the server alone (`FrontPath.tsx`, `written`) |
| Speed (`speed.mjs`, a slow phone) | The first picture stands at 3.3 s, as today. 1,518 KB travel, before 1,464. A computer: 0.6 s, as today |
| Smoothness (`glide.mjs`) | A phone made four times slower: 58 pictures a second. A computer: 60; made twice slower, 53 on the first way down and 59 after; **made four times slower, 36 on the first way down**, where today's page has 58, and 57 to 58 after that |

**Why the first way down is slower on a slow computer.** It is worse there than today's page, and there was no one plain thing to mend, so it was left. Measured at four times slower (`trace.mjs`, `sel.mjs`): the browser is busy about 70% of the way, settling styles (1.2 s of 5.3), painting and layering. Unpacking pictures is not it (0.1 s, on another thread). Taking out one motion at a time (`fps.mjs`) moved it little, from 34 to 37 as it is, to 31 to 40: the icons settling, the wall's drift, the phone's rise, the mist, or a fade in place of the arrival. Only with no arrivals at all did it reach 48 to 49. So it is the parts arriving one after another, each a little. Fewer of them arriving is the only thing that would help, and that changes how it moves.

**Two faces of the wall changed on December 27.** St. Matthew's icon is Hilandar's, on Mount Athos, and nobody names the home of St. Cyril of Alexandria's: neither may stand on a page that sells Purify (Edgar's word of 2026-11-11, `lib/marketing/heritagePictures.ts`; Saint Additions found both, and they join that list after December 29). In their places stand St. Gregory of Nyssa, beside his brother St. Basil, and St. Meletius of Antioch. St. Philip, St. Mary Magdalene, St. Eustathius and St. Gregory Palamas moved, so that the Apostles stay together and no two of one painter's bishops stand side by side. The six stills show none of these. The test now asks by a picture's file and not by the saint's name, so another picture of the same saint does not trip it.

Mended on the way: long words at 320 wide, the app's words on low laptops, the closing links over the bright door on narrow computers, the door over the words on an upright large tablet, and English full stops in Arabic. In Arabic and Urdu the door's picture is turned, so its opening stands away from the words.

`checks/` holds the scripts written or changed for this page. The others are in the note's folder. They run against a served build: `ROOT=<a built copy> node <script> <port>`.

## Not checked, and known

- **No real iPhone, no Safari, no real phone of any kind.** Everything ran in Chromium.
- **No native reader has read the names.** `names.md` has each one's source, and which want a reader most.
- Smoothness on a computer and the motion there were run again on the final build. The phone's motion and smoothness, and the speed, were measured before the last small mends, none of which touches them.
- Round 2 still grows. What is said of it here holds for the tree named above.
- After the two faces were changed (below), these were run again: contrast at 390 and 1440 in English and 390 in Arabic, the server's words in three languages, the page as claude.ai shows it, and the pictures. The other checks are from the build before; nothing in them touches a face.
- The private page for Edgar was looked at as claude.ai shows it, whole, at a phone's and a computer's width: every part arrives, no picture is missing, "Next" turns, no errors. That is a copy of the viewer, not his own phone.
- On a computer the wall's edge cuts some icons and their keyboard ring, and one face is half under the top bar when the keyboard reaches it, as in the version he took. On low, wide windows the wall can end with a strip of night beside it.
- With a phone's letters doubled, the top bar's menu button runs past the edge. The live site does the same.
- Sing's button opens the chant's own page, and plays nothing here, until its singers have said yes (`PATH_CHANT.plays`).
