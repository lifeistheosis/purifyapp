# The checker's word: the profile's mends after round 1, and the kept tiles

Written December 27, 2026, by the checker of round 1, who built none of it and mended nothing.

| | The word | For what |
|---|---|---|
| `after-check.patch` | **Yes**, since its one line is mended | As pushed in `a89622d2a2`. I walked `ef3b99d10` laid into round 2 (tree `b3271e02b7`); the two differ in that line, in its test, and in nothing else |
| `../kept-tiles/kept-tiles.round.patch` | **Yes** | As pushed in `9a77d94f92`, on round 2's tree `ed499804be`, together with the line above |

## How I looked

Round 2 built whole and served beside the site before it, on a database of my own, with made-up readers alone. Names of one word of 24 to 60 letters (capital W, Arabic, with a hyphen) and names with spaces; a plain reader, a member, a priest with his seal, a gilded name. Six widths from 320 to 1440.

## Point by point

| Looked at | What I did | What I saw |
|---|---|---|
| **The kept tiles' names** | Every tile on You and Profile at 390, 1024 and 1440, measured on both sites | In the first patch each line was 24.8 px high where it is 18.4, so the letters stood 3 px too high: the class for the size threw out the one for the line. Now 18.4 again, and 16.1 for Georgian's smaller word, in English, Georgian and Arabic. You is the same as before to the pixel at 390, 1024 and 1440 |
| A long name of one word | 150 looks: the reader's own card, an open card, the editor, You on a computer, Community's side column, the window of Plus | Whole everywhere |
| Save in the editor, on a phone | 36 looks with the longest names | On the screen each time, and it takes the tap. Before, five names of six pushed it off at 390 |
| Names with spaces | 108 looks beside the site before | 84 are the same to the pixel. The rest hold a word longer than the line. At 320 a word of 17 or 18 letters, which stood 3 px out of its line, now breaks before its last letter |
| A first visit on a phone | An answer after 0.4, 2 and 5.5 s, never, refused, broken, offline | The days and the row stand at once. With an answer within 2 s the card comes and the rest moves by 1 to 101 px (layout shift 0.01 to 0.04). With none, a plain top after 4.4 s with every way on. Asked three times in all, never more |
| Another reader signs in meanwhile | Two readers on one device | The first one's card is neither shown nor kept |
| The tiles in 21 languages | 1024 to 1920 | Georgian, Greek and Hungarian are whole now. See 4 below |
| The gilded name's last shade | The seven palettes, and by eye | A hair lighter, the feet of its letters whole, 4.66 to 1 or better on Dark |
| Words on their ground | `checkMock` on You and Profile: Dark, Light, Black, Monastery | 0 failures |
| The rest | `/account/profile`, its editor, `/account/security`, an open profile and `/you` at 390 and 1440 | The same to the pixel and the word, but for what the patch says |

## The kept tiles on You, and the profile's shelf beside them

Tree `ed499804be`, built and served.

| Looked at | What I saw |
|---|---|
| You at 360 and 390, in English, Greek and Arabic | Every name whole, on one line or two, clear of the count, of the cross and of the small words. "Your journal" takes two lines. Greek stands at 11.1 px at 360 and 12.5 px at 390, all its tiles alike |
| The profile's shelf at 1280, 1360 and 1440, in Georgian, Filipino and English | Every name whole, on its line of 18.4 px, or 16.1 for Georgian's word for Saints |

## These can follow

None is a reason to hold it.

1. What a reader is typing on the plain top is lost if a late answer lands in that moment (`components/profile/ReaderCard.tsx:41`).
2. A very late answer that was asked for before a save puts the old name back, until Profile is opened again (`lib/profile/myCard.ts`, `ask`).
3. An answer after 5.5 s is still drawn, and pushes the page down by 229 px. With no answer at all, the row under the card goes up 360 px and then down 130; that half is older.
4. The rule for a long word counts letters, not width (`components/you/KeptShelf.tsx`, `LONG_WORD`). So Filipino "Mga pagbasa" is still cut by 4 px from 1280 up, and "Versículos" in Spanish and Portuguese is set smaller though it would fit.
5. Older: on the plain top the name is in Lora on a tablet and a computer, and in DM Sans on a phone. A gilded name on the slate palette stands at 2.95 to 3.32 to 1 at its ends.

## Not checked

A real phone; Safari and Firefox (Chromium alone); an installed app; the real accounts service; the live database; the card that shows as the pointer rests on a name, by itself.
