# Prayers on a phone, each thing once (2.0)

His pick of 2026-11-29 for the computer's Prayers, **"Each thing once"** (his rule of 2026-11-22: a thing that stands twice keeps its fuller place and leaves the other), carried to the phone. `docs/plans/v2.0/prayers-computer.md` said it would be, and put to him first. His word for this drawing, 2026-12-05: "yes draw the prayers fix after 103", answering what was put to him the same day: on the phone's Prayers the Hours and the Akathists each stand three times (the All prayers row, the Practices tiles, the prayer book).

**Waiting on his yes.** Picture: `drawing.jpg` (the app's own page at 390, the Sixth Hour; left as it is, with what leaves faded; right after the cut), made by `draw.mjs` from the export. `checkMock` passes on the "after" (contrast on every palette, the pixels under words on pictures read, 44px targets, stripes, sparkle, rays, em dashes, mirroring, cut words).

## What the phone's page shows today, and where

| Thing | Where it stands today |
| --- | --- |
| The verse, "Pray without ceasing." | The head, on the Pantocrator |
| Your rule | The head (the rule, or Make your rule), and the Your rule tile in Practices |
| Morning and Evening prayers | The All prayers row, and the book's chapter I |
| The Hours | The All prayers row, the Practices tile, and the book's chapter I |
| The Akathists | The All prayers row, the Practices tile, and the book's chapter IV |
| Learn to pray | The All prayers row, and the Practices tile |
| The Jesus Prayer | Pray now (when the hour suggests it; it opens the lesson), the prayer of the heart (its words and Learn how to pray it, the same lesson), and the book's chapter IV |
| Midday prayers, St Ephrem, Psalm 50, the Creed | Pray now, and the book |
| The chants | The prayer of the heart's chants door |

## After the cut

| Place | What | What leaves |
| --- | --- | --- |
| The head | The verse on the Pantocrator; Your rule; under it the names the reader carries | Your rule's tile (its line, "Your own prayers, and the names you carry", stands under the rule, as on the computer) |
| Pray now | The one list of what to pray this minute, first under the head | The Jesus Prayer, to the heart; the next prayer for the hour takes its place (at midday the Creed) |
| The prayer of the heart | The Jesus Prayer with Learn how to pray it, and the chants door | |
| Practices | The Hours, tall, lit with the Hour the clock is in; the Akathists and Learn to pray beside it | The All prayers row (its five stand in the book and here) |
| The prayer book | Its four chapters | The Hours, the Akathists and the Jesus Prayer, which stand above |

Pray now still names prayers the book holds: it is the one "right now" list, which his pick kept on the computer. The page is about a third of a screen shorter (2,800 to 2,540 at 390).

## Why, choice by choice

| Choice | Why | What it does for the reader |
| --- | --- | --- |
| The computer's cut, on the phone | His pick, and the plan said the phone would follow | One Prayers, whichever screen they open it on |
| The All prayers row leaves | Each of its five stands lower on the page in a fuller place: the tiles, the book | Fewer ways to the same page, so each one is found once |
| Your rule's tile leaves | The rule stands at the head already; its line moves under the rule | The rule is in one place, and its names line is still there |
| Pray now leaves the Jesus Prayer | Its row opened the same lesson as Learn how to pray it, right below it | Four different prayers in Pray now |
| The Hours stand two rows tall | Three tiles two across left a hole beside the third; the Hours are the one tile that changes with the clock, so they lead; a tall frame shows an icon painted taller than wide nearly whole (the Sixth Hour's Crucifixion with the Mother of God and St John) | No hole, the living tile first, the icon whole |
| No new words | Every line is the app's own | All 21 languages already |

## After his yes

- `components/mobile/PrayersMobile.tsx`: the All prayers section goes, Pray now takes `leaveOut={["jesus-prayer"]}` and the first section's place, the names line stands under `RuleToday`, Your rule's tile goes, the Hours' tile spans two rows (`row-span-2`, three across on a tablet: `md:grid-cols-3 md:row-span-1`), and the book takes `leaveOut` as the computer's does (one list both pages read).
- `components/prayers/PrayerPieces.tsx` is drawn by nothing then, and goes with its tests, as the computer's old pieces went.
- With both pages leaving them out, the book's Hours and Akathists rows are drawn by nothing (the book is drawn only by the two Prayers pages), so they leave the book's own list (`lib/prayers/book.ts`) with their plates, and `bookCarry.test.ts`, which held those plates, goes with them.
- Tests: `lib/prayers/__tests__/prayersHome.test.ts` (the phone says each thing once, as `prayersDesktop.test.ts` holds the computer).
- The walks after the export: taps, checkMock and motion on /prayers/, since three ways in (the pieces, the tile, the row) become one.
