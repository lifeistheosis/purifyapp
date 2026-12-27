# The checker's word: a phone's larger letters

Written December 27, 2026, by a checker who built none of it and mended nothing.

An Android phone whose letters are set larger makes every size once more as large, also one a script or a width has just worked out, and leaves the boxes. So words that are fitted to their room stop fitting. An iPhone does not do it by itself, but since 2.1 the app does it there (`lib/ui/phoneTextSize.ts`), from its own size up to half again.

| | The word | For what |
|---|---|---|
| `../kept-tiles/larger-letters.patch` | **Yes** | As pushed in `1b0db84a2d` |
| `../kept-tiles/larger-letters.round.patch` | **Yes** | The same lines for the website, compared, not walked |
| `bars.patch`, second version | **Yes** | As pushed in `bca3e6a5a` |
| `bars.round.patch` | **Yes** | The same lines for the website, compared, not walked |
| `../kept-tiles/larger-letters-2.patch` | **Yes** | As pushed in `c391b61db`, without `components/discover/DoorTiles.tsx`, which comes again in `rows.patch` |
| `../kept-tiles/larger-letters-2.round.patch` | **Yes** | The same lines for the website, compared, not walked |
| `rows.patch` | **Yes** | As pushed in `1327bd8f8` |
| `rows.round.patch` | **Yes** | The same lines for the three rows, compared, not walked |
| `rows-2.patch` | **Yes** | As pushed in `76ed2960b`, one file for the branch and the website |
| `iphone.patch`, second version | **Yes** | As pushed in `1753a8de0` |
| `rows-3.patch` | **Yes** | As pushed in `7ea06a872`, one file for the branch and the website |

## How I looked

The branch with the patch laid on it, its Android export built, opened in Chromium the way the app's shell opens it, as a made-up reader who has kept things. `../made-up-house/walk/app.mjs` draws the larger letters: every size in the stylesheet and every size a script sets, once more as large. Two sizes of a phone's setting, 1.15 and 1.3.

## You's kept tiles

| Looked at | What I saw |
|---|---|
| All 21 languages at 360 and 390, letters at 1.15 and 1.3 | 84 looks, all whole: no word broken or cut, nothing on the count, the cross or the small words. Before it, at 1.3, a word broke in most languages, English's "Readings" too |
| The same at the normal size | 42 pictures, the same to the pixel as before the patch, but for about twenty faint pixels in the tab bar's icon, which differ between two runs of one export as well |
| The tiles | They grow with the letters, all alike |

## The tab bar and the top bar's title

| Looked at | What I saw |
|---|---|
| The tab bar in all 21 languages at 360 and 390, letters at 1, 1.15 and 1.3, walked through the five tabs | 630 looks: no word cut, the nearest two words 4.6 px apart |
| The same places at the normal size, 238 pictures against the ones from before | 225 the same to the pixel. 11 differ by the faint pixels that two runs of one export differ by. 2 differ on purpose: Prayers' title in Arabic at 390, whole now, and in Georgian at 390, a quarter pixel smaller |
| Greek at 390, opened on You and then walked to Discover | Whole; before it, cut |
| The titles still cut at larger letters | Prayers' alone, each at its smallest size: a choice of design, drawn for Edgar |

## Covers, a council's faces, the saints' web card

| Looked at | What I saw |
|---|---|
| Every cover in Reading, English and Arabic, 360 and 390, at 1.15, 1.3 and an iPhone's 1.5 | None past its poster's edge. Before, at 1.3, 84 of 1,328 were |
| The faces of the First Council, the same sizes | No two names meet. Before, at 1.3, 16 of 24 did |
| The web card with a name of three lines, at 1.3 and 1.5 | Whole |
| The same places at the normal size, 20 pictures | 16 the same to the pixel. In 4, the web card, the middle line of a name of three lines stands 1 px lower, by rounding |

One look, no fault: in the faces' row the short names grow and the long ones cannot, so at 1.3 "Hosius" stands 45 percent larger than "Athanasius". At the normal size it is 12.

## Where else letters are sized from their room

| The place | Its lines | With larger letters |
|---|---|---|
| The tab bar | `components/nav/MobileTabBar.tsx:362`, `lib/ui/tabLabelFit.ts` | At 1.15 Greek's words are cut at 360. At 1.3 German's too, and English's touch |
| The top bar's title | `components/mobile/MobileHeader.tsx:98`, `lib/ui/titleFit.ts` | "Prayers" is cut at 1.15 |
| A cover's title and author | `components/covers/WorkCover.tsx:129` | At 1.3 some lines pass the poster's edge by 2 to 3 px |
| The faces' names on a council | `lib/councils/faceLabel.ts:14` | At 1.3 they run into each other |
| Discover's tiles | `components/discover/DoorTiles.tsx:98` | At 1.3 a long word breaks inside its tile |
| The saints' web card | `components/saints/web/WebCard.tsx:53` | At 1.3 a long name is cut at the card's top |

Whole at 1.3, or with room by reading: a study's cover and its cards, the councils' map, one or two letters in a circle.

## The iPhone's larger text, once through

New on the iPhone in 2.1. The same made-up reader, the same export, opened as an iPhone's shell opens it, its text at 1.12, 1.24, 1.35 and 1.5: the five tabs in all 21 languages at 390, and a chapter, a prayer, a saint, Settings and the two players in twelve.

**Whole:** Today, a chapter, a saint, Settings, both players.

**Broken, worst first.** Android has had these four at its own larger letters. What I tried, I tried in my browser alone.

| | The place | What breaks, and from which size | What I tried |
|---|---|---|---|
| 1 | You, "Where you left off", the smaller rows: `components/you/PickUpCard.tsx`, `rest.map` | The grey note keeps all its width, so the name beside it breaks inside a word. 1.24 in fil, ka, uk; 1.35 in bg, el, fr, id, ru, tr, and in English at 375; 1.5 in English at 390 | The name's box without `min-w-0`; its name `break-words` for `[overflow-wrap:anywhere]`; the small line under it with `w-0 min-w-full`; the note `text-end` for `shrink-0`. Whole |
| 2 | Bible, the Continue row: `components/mobile/IndexRows.tsx`, `IndexRow` | Name and note lie over each other. ka from 1.24, tr from 1.35, el at 1.5 on 375 | The left with `shrink-[999]` for `min-w-0`, the note `text-end` for `shrink-0`. Whole |
| 3 | A prayer, "Pray with chant?": `components/player/PrayWithChant.tsx` | Its words run into "Not now". fil from 1.35, el, hu, ka, ru at 1.5; in English one word a line | The card with `flex-wrap`, its words without `min-w-0`, the two buttons in one span, `ms-auto flex items-center gap-2.5`: they go down together. Whole |
| 4 | The Plus sheet, the year or the month: `components/billing/KeptPaywall.tsx`, `PlanSwitch` | The year keeps its whole name and its saving, so the month is cut; in Greek at 1.5 one letter is left. pl at 360 from 1.12; bg, fil, ka, pl from 1.24; el, fr, it, sr from 1.35; de, id, pt, ro, ru, uk at 1.5 | Without Plus for life: the row with `flex-wrap` and `rounded-[26px]` for `rounded-pill`, both choices with `min-w-fit`. The month goes under the year. Whole |

At the normal size, 360, all 21 languages: with 1 and 2 no row of the two pages moves, 84 rows in each language, but the Continue row in Georgian, which was broken there too. With 3 the two buttons go down in seven languages at 360, bg, el, fil, fr, hu, ka and ru, where the title stood on two to five lines; it is one line now. I had first named ka and ru alone: el and fil I had looked at at 375. With 4 no part of the switch moves, at 360 and 375 in all 21 languages.

The fourth was found later, when I looked once at a new reader's first steps and at the Plus sheet, its prices made up and stood in for the store. Price, trial, button and terms are whole there at every size.

**Only tight, for later:** Prayers' tiles divide a long name from 1.35; in German on Discover one word under a tile is cut at the screen's edge from 1.35, and the page does not slide; the names of the text sizes in Settings meet in Russian at 1.5; a saint's first tab divides its word in Georgian at 1.5; on the small iPhone, 375 by 667, at 1.5, the first step's "Begin" is below the screen until one scrolls, and the Plus sheet's foot leaves a narrow strip above it; on that sheet's card of sounds German breaks a word from 1.12.

## The rows, as built: `rows.patch` and `rows-2.patch`

| Looked at | What I saw |
|---|---|
| Before and after at the normal size, 21 languages, 360 and 390, 168 pairs of pictures and the place of every word | Discover the same to the pixel in 42 of 42, You in 42 of 42, Bible in 41, its one being Georgian's Continue row at 360; the question in 35, its seven being those above |
| Android at 360, letters at 1.15 and 1.3, all 21 languages: You, Bible, Discover, the question | The rows, Discover's names and the question whole |
| An iPhone at 375, letters at 1.5, nine languages with long words | The same |
| `rows-2.patch` | The two classes I had tried in the sheet opened with a store's made-up answer: nothing moves at the normal size, no name is cut from 1.12 to 1.5 |
| Types, lint, the 64 test files that name a changed file | 0, clean, 858 tests pass |

## The iPhone's way, as built: `iphone.patch`, second version

What it does, read whole: the word that is measured stands at its own size, so the scale no longer grows on every return; the page is then asked what it really draws, and only that is said, once, when it has changed; the title, the tab bar and the long name measure again, and the kept shelf takes the page's own number.

| Looked at | What I saw |
|---|---|
| Its tests | Nine fail on the code before it, all pass with it, and so do the 785 near it; types 0, lint clean |
| An iPhone's way, all 21 languages at 375 and 390, letters at 1.12, 1.35 and 1.5, each size chosen while the app waits behind: You, the Plus sheet, Bible, Discover, Prayers, the question, a council. This long walk was on the first version | 882 looks. The tab bar, the title, the kept tiles, the long name, the rows, the covers, a council's faces and the sheet whole. What was left is below |
| The second version again, the seven places in all 21 languages at 375, at 1.12 and 1.5 | The same findings, nothing new |
| Set back to the normal size | Every page stands as it stood. In some, in Greek, Georgian, Hungarian and Romanian, the tab bar's icons and words end up to a quarter of a pixel from where they were, whole |
| An iPad's way: a page that takes no percent, the largest text chosen. Nine pages at 820 in en, el, ka, ar, de and ru, at 1180 in en and el | No `--letters` is said, and every size and place is as at the normal text. In 17 of 270 looks Today's verse to remember stood open where it had stood closed, as it does at the normal text too; Today alone, given time, 27 of 27 the same |
| The long name on Profile, signed in, three made-up readers at 375, the text chosen larger while the app waits, and back; and opened large, then set back | Whole each time: 30 px at the normal text, 31 to 45 at 1.5, 30 again |

**Two more rows came out of that walk,** and are mended by `rows-3.patch`, line for line as I tried them:

| | The place | What breaks, and from which size |
|---|---|---|
| 5 | A council's page, its two facts side by side: `app/(app)/councils/[slug]/page.tsx`, the `dt` | One long word runs over the fact beside it: in Russian at the normal size already, 29 px at 360, 22 at 375, 14 at 390; bg from 1.3, ka and pl at 1.5 |
| 6 | Prayers, a prayer's row: `components/prayers/PrayerBookContents.tsx`, `PrayerLine` | One long word lies over the minutes: de from 1.3, ka from 1.35 |

**Only tight, for later,** all at 1.5 on 375 if not said: the Share button under the kept verse on You loses about a letter at the card's edge in el, ka, pt, ru and uk, in uk on Android too, at 360 and 1.3; a small line in one of Prayers' tiles loses half a letter in ka; a small line in a kept tile breaks a word in pl. The German word at the screen's edge on Discover, named above, is so on Android too, at 360 and 1.3.

## The one last look

An Android export with everything on it. Outside the documents it is, file for file, the branch at `458157b081`. The seven places are You, the Plus sheet, Bible, Discover, Prayers, the question and a council.

| Looked at | What I saw |
|---|---|
| The normal size on Android, 360 and 390, all 21 languages, against an export from before any of these patches | 238 pictures. 221 the same to the pixel; 11 differ by the faint pixels that two runs of one export differ by; 6 differ on purpose: Prayers' title in ar and ka at 390, and on a saint's web card one line, a pixel lower |
| A council and Prayers at the normal size, before and after `rows-3.patch`, 84 pictures | 82 the same to the pixel, one pair of them taken a second time, since the first had caught the top bar as it changed. The two others are Russian's word, whole now at 360 and 390 |
| Android, letters at 1.15 and 1.3, 360, all 21 languages, the seven places | 294 looks: the two rows that `rows-3.patch` has mended since, and the tight ones |
| Those two rows with it, all 21 languages, at 1.12, 1.35 and 1.5 on an iPhone's way at 375 and at 1.15 and 1.3 on Android's | 210 looks: no word over another. Russian's divides at a hyphen, "Председательство-вавший" |
| The tab bar at the largest text, 1.5, all 21 languages, 375 and 430, the five tabs | 210 looks: no word cut, the nearest two 4.5 px apart |
| Types, lint, the 189 test files near the last patch | 0, clean, 2,943 tests pass |

## Not checked

- A real phone: neither an Android phone, nor an iPhone, nor an iPad.
- The website in an Android browser with larger text.
