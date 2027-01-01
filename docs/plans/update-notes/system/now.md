# What is there today

Part 1 of N57 and N14. January 1, 2027, the app as the branch has it at `dbd43f47`, exported for Android and opened at his phone's size, 434 by 964 at 2.8125, as one made-up reader with Plus on December 30. All 22 looks on 13 screens: 286 screens, photographed (`now/`) and measured, 17,088 words read from the screen's own pixels. Nothing was changed.

## In short

1. **Two things make 1,239 of the 1,241 weak words.** In 13 looks the look's picture is drawn a second time over the last lines of every screen: 989 words outside the chapter. In every look a fade stands behind the reader's bar and takes three lines of Scripture: 250 words. Everything else the app writes is readable: 2 words.
2. **The light looks were never told of the dark pieces.** 32 kinds of piece stay black on every light page. The biggest is Today's whole first screen: his "weirdly contrasted".
3. **Nine kinds of piece wear another look's color.** Four keep Light's cream on pink, violet and green. Five keep Dark's grey on blue and brown.
4. **The app is drawn from too many pieces**: 55 kinds of card, 55 of row, 39 of button. Each has its own colors, so each new look has to find them all, and misses some.
5. **Our own checker cannot see it.** `checkMock` finds no fault on Today, Discover or the chapter in any look, Roses' washed-out saint included. It reads the colors that are written, not what lies over them. `checks/seen.mjs` reads the screen as the eye does, all 286 in two minutes.

`now/close-1.webp` shows the worst three: a black block, a cream card on pink, a hard line across the Lord's face.

## Words that are hard to read

Small words under 4.5 to 1, large ones under 3 to 1, counted by word.

| Look | Today | its cards | The chapter | Discover | its end | Prayers | further | You | further | Settings | Reading mode | Community | All |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Dark, True black, Monastery, Councils, Cappadocian | 0 | 0 | 13 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 13 |
| Light, Linen | 0 | 0 | 16 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 16 |
| Candlelight | 0 | 0 | 16 | 0 | 0 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | 18 |
| Night sky | 0 | 0 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 10 |
| Mosaic | 0 | 2 | 11 | 1 | 8 | 0 | 8 | 4 | 7 | 7 | 0 | 11 | 59 |
| 2026 Christmas | 3 | 5 | 8 | 0 | 9 | 0 | 2 | 0 | 6 | 13 | 9 | 12 | 67 |
| Forest | 0 | 9 | 4 | 0 | 16 | 1 | 11 | 4 | 7 | 9 | 0 | 7 | 68 |
| Incense, Damask | 2 | 11 | 4 | 1 | 16 | 1 | 13 | 4 | 7 | 10 | 0 | 7 | 76 |
| Holy Mountain | 5 | 10 | 13 | 1 | 13 | 0 | 8 | 0 | 7 | 8 | 0 | 16 | 81 |
| Lavender | 7 | 10 | 9 | 0 | 16 | 3 | 11 | 4 | 7 | 10 | 0 | 14 | 91 |
| Olive | 7 | 11 | 9 | 0 | 16 | 3 | 12 | 4 | 7 | 10 | 0 | 14 | 93 |
| Dawn | 2 | 11 | 12 | 1 | 16 | 3 | 13 | 4 | 7 | 10 | 0 | 15 | 94 |
| Jordan, Blush, Stone | 8 | 11 | 13 | 1 | 16 | 3 | 13 | 4 | 7 | 10 | 0 | 15 | 101 |
| Roses | 8 | 12 | 14 | 0 | 16 | 3 | 10 | 4 | 7 | 10 | 9 | 15 | 108 |

The open sheet has none in any look. From Mosaic down, every look has a picture at the foot; the four rows above have none.

## Each fault, and its line

| | Where | In which looks | What a reader sees | Why |
|---|---|---|---|---|
| 1 | The foot of every screen | 13: all but Dark, Light, True black, Candlelight, Monastery, Councils, Cappadocian, Night sky, Linen | The last lines dissolve. The day's saint at 1.0 to 1 in 2026 Christmas, 1.8 in Roses. Each page also ends in up to 256 px of empty room | `app/globals.css:15731`, `html[data-look] body::after`, over the words at z-index 35 |
| 2 | The chapter | All 22 | Three lines of Scripture fade behind the bar with Listen | `app/globals.css:1897`, `.pill-fade` |
| 3 | Today's first screen | All 9 light looks | A black block with hard edges between a pale bar and a pale page. The picture no longer reaches the top | `components/today/FirstScreen.tsx:106`, `dark-island`; `first-screen.css:407`, `--under: 0px` |
| 4 | Discover | All 9 light looks | Twelve black slabs. In the looks of fault 1 the fourth one's name is gone as well | `components/discover/DoorTiles.tsx:69`, `dark-island` |
| 5 | Prayers' picture | All 22; worst in the light ones | The verse is written across the Lord's face. In the light looks His icon is washed pale, and where a picture stands behind the page it ends in a hard line | `components/mobile/PrayersHero.tsx:66` and `:70`: the wash ends in the page's color, and a look's page is another |
| 6 | Prayers' tiles | All 9 light looks | Icons washed pale. "The Jesus Prayer": dark words on black beads, 1.0 in Roses | The same wash on `.lm-card` |
| 7 | You: Where you left off, A verse you kept | 8 light looks | Cream cards on pink, violet, green, white | `app/globals.css:4397`, `#f4ecda !important` |
| 8 | You: the badges | The light looks | A grey box behind the round badges (his find): each badge's black shadow, cut by the edge of their row | `components/profile/ReaderIdentity.tsx:161`, `overflow-hidden` |
| 9 | You: What you have kept, your journal | All 9 light looks | Black slabs beside cream and white cards: three grounds on one page | `app/globals.css:4421`, `.you-tile` |
| 10 | The small plates behind icons | 8 light looks, on 11 pages | Cream buttons on every other color | `app/globals.css:8908`, `.set-plate` |
| 11 | The graphite card: Today, Prayers, You, Plus | Monastery, Councils, Cappadocian (and Candlelight) | Grey cards on a blue or a brown page | `.lm-card`, `.lm-avatar`, written as fixed greys |
| 12 | Today's cards | All 9 light looks | One card is lighter than the page, the next one darker with a black shadow | `.theology-tray` beside `.lm-card` |
| 13 | The top bar | The looks with a picture behind the page | The bar is grey where the page is pink, violet or green | The bar wears the page's color; the page shows the picture |
| 14 | Glows | All 22 | White light round the chosen font, mode, switch, Listen | 118 written in 16 files, 99 of them in `app/globals.css` |
| 15 | The open sheet | All 22 | The whole page behind it is blurred; five rows are five pills | `lib/ui/useDraggableSheet.ts:332` |
| 16 | Reading mode's previews | All 22 | Words of about 6 px that fade away. Dark, Light, True black and Jordan show no sign; Forest's cones are cut by straight edges | `components/settings/ReadingModePages.tsx` |
| 17 | Settings | All 22 | An empty gap under the reading modes, kept for words that are not there | `.set-mode-row` |
| 18 | Titles | All 22 | Two voices: 328 titles in Lora, 90 in DM Sans, on one screen together | `app/globals.css:4495` |
| 19 | Linen | Linen | Its red stitched line runs across the pictures of Today, Prayers and You | The rule at the page's head |

## The pieces

Counted on 62 screens in Dark, a kind being anything drawn differently: ground, corner, edge, shadow, letters.

| Piece | Kinds | Seen | How they differ |
|---|---|---|---|
| Card | 55 | 261 | 11 corners from 8 to 28 px; flat, graded, lit from a corner, sunk; with and without an edge and a shadow |
| Row | 55 | 268 | Names at 11 to 28 px in two faces; 44 to 128 px high |
| Button with words | 39 | 73 | 30 round, 9 with corners; 36 to 56 px high, in eleven heights |
| Round button with an icon | 13 | 165 | Six sizes, four grounds |
| Switch, choice, tabs | 18 | 30 | Four kinds of chosen |
| Heading | 35 | 418 | 22 sizes, two faces |
| Field | 7 | 14 | Square, 14, 20 or round; four grounds |
| Sheet or window | 1 shared, 31 by hand | | `components/ui/Sheet.tsx` serves 71 files; 31 more write their own |

And in the code, outside Admin: words in **37** different shares of the ink, grounds in 39, edges in 35. 40 corners, 40 typed sizes of letters, 276 shadows, 487 lines of the stylesheet that name a look. A share of the ink is a different color on every ground in every look. That is why a fix in one place keeps breaking another, and it is the one thing the system has to end.

## What is right, and stays

- Today's first screen in Dark, as he approved it. Discover's wide pictures, in the dark looks. The bottom bar. The prayer's own screen in black.
- **A look's sign in the flow**, under a chapter's name in Roses, Lavender, Olive, Linen, Mosaic and Night sky (`now/chapter.webp`): whole, nothing under it or over it. It is the pattern for the rest.
- Night sky, whose picture is stars behind the page and nothing in front, has no weak word outside the chapter.

## Not checked

The iPhone's own drawing, larger letters, right to left and the wide screens, in each look: they are rules in the system, and measured when a page is built. An older phone: measured with the three screens.

## How it was measured

`checks/`: `shoot.mjs` and `wall.mjs` take the pictures, `seen.mjs` reads the words, `grounds.mjs` and `left.mjs` find the pieces in another look's color, `census.mjs` and `kinds.mjs` count the pieces, `glows.mjs` the glows, `mock.mjs` runs `checkMock`. Each needs an app export and the repository with its packages: `APP_TREE`, `APP_OUT` and `PICS` say where they are.
