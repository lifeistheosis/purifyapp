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
| `iphone.patch` | Waits for its second version | |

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

Only tight: the Share button under the kept verse on You loses its last letter at the card's edge in Ukrainian, on Android at 360 and 1.3, on the iPhone at 375 and 1.5.

## Not checked

- A real phone.
- The website in an Android browser with larger text.
