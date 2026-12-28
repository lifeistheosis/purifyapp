# Three small finds (the checker of 122, December 28)

Mended by Updates' builder the same day. In no export yet: 1 tried on the site's own dev server, 2 and 3 on a copy of the
export of `aa5499322` with the mend laid in, and the stylesheet read as the site's own tool compiles it.

## 1. Back from the next part stood the reader at the top

- **Why:** a long text's landing asks whether the reader has touched the page since it opened, and leaves them if they have.
  A council's document, and a Father's work on the website, asked it anew at every step, so nobody had touched it yet, and
  Back went to the top. The apps' Fathers were right: they hand on the time the page opened. In 2.0 as well.
- **The mend** (`components/saints/useWorkPlace.ts`, `useLanding`): the time is taken once for a text.
- **Seen:** on the canons of Ancyra, Cyprian's On the Mortality and Basil's On the Holy Spirit, by the tap and by the pull:
  0 of 6 stood where they had been, now 6 of 6.
- **Left as it is, and so in 2.0:** Back to a middle part (from the fourth to the third) opens that part at its top. For
  after 2.1.

## 2. With motion reduced the bottom bar still glided

- **Why:** the bars' rule of round 12 stands after the reader's still one with the same weight, and wins.
- **The mend** (`app/globals.css`): its own still rule, after it. On John 1 and on the morning prayers the bar goes and comes
  back at once; it took 320 ms.
- `stillMeansStill.test.ts` weighed only what has a class, and the bar is named by an attribute. It weighs both now.

## 3. On the smallest iPhone the bar cut the readings' first line

- **Why:** the bar grew by 8 on an iPhone, and Today's picture gave back only what it took on Android.
- **The mend:** `--tab-bar-took` is 8 on an iPhone. At 375 by 667 with a saint's name on two lines the readings' first line
  is whole again, as in 121. On every iPhone the words of Today stand 8 px higher, as far from the bar as before.
- **Seen:** at 375 by 667 and 390 by 844, morning, evening and Theophany; the light is the same on both sides of the
  picture's cut. At 375 by 812, 402 by 874 and 440 by 956, measured, on one evening.

Held by `backToThePart.test.ts`, `stillMeansStill.test.ts`, `onTabBar.test.ts`, `firstScreenPictures.test.ts` and
`lookFootRoom.test.ts`. **Not tried:** a real phone, the iPhone's own engine.
