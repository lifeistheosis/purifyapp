# The kept tiles' names on You

Built 2026-12-27 by the Updates section, on the Overseer's word. A kept tile cut its own name on the most common phone:
"Your jour..." at 390 wide. `before-after.jpg` shows it in English and in Greek, which has the longest word.

| File | Goes on |
|---|---|
| `kept-tiles.patch` | the branch as it stands, for the apps |
| `kept-tiles.round.patch` | the end of `round-2.json`, for the website (the profile's patch changed the same lines) |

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
- Not run: the apps' export, larger letters set on the phone, a real phone, and a language's names in Android's own letters.
