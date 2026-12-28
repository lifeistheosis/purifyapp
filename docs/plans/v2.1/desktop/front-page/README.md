# The website's new front page, built (note 64)

**State, December 27, 2026: built whole, and yes to the page as built.** Edgar, 06:55 UTC: "Yes to the front page". A fresh checker then said no until two things were mended (`check.md`, 08:30 UTC). They are mended here, with everything else on that list, and **the checker's second word is yes** (11:28 UTC). It waited for his priest's word and for Edgar's own yes for `main`; he gave that yes on December 28, ahead of the priest's word (below). **It is on `main` since December 28, 01:20 UTC: `live.md`.** The patches here are its history. The design and its reasons are in `../../suggestions/notes/64-front-page-rest/`.

| A phone | A tablet | A computer |
|---|---|---|
| `phone.jpg` | `tablet.jpg` | `desk.jpg` |

`stills/` has six: the opening, the four Apostles and "Take Purify with you", on a phone and on a computer. The readers and the counts in all of them are made up.

**To start it:** `node scripts/overseer/round.mjs docs/plans/v2.1/desktop/front-page/round.json --at <folder>`, then in that folder `npm ci && npm run build && npm run start`, and open `/`. Without the database's keys it shows the committed store numbers.

## Over what is live, December 28, 2026

Edgar looked at the website at 00:43 UTC and found the old page: "still showing the old design". So this page was laid over `main` as it stands (`a7f94b281`), and proved there by the Overseer. The patch is the file its checker said yes to. Of its 112 files one met something newer, a test's list (`serverWords.test.ts`), where both sides' lines stand; hence the third way of `git apply`.

| What | Result |
|---|---|
| Private words, page dates, lint, types, the apps' addresses | Yes, all |
| The unit tests | 19,791 pass and one said no: `faintText.test.ts` wants more than 30 accent words in the app, and with the old sections gone 30 are left. It is a count, so that its reading is never empty, and no fault of the page: `count.patch` makes it 20 |
| The website's build | Yes |
| `tests/smoke/front-page.spec.ts` in a browser | 15 of 15 |
| Looked at by eye | 1665 x 923 (his window), 390 x 844, 820 x 1180, and 1440 x 900 in Arabic: as in the pictures he said yes to. No picture is missing, nothing runs past the edge |

**Edgar's word for `main`, typed to the Overseer about 00:57 UTC on December 28: "Put it live".** It answers the question "Shall the new front page go live tonight, before your priest has read its lines about the Church?", so the page goes up first and his priest reads the lines after. A word the priest changes goes up by a push of its own, and so do the 20 translations.

`round-live.json` makes the tree of this push, `a81de78fed5f`: `on-live.patch` (the same patch, cut again over what is live, so that any copy can lay it on) and `count.patch`. What the page takes out of the shared stylesheet (`lm-band`, `lm-ink-gold`) nothing else uses. A fresh checker looked at this very tree and said yes at 01:17 UTC (`check.md`, "Third look"); the push, and what was seen after it, is in `live.md`.

## What it is

The first screen stays. Under it, in this order: where the Church of the Apostles went (Christ, the four Apostles, their bishops today), Learn, Sing, Read, Discover, the app on one phone, what readers say, and the church's door, "Come and see." It moves as "What comes" in the note has it. The old sections under the first screen, a computer's and a phone's, go out with it.

## Mended after the check

| The checker's fault | Now |
|---|---|
| 1. The round arrow under the opening did nothing | It brings the first piece, by the mouse and by a key. The arrow and the piece take the name from one place (`look.ts`, `FIRST_PIECE`), so one cannot go without the other. Found on the way: it would have stopped 73 px too low, and so did a piece reached by the keyboard, since the site keeps the bar's room itself. It lands right under the bar now, and the piece's last line, which stands near the window's foot there, shows at once |
| 2. On a computer five pieces had no words when the script failed or was late | Each keeps its own words beside it until the script is there and knows which to show (`PathStage.tsx`, `data-shares`). As it takes over, nothing on the page moves but those words: four window sizes in four languages (`checks/takes-over.mjs`) |
| 3. Greek said John 1:39 | 1:40, as in the Greek Church's Bible |
| 4. Some English was not marked as English | The wall's names, St. John Chrysostom's name and homily, and what the pictures of Learn, Sing and the door show, all are. The opening's own picture is as on today's page, not marked |
| Thirteen things no test held | All are. The unit tests hold what the page says and shows (`lib/marketing/__tests__/frontPathPage.test.ts`, which draws it whole in 21 languages; `lib/seo/__tests__/frontPage.test.ts`). **Four hold only in a browser, in `tests/smoke/front-page.spec.ts`:** the words change with the thing beside them, what waits comes in, a keyboard finds it there, and less motion. `npm run test:unit` alone does not run those four: `npm run test:e2e` does |

Each was broken again on purpose, and a test said so each time. `checks/checker/broken-things.mjs` has the new names of what the mends renamed, and two more things to break. St. Nicholas "of Bari" still passes, which the checker calls no harm.

The checker's six points for his priest, and the one on how far down the stores stand, are not touched: they are his and Edgar's.

## Laying it on

- `git apply --3way docs/plans/v2.1/desktop/front-page/front-page.patch`, or as the last line of `of` in `round-1.json` or `round-2.json`. Clean on both as they stood at 10:15 UTC on December 27. Round 1 with it is the tree `ad431ab25e10`; its own round is `64a3cf810d65`.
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
| Typecheck, unit tests, lint | The page's own round as it stood at 10:15 UTC (tree `64a3cf810d65`): 0 type errors, 0 lint errors, 19,589 tests pass |
| In a browser (`tests/smoke/front-page.spec.ts`) | 15 tests, each three times or more, all pass; each of the four faults above, put back, fails its own |
| The website's build | Stands on round 1, and on that same round |
| The apps' exports | Android and iOS both build, on round 1, before that last mend (the apps do not show this page). The shop stood on two made-up pieces. In them: 17 KB of styles that only the site's own front door loads, and Christ's icon, 224 KB in two files, which no screen of the apps shows yet |
| Contrast, touch, mirror (`mock.mjs`) | 390, 800, 1032 and 1440, English and Arabic; six palettes at 390. All pass |
| Room for the words (`fits.mjs`) | 21 languages, 320 to 1440 wide, low windows too: every word has its room |
| The motion (`comes`, `first`, `jump`, `stays`) | As drawn, on a phone, a tablet on its side and a computer. The phone never covers the heading under it. Nothing takes the scroll away, and nothing shifts by itself |
| Keyboard and screen reader (`tab`, `kbd`, `axe`, `covered`, `back`) | Everything is reached and seen, in order. `axe` has one finding, in the site's footer, there before |
| The server's words and the browser's (`hyd.mjs`) | 21 languages, on a phone and on a computer: the same, no React error. Today's page logs #418 in Georgian and Nepali, because Chrome cannot write those months and turns the dates into English. This page writes its dates on the server alone (`FrontPath.tsx`, `written`) |
| Speed (`speed.mjs`, a slow phone) | The first picture stands at 3.3 s, as today. 1,518 KB travel, before 1,464. A computer: 0.6 s, as today |
| Smoothness (`glide.mjs`) | A phone made four times slower: 58 pictures a second. A computer: 60; made twice slower, 53 on the first way down and 59 after; **made four times slower, 35 to 37 on the first way down**, where today's page has 58, and 57 after that |

**Why the first way down is slower on a slow computer.** It is worse there than today's page, and there was no one plain thing to mend, so it was left. Measured at four times slower (`trace.mjs`, `sel.mjs`): the browser is busy about 70% of the way, settling styles (1.2 s of 5.3), painting and layering. Unpacking pictures is not it (0.1 s, on another thread). Taking out one motion at a time (`fps.mjs`) moved it little, from 34 to 37 as it is, to 31 to 40: the icons settling, the wall's drift, the phone's rise, the mist, or a fade in place of the arrival. Only with no arrivals at all did it reach 48 to 49. So it is the parts arriving one after another, each a little. Fewer of them arriving is the only thing that would help, and that changes how it moves.

**Two faces of the wall changed on December 27.** St. Matthew's icon is Hilandar's, on Mount Athos, and nobody names the home of St. Cyril of Alexandria's: neither may stand on a page that sells Purify (Edgar's word of 2026-11-11, `lib/marketing/heritagePictures.ts`; Saint Additions found both, and they join that list after December 29). In their places stand St. Gregory of Nyssa, beside his brother St. Basil, and St. Meletius of Antioch. St. Philip, St. Mary Magdalene, St. Eustathius and St. Gregory Palamas moved, so that the Apostles stay together and no two of one painter's bishops stand side by side. The six stills show none of these. The test now asks by a picture's file and not by the saint's name, so another picture of the same saint does not trip it.

Mended on the way: long words at 320 wide, the app's words on low laptops, the closing links over the bright door on narrow computers, the door over the words on an upright large tablet, and English full stops in Arabic. In Arabic and Urdu the door's picture is turned, so its opening stands away from the words.

`checks/` holds the scripts written or changed for this page. The others are in the note's folder. They run against a served build: `ROOT=<a built copy> node <script> <port>`.

## Not checked, and known

- **No real iPhone, no Safari, no real phone of any kind.** Everything ran in Chromium.
- **No native reader has read the names.** `names.md` has each one's source, and which want a reader most.
- After the checker's faults were mended, these were run again on the page (round 1 under it): contrast at 390 and 1440 in English, room for the words in 21 languages, the motion, "Next", the keyboard, that nothing moves by itself, the server's words in four languages, smoothness on a computer four times slower, older browsers (`older.mjs`), and the page as claude.ai shows it. The last mend of all, English marks and Chrysostom's name in one run, came after most of them; the browser's tests, the server's words, smoothness and the Arabic page by eye are after it.
- **The apps' exports were not built again:** nothing the apps show has changed since.
- Smoothness on a computer and the motion there were run again on the final build. The phone's motion and smoothness, and the speed, were measured before the last small mends, none of which touches them.
- **Both stores under "Open Purify" on a computer: tried, and not drawn.** The Overseer asked for one quiet line there, since the stores stand 5.7 windows down. In the phone's own store lines ("Download on the App Store", "Get it on Google Play") it crowds neither the arrow nor the day, but it stands on the brightest of the mist: 2.2 to 1 at its least where 4.5 is needed, and in pure white still 3.2, at 1440 and 1024 wide. Beside the button it is much the same. A shade behind it is what the opening does without. The nearest ground dark enough is under the picture, by the day.
- **For the next time the patch is opened, with the priest's word,** three small things from the checker's second look (`check.md`), left so that what he said yes to stays as it is: on a computer the browser's own search finds a word of a piece that is not showing, and shows nothing there (`find.mjs`); after End, the first 60 px of the way up show another piece's last line (`past.mjs`); and no test notices when Chrysostom's own words lose their mark as English (`PathRead.tsx`, the quotation). **A fourth, before April 23:** on St. George's day the page would show his own icon, whose painter nobody knows. Edgar's yes of December 27 keeps that one to the saint's page and the app, so `frontFace` (`lib/marketing/frontDays.ts`) asks `sentInPlaceOf` (`lib/saints/sentPictures.ts`, live with Theology and Job's round) and shows his board of 1497, on April 23 and on May 6, with a test.
- When a script comes late, the words of the piece one is reading move once, by up to 73 px (1280 x 720 in Spanish, the checker's measure), to the place they share.
- Round 2 still grows. What is said of it here holds for the tree named above.
- After the two faces were changed (below), these were run again: contrast at 390 and 1440 in English and 390 in Arabic, the server's words in three languages, the page as claude.ai shows it, and the pictures. The other checks are from the build before; nothing in them touches a face.
- The private page for Edgar was looked at as claude.ai shows it, whole, at a phone's and a computer's width: every part arrives, no picture is missing, "Next" turns, no errors. That is a copy of the viewer, not his own phone.
- On a computer the wall's edge cuts some icons and their keyboard ring, and one face is half under the top bar when the keyboard reaches it, as in the version he took. On low, wide windows the wall can end with a strip of night beside it.
- With a phone's letters doubled, the top bar's menu button runs past the edge. The live site does the same.
- Sing's button opens the chant's own page, and plays nothing here, until its singers have said yes (`PATH_CHANT.plays`).
