# The kept tiles' names on You

Built 2026-12-27 by the Updates section, on the Overseer's word. A kept tile cut its own name on the most common phone:
"Your jour..." at 390 wide. `before-after.jpg` shows it in English and in Greek, which has the longest word.

| File | Goes on |
|---|---|
| `kept-tiles.patch` | the branch as it stands, for the apps |
| `kept-tiles.round.patch` | the end of `round-2.json`, for the website (the profile's patch changed the same lines) |
| `larger-letters.patch` | the branch with the first patch in it, for the apps |
| `larger-letters.round.patch` | the end of `round-2.json` with the second in it, for the website |
| `larger-letters-2.patch` | the branch, for the apps: four more places whose letters are sized from their room |
| `larger-letters-2.round.patch` | the end of `round-2.json`: the same without Discover, whose new tiles do not need it |

## What changed, in `components/you/KeptShelf.tsx`

- A name takes two lines where it needs them, and is never cut.
- In the 16 languages whose longest name is wider than a narrow phone's tile, all the tiles' names are set smaller
  together, only as much as the tile asks for: 16px where there is room, 11px at the least.
- The journal's tile has a cross for its picture. On a phone it is smaller and higher (24px, it was 37 at 390), or a
  name of two lines would stand on it.
- The tiles' size, the count, the small line and the page's length are as they were.

## Proved

- `tests/smoke/kept-tiles.spec.ts` measures all seven names a tile can wear, in 21 languages at 320, 360, 375, 390,
  393, 402 and 430: 21 of 21 fail on the old code, 21 of 21 pass on both trees.
- On both trees: types 0, lint 0 on the files touched, the website builds, and the unit tests near it pass (2,610 on
  the branch, 2,684 on the round).

## To know

- One name takes three lines: Greek's journal at 320 wide. Two of its words do not fit a line at 11px. It is whole and
  clear of the count and the cross, and the test names it as the one exception.
- The profile's wide shelf was measured and not changed. One name is cut there: Filipino's "Mga pagbasa" (Readings),
  by 4px from 1280 wide.
- Not run: the apps' export, a real phone, and a language's names in Android's own letters.

## Larger letters on an Android phone

An Android phone whose letters are set larger multiplies every size of letters once more, and leaves the boxes. So the
sizes worked out above were drawn too big. Measured on the old code: "Readings" and "Writings" broke inside the word at
360 with letters at 1.3, in English too; the longest names broke at every width; and a name of two lines ran into the
cross and the count. `larger-letters.jpg` shows it at 360, in English and in Greek.

- The shelf reads the phone's factor before it is painted, and a name's size is divided by it where its tile has no room
  for more. Where there is room the letters stay as large as the reader set them.
- The tiles grow with the letters (130px high, 169 at 1.3), all alike, so the count, the cross and the words keep apart.
- At normal letters nothing changes: the shelf at 390 in English and in Greek is the same to the pixel.
- `tests/smoke/kept-tiles.spec.ts` now runs at 1, 1.15 and 1.3, and at 412 too. The round's old code fails all 42 of the larger
  ones; the new passes 63 of 63 on both trees. No browser on a computer enlarges letters as Android does, so the test
  imitates it. Types 0, lint 0, both websites build, 2,654 and 2,684 unit tests near it pass.
- The one exception is the same: Greek's journal at 320 takes three lines.
- With larger letters the names of the longest languages stay near their normal size, since the tile's width does not
  grow: in Greek at 360 the name is then smaller than the small line under it.
- Not run: a real Android phone, and the apps' export.

## Four more places: `larger-letters-2`

The page itself now knows how much larger the letters are: `--letters` on `<html>`, above 1 alone. On Android a small
script reads it before the first paint (`lib/ui/lettersPrepaint.ts`, in the apps only); on an iPhone, where the app
enlarges the letters itself, `lib/ui/phoneTextSize.ts` says it, again when the size changes. `larger-letters-2.jpg` shows
Discover and the web card at 360 with letters at 1.3, before and after.

| The place | At 1.3 before | Now |
|---|---|---|
| A cover's title and author | 72 of 620 past the poster's edge, by up to 3px | 0. The words keep the poster's size |
| The faces' names on a council | 13 of 56 meet the next name | 0. A short name still grows, as far as its column |
| The saints' web card, 78px high | 29 of 42 looks over its edge, 18 at 1.15 | 0. The short card's words keep their size; the tall card's grow |
| Discover's tiles, on the branch alone | 31 of 504 names broken | 13, the same 13 as at normal letters |

- **To weigh, Discover:** the names keep their normal size (15 to 17px), so at 1.3 they are no larger than the line under
  them. Without this part a name grows, and a long word breaks in some languages. It is one part of the patch,
  `components/discover/DoorTiles.tsx`, and can be left out.
- The 13 names that break at normal letters too are in Bulgarian, Greek, Spanish, Italian and Georgian.
- Round 2's new Discover breaks two names at normal letters (Greek, Georgian at 360) and three at 1.3 (German,
  Georgian), each at a hyphen or inside its tile. Left as it is.
- At normal letters every size is divided by 1, so nothing changes.
- Looked at in the Android export of both trees, letters imitated by the checker's own `made-up-house/walk/app.mjs`.
  Types 0, lint 0, the tests near it pass.
- Not run: a real phone, and an iPhone's own enlarging (its two lines are tested by themselves).
