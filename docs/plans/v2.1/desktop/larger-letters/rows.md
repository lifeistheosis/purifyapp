# Rows that broke at a phone's larger letters

Built 2026-12-27 by the Updates section, on the checker's findings (`check.md`) and the Overseer's word. `rows.jpg`: before
and after, side by side.

| File | Goes on |
|---|---|
| `rows.patch` | the branch, for the apps |
| `rows.round.patch` | the end of `round-2.json`: the same three rows, without Discover, whose new tiles are other lines |
| `rows-2.patch` | both, after the ones above: the year or the month on the Plus sheet (`rows-2.jpg`) |

## Measured

In the Android export, before and after, 21 languages at 360, 390 and 430, letters imitated by
`../made-up-house/walk/app.mjs`. "Broken" is a word divided, two texts over each other, or one out of its row.

| The row | Looks at each size | At 1.3 | At 1.5 | Moved at normal letters |
|---|---|---|---|---|
| You, the smaller rows | 126 | 34 broken, now 0 | 69, now 1 | none |
| Bible: Continue, the day's readings, every book | 5,103 | 6, now 0 | 21, now 0 | Georgian's Continue row at 360 |
| "Pray with chant?" | 63 | 16, now 0 | 31, now 0 | seven languages at 360, below |

- **The one left:** Georgian at 360 at 1.5, where a word of the note comes within 2px of the row's edge.
- **The question moves in more languages than was asked:** Georgian and Russian, and also Bulgarian, Greek, Filipino,
  French and Hungarian, at 360 alone. A word there was already wider than its column, so the two buttons go down a line.
  In French the card is 125px high, where it was 222 with one word to a line.
- At 320, 820 and 1280 in English, German, Georgian and Arabic only broken or squeezed rows at 320 moved.
- Arabic was looked at, right to left, in all three rows.
- The Bible's row (`IndexRow`) is used in three places, all on the Bible page: Continue, the day's readings, the books. All
  are in the count above.

**Discover's names** (`rows.patch` alone): a name grows with the letters as far as its longest word fits the tile, and is
never smaller than today. At 1.3 "Walkthroughs" is whole, and so is every word that fits at normal letters but for three that
the browser divides at a hyphen (German's "Gemeinde", Russian's "Начните", and Portuguese's "Comece" at 360).

Types 0, lint 0, the tests near it pass on both trees (3,599 and 3,471), and round 2's website builds with these and
`larger-letters-2` in it. Not run: a real phone, a real iPhone.

## The year or the month, on the Plus sheet

Where Plus for life is not offered, both names keep their whole width, and the month stands under the year when the two no
longer fit side by side. No price, word or order changed, and nothing of what a tap does. With Plus for life the row is
as it was, class for class.

The sheet's own foot, rendered by its component in 21 languages with made-up prices, each plan chosen in turn, put into the
Android export at 320, 360, 375, 390, 430 and 1280: 252 looks at each size of letters.

| Letters | Cut before | Cut now | Moved, though whole before |
|---|---|---|---|
| normal | 8, all at 320 (bg, el, fil, pl) | 0 | none |
| 1.15 | 28 | 0 | Romanian at 320 |
| 1.3 | 62 | 0 | Hungarian at 320 |
| 1.5 | 112 | 2 (Bulgarian at 320) | none |

Types 0, no lint error, 2,097 and 2,399 tests near it pass. Not run: the sheet opened in the app with a store's answer (the export
holds no store key), a real phone. Round 2's website builds with this patch, `rows.round.patch` and `larger-letters-2` in it.

## A council's facts, and a prayer's minutes

`rows-3.patch`, one file for the branch and round 2, after the ones above. The changes are the checker's, tried in its own walk of
21 languages (`check.md`); no second walk was made here.

- A council's page, the two facts side by side: a long word divides in its own half. The words take the page's own language,
  which the apps set on `<html>` by script (`components/i18n/MessagesProvider.tsx`); nothing nearer sets another.
- Prayers, a prayer's row: the minutes go under the name where one long word needs the row.

One test each, both red on the lines of today. Two older tests held the row's old classes and now hold the new ones. Types 0, lint
0, the tests near them pass (3,446 on the branch, 2,319 in round 2). `front-page.patch` goes on over it in round 1's tree and in round 2's. On the
bare branch it does not, with or without this: six languages' words there wait for a change that comes with the rounds.
