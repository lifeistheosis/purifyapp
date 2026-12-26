# Discover in its own pictures

His word, 2026-12-24, with a picture of Discover as Testers mode showed it in build 116: "can you make this design the
standard? just remove the text for orthodox christians since they already know it". A minute later, with a picture of
Theology: "also it's all grey? what's up with that".

What he had in his hand was Silver Night, the art he picked on 2026-11-27 (`docs/brand/art/`), which no reader had been
shown: Testers mode lit it, and with it a rule that turned every other picture in the app black and white.

![On a phone: names alone for an Orthodox reader, the text for everyone else](discover-pictures/phone.jpg)
![On a computer](discover-pictures/computer.jpg)

## What it is now, and why

| Choice | Why |
|---|---|
| **Each door is its place's own picture, 4 by 3, its name on the picture's dark foot.** The shade was measured against his screenshot, tile by tile, and is the same. | It is the design he chose. A picture drawn for the place says what it is before the name is read. |
| **The text under a tile is left out for a reader who has said they are Orthodox**: Practicing ("Baptized Orthodox, whether a convert or from the cradle"), or Orthodox with nothing said after it (`saidOrthodox`, `lib/onboarding/readerType.ts`). | "since they already know it". |
| **It stays for everyone else**: a learner, a newcomer, one preparing to be received, and a visitor who has said nothing. | A stranger from a search is the one who needs it, and Google reads those words. |
| **It is gone before the first paint**, by the small script that already lays the reader's own order (`orderPrepaint`). | Otherwise every row would jump as the page started. |
| **All twelve doors are tiles**, Start here and Find a parish too, and all twelve can be moved in Arrange sections. | It is the design he chose, and each has its own picture. |
| **The red counts, Community's dot, the reader's own order and Arrange sections stay.** | They are his own words of 1.9 and 2.0, and the first version of this design had none of them. |
| **The same tile on a computer**, four across; three on a tablet. | One design everywhere; twelve doors stand whole on a tablet's screen. |
| **Names scale with the tile, and a name of two or three lines has its own soft shade.** | "Walkthroughs" broke in the middle on the smallest phones, and Georgian's "New here? Start here" could not be read over the lit doorway (2.6 to 1). Now 4.5 to 1 or better on every palette. |
| **The grey is gone, in Testers mode too.** The icons, the saints and the works are in their own colours, always. | It was his word of 2026-11-27 ("yea all") for the whole set; seen in the hand, it read as a fault. In git before `760c52826`. |
| **Testers mode shows what readers see.** The rest of the set (the tops of the places' pages, onboarding's cards, the Plus pages) no longer lights there. | It had shown him the app as no reader sees it, twice in a minute. |

The twelve pictures weigh 149 KB together, where the old ones were 1,980 KB, so Discover opens faster on the website.

Put right on the way, since the lines are read again on phones: in Arabic and Italian Councils said "the first four", and
in five languages Saints said "more than fifty".

## Held by

`lib/discover/__tests__/doorGrid.test.ts` (the tile, who reads the text, the counts), `gallery.test.ts` (the list, its
pictures and its words in every language), `doorOrder.test.ts` (the first paint), `lib/art/__tests__/art.test.ts` (no grey
again, nothing lit by Testers mode), and the walk's sections 20, 25 and 45 on the built app.

## Not at the tops of the pages: his no

The same picture at the top of each place's own page, which a tapped door's picture would have grown into, was drawn for
him and advised against, since it moves everything on the page down by a quarter of a phone's screen. "no to the top
pictures" (2026-12-24). Its code (`components/art/ArtHead.tsx`, built 2026-11-27) never showed to a reader and stays
dark; it comes out with 2.2, on Calendar, History and Walkthroughs together with the 16px its empty frame leaves there.

![Theology now, and with the picture on top](discover-pictures/page-tops.jpg)
