# The last look before builds 122 and 43

**May builds 122 (Android) and 43 (the iPhone) be cut? No word yet.** Parts 1 and 2 are walked on `6137f6109`; the word will be about the one commit the Overseer names. (December 28, 06:50 UTC, being written.)

Checker: a fresh chat that built none of it and mends nothing. His phone's measure: 434 by 964 at 2.8125, a status bar of 46, a gesture bar of 24, by touch. The thumb here rolls back 0, 4 and 8 px before it lifts, keeps its own time (it does not wait for a slow page), and when it is held it trembles by a third of a pixel, as a hand does.

## Found, and sent

| | Where, and how to see it | What should happen | Holds the builds? | Mended, and seen |
|---|---|---|---|---|
| 1 | The patron saint's sheet: Account, Edit profile, the saint's row (`components/profile/PatronChooser.tsx`, a long list). Pulled slowly by its handle it goes in jerks. One move restyles 2,540 elements: 30 ms here, 97 on a processor four times slower, so ten moves a second reach the screen (build 121: 7,486 and 332 ms). On that slower processor a flick of 60 px comes back. The cause, proved on a copy of the export: `app/globals.css:3785`, `html[style*="overflow: hidden"] :is(.mist-hero-mist, .front-turns) > span`, a rule of the website's front page that ends in a bare `span`, so a style written on any element restyles every span under it. The same rule is what is left in the other sheets (the chapters' 245 elements a move, the commentary's 191, Plus's 184, the settings' 147) | It keeps to the thumb as the bell's does. With that one selector out and nothing else: 8 elements, 7 ms on the slower processor, and the flick leaves | being judged with the mend | sent 05:55 UTC, with the builder |
| 2 | Every slider that stands in a sheet: History's centuries (tap an era's name), the zoom of one's photo, the text size of a picture to share, the ambience's volume. Drawn sideways by a thumb that sinks 8 px on the way, as thumbs do, the sheet takes the finger after 6 px (`lib/ui/useDraggableSheet.ts`): the slider stops and the sheet moves. Drawn to the 14th century it said the 8th, closed the sheet and took the reader there (16 px of drift: the 5th). Zoom drawn to 3.25 stopped at 2.56, text size drawn to 3 stopped at 2; the volume follows, and its sheet wobbles up to 9 px. So in 2.0 too | A finger that lands on a slider is the slider's. One line, tried on a copy of the export, mends all four at 0, 8, 16 and -12 px | being judged with the mend | sent 06:46 UTC, with the builder |
| 3 | A saint's web: the card, once tall, does not come down by the little bar at its top, only by the row with his name (`components/saints/web/WebCard.tsx`). So in 2.0 too | The little bar pulls it, as the name does | being judged with the mend | sent 06:46 UTC, with the builder |

## 1. Every place that follows a finger

Being walked. What is done so far:

| What | How | Seen | Good? |
|---|---|---|---|
| 33 kinds of sheet, by touch | `checks/pull.mjs`: followed frame by frame (90 px down and up), caught on its way, drawn past its top, a small slow pull, its list scrolled, pulled from inside, a flick of 60 px with a roll of 0, 4 and 8, one move four times slower | each keeps within 0.3 px of the finger, is caught at the very place it is drawn, stands on its own ground when it is lifted, and leaves with every roll | yes, but the patron's (1) and what stands on a slider (2) |
| The ends of pages: a Father's work, a council, a chapter; Arabic, less motion, four times slower; the last part of each; the shortest psalm | `checks/ends.mjs`, seventeen ways each, and the builder's own thirteen ways again | the next section opens by a pull with every roll, by a tap on its name, never by a swipe that only runs out at the end; after the last part nothing moves | yes |
| A verse, a paragraph, a prayer held; words chosen in a work and drawn wider by their two ends | `checks/holds.mjs`, `checks/words.mjs` | a trembling thumb, a roll of 4, a drift of 5 all hold; a short hold and a scroll choose nothing | yes |
| Discover's sections and one's own prayers, moved | `checks/order.mjs` | under the finger within 0.1 px, the order kept with every roll, 1 ms a move four times slower | yes; one's own list does not scroll at the screen's edge (can wait) |
| A saint's web | `checks/web.mjs`, `checks/webcard.mjs` | saints and the web keep to the finger; a tap that moves 4 px opens the right card | yes, but the card's little bar (3) |
| The councils' map and its wheel | `checks/atlas.mjs` | the map goes as far as the finger, two fingers let go one after the other do not throw it, the wheel is stopped by a finger | yes |
| The prayer rope | `checks/beads.mjs` | one knot a tap at 0, 4 and 8 px, ten quick ones are ten, a finger drawn over it counts nothing | yes |
| The calendar's month; rows that are swept away (Saved, the journal, the bell) | `checks/month.mjs`, `checks/swipe.mjs` | slow pulls go where they should; a quick push of 60 to 90 px springs back where the thumb rolls (the code of 2.0, unchanged) | yes, one thing under "Can wait" |

## 2. Every changed line since `6e0d915f7`

| What | How | Seen | Good? |
|---|---|---|---|
| The code and the tests of `6137f6109` | read, 25 files outside the docs | no test was loosened | yes |
| Each of the three notes has a test that fails on the old code | the 12 changed test files laid on build 121's code, then on the new | old code: 39 fail, 131 pass (note 78: 5, note 79: 4, note 80: 26, and what stands with them). New code: 170 of 170 | yes |

## Can wait

- A row swept away (Saved, the journal, the bell) and the calendar's month: a quick push of 60 to 90 px goes when the thumb lifts still, and springs back when it rolls 4 px. The code is 2.0's.
- One's own prayers: a prayer held at the screen's edge does not bring the list along, so a long list is moved in two goes. The code is 2.0's.
- A held word between two lines of a paragraph opens nothing (5 or 6 of every 31 px).
