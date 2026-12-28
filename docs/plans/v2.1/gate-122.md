# The last look before builds 122 and 43

**May builds 122 (Android) and 43 (the iPhone) be cut? No word yet.** Parts 1 and 2 are walked on `6137f6109`; the word will be about the one commit the Overseer names. (December 28, 07:22 UTC, being written.)

Checker: a fresh chat that built none of it and mends nothing. His phone's measure: 434 by 964 at 2.8125, a status bar of 46, a gesture bar of 24, by touch. The thumb here rolls back 0, 4 and 8 px before it lifts, keeps its own time (it does not wait for a slow page), and when it is held it trembles by a third of a pixel, as a hand does.

## Found, and sent

| | Where, and how to see it | What should happen | Holds the builds? | Mended, and seen |
|---|---|---|---|---|
| 1 | The patron saint's sheet: Account, Edit profile, the saint's row (`components/profile/PatronChooser.tsx`, a long list). Pulled slowly by its handle it goes in jerks. One move restyles 2,540 elements: 30 ms here, 97 on a processor four times slower, so ten moves a second reach the screen (build 121: 7,486 and 332 ms). On that slower processor a flick of 60 px comes back. The cause, proved on a copy of the export: `app/globals.css:3785`, `html[style*="overflow: hidden"] :is(.mist-hero-mist, .front-turns) > span`, a rule of the website's front page that ends in a bare `span`, so a style written on any element restyles every span under it. The same rule is what is left in the other sheets (the chapters' 245 elements a move, the commentary's 191, Plus's 184, the settings' 147) | It keeps to the thumb as the bell's does. With that one selector out and nothing else: 8 elements, 7 ms on the slower processor, and the flick leaves | being judged with the mend | sent 05:55 UTC, with the builder |
| 2 | Every slider that stands in a sheet: History's centuries (tap an era's name), the zoom of one's photo, the text size of a picture to share, the ambience's volume. Drawn sideways by a thumb that sinks 8 px on the way, as thumbs do, the sheet takes the finger after 6 px (`lib/ui/useDraggableSheet.ts`): the slider stops and the sheet moves. Drawn to the 14th century it said the 8th, closed the sheet and took the reader there (16 px of drift: the 5th). Zoom drawn to 3.25 stopped at 2.56, text size drawn to 3 stopped at 2; the volume follows, and its sheet wobbles up to 9 px. So in 2.0 too | A finger that lands on a slider is the slider's. One line, tried on a copy of the export, mends all four at 0, 8, 16 and -12 px | being judged with the mend | sent 06:46 UTC, with the builder |
| 3 | A saint's web: the card, once tall, does not come down by the little bar at its top, only by the row with his name (`components/saints/web/WebCard.tsx`). So in 2.0 too | The little bar pulls it, as the name does | being judged with the mend | sent 06:46 UTC, with the builder |
| 4 | A verse of a book told as a story (John, Genesis: paragraphs by default since 2.1) held, or tapped twice, between two of its lines: nothing. Each verse's `<p>` is `display: inline` there (`app/globals.css`, about line 14032), so it is only as tall as its letters, and 7 of every 31 px of a line belong to nobody. Of 11 places down a line, 3 px apart, 9 answer. So on 121; in 2.0 only for a reader who had chosen paragraphs | Every place on a verse answers. `padding-block: .21em` beside that `display: inline`, tried on a copy of the export: 11 of 11 answer to a hold and to two taps, and no pixel moves, on Dark and on Light, with highlights and a note | being judged with the mend | sent 07:17 UTC, with the builder |
| 5 | The two bars that step away as one reads: a slow drag by a thumb that rolls back 4 px sends the page back 5 to 10 px, a roll of 8 px 12 to 27 px, and `BACK_AFTER_PX` (`lib/ui/scrollAway.ts`) is 10, so both bars rise again though the reader reads on (a roll of 8: every time; of 4: 2 of 5 drags on John 1, 5 of 5 on the morning prayers). In 2.0 the Bible alone, since 2.1 every long page, and the bar is taller now | They come back when a reader draws down on purpose. About 32 would hold every roll measured; a finger drawn down 40 px still brings them | small, the builder's to judge | sent 07:17 UTC, with the builder |

## 1. Every place that follows a finger

Walked on `6137f6109`, whole. What the finds change is walked again on the named commit.

| What | How | Seen | Good? |
|---|---|---|---|
| 40 kinds of sheet, by touch, the website's own three among them (its word about the app, the shop's as one leaves, the admin's menu) | `checks/pull.mjs`, `checks/webpull.mjs`, `checks/webexit.mjs`: followed frame by frame (90 px down and up), caught on its way, drawn past its top, a small slow pull, its list scrolled, pulled from inside, a flick of 60 px with a roll of 0, 4 and 8, one move four times slower | each keeps within 0.3 px of the finger, is caught at the very place it is drawn, stands on its own ground when it is lifted, and leaves with every roll | yes, but the patron's (1) and what stands on a slider (2) |
| The same on the looks: the bell on all 22, the commentary, the reading settings, the page to write, Plus and a verse's note on Light, 2026 Christmas and the others with a scene of their own | `checks/lookstrip.mjs`, queue9.sh | drawn past its top, the strip under each is the sheet's own color to the point; each follows within 0.1 px | yes |
| The ends of pages: a Father's work, a council, a chapter; Arabic, less motion, four times slower; the last part of each; the shortest psalm | `checks/ends.mjs`, seventeen ways each, and the builder's own thirteen ways again | the next section opens by a pull with every roll, by a tap on its name, never by a swipe that only runs out at the end; after the last part nothing moves | yes |
| A verse, a paragraph, a prayer held; words chosen in a work and drawn wider by their two ends | `checks/holds.mjs`, `checks/words.mjs`, `checks/between.mjs`, `checks/downbible.mjs` | a trembling thumb, a roll of 4, a drift of 5 all hold; a short hold and a scroll choose nothing; so in a Bible kept on the phone | yes, but between a verse's lines (4) |
| Discover's sections and one's own prayers, moved | `checks/order.mjs` | under the finger within 0.1 px, the order kept with every roll, 1 ms a move four times slower | yes; one's own list does not scroll at the screen's edge (can wait) |
| A saint's web | `checks/web.mjs`, `checks/webcard.mjs` | saints and the web keep to the finger; a tap that moves 4 px opens the right card | yes, but the card's little bar (3) |
| The councils' map and its wheel | `checks/atlas.mjs` | the map goes as far as the finger, two fingers let go one after the other do not throw it, the wheel is stopped by a finger | yes |
| The prayer rope | `checks/beads.mjs` | one knot a tap at 0, 4 and 8 px, ten quick ones are ten, a finger drawn over it counts nothing | yes |
| The calendar's month; rows that are swept away (Saved, the journal, the bell) | `checks/month.mjs`, `checks/swipe.mjs` | slow pulls go where they should; a quick push of 60 to 90 px springs back where the thumb rolls (the code of 2.0, unchanged) | yes, one thing under "Can wait" |
| Rows that go sideways: chants, saints, theology, an event's and a piece's pictures, a study's passages, the reading modes, more like this, the doors of a search | `checks/rails.mjs`, `checks/snap.mjs`, `checks/searchrows.mjs` | each keeps to the finger, rests on a card's edge, is stopped by a finger, and lets the page scroll under a finger drawn up on it | yes |
| The sliders outside a sheet (the letters' size, listening) | `checks/slide.mjs` | follow and stay where they are left | yes |
| The bars that step away and come back | `checks/away.mjs`, `checks/roll-bars.mjs` | they go and come as they should by a still finger; a rolling thumb brings them back | small (5) |
| Undo after a row is swept away; a saint's short card thrown down; the prayer's pill beside "Pray with chant?" | `checks/small.mjs` | Undo stands over the last row for its five seconds and answers; the card tucks away with every roll and comes back by a tap; the pill comes alone | yes |

## 2. Every changed line since `6e0d915f7`

| What | How | Seen | Good? |
|---|---|---|---|
| The code and the tests of `6137f6109` | read, 25 files outside the docs | no test was loosened | yes |
| What came after it, to `8b89a6ecc`: the bar at 80 and 65, its five icons, the sharper pictures, the mends of 1, 2 and 3 | read, 67 files outside the docs and the pictures | no test was loosened: section 25 of the walk measures the new icons as the built app draws them, the pictures got a test of their own that holds their widths, each mend has one | yes, papers only; walked on the named commit |
| 58 pictures have a new name, and the old files are gone. Does anything still ask for an old one? | every line of code and data searched; what a phone keeps (Saved, downloads, the player, the journal, the widget), what the live website answers an app, and the emails already sent, each read; `node scripts/apps-compat.mjs` | nothing asks for an old name. A page of the journal with an old cover opens with it. The home screen's saint shows without his picture until the app is opened once (so written in the widget). A saint's old address is sent on to the new file by the website (`app/(app)/saints/icons/[file]/route.ts`), so a letter already sent keeps its picture. The apps now in the stores lose nothing (streamed files missing 0, changed 0; addresses without a route 0) | yes |
| Each of the three notes has a test that fails on the old code | the 12 changed test files laid on build 121's code, then on the new | old code: 39 fail, 131 pass (note 78: 5, note 79: 4, note 80: 26, and what stands with them). New code: 170 of 170 | yes |

## Can wait

- A row swept away (Saved, the journal, the bell) and the calendar's month: a quick push of 60 to 90 px goes when the thumb lifts still, and springs back when it rolls 4 px. The code is 2.0's.
- One's own prayers: a prayer held at the screen's edge does not bring the list along, so a long list is moved in two goes. The code is 2.0's.
- In a Father's work a word held between two lines opens nothing (5 or 6 of every 31 px). The code is 2.0's.
- A row of pictures that settles on one at a time (an event's, a piece's, a study's passages): a push of 80 to 160 px by a rolling thumb settles back where it was, one of 240 goes on. It is the browser's own settling, the same in 2.0.
- One's own profile: pulled down 98 px past its top, the gold light over the name ends in a straight line.
- The question box over a profile is not held by a finger that rests on its words while it springs home. By the handle it is.
- The Plus sheet: the part that stands at its foot ("Join Plus") ends in a straight edge 24 points over the screen's own foot, and a darker strip lies under it, behind the phone's gesture bar. So in 121. Its ground should run to the foot.
- Words spelled two ways in the app's English: "Centre", "favourite this verse", "honours him", "in its own colours" beside "color", "favorite" and "center" everywhere else.

## Not checked

- Before and after (`BeforeAfter`): no page in this repository has such a pair of pictures, so there was nothing to touch. Read in the code, it moves its line for a finger that only scrolls past; so in 2.0.
- Everything here is Chromium with real touch events, not a phone. The iPhone's own engine is looked at in the gate's walks (part 4), not by this thumb.
