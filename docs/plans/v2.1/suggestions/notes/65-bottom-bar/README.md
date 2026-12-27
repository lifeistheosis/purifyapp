# 65. The apps' bottom bar, more minimal

**State, December 26, 22:44 UTC. Picked: A, at its best size.** The size is found and he has its picture since 23:01 UTC. Built in an app version of its own, after 2.1's final build is cut. The website on a phone has no bottom bar, so only the apps change.

His words: "And also, can we remake the bottom navigation bar on mobile and make it more minimal?", then, of the three looks, "lets do A but ensure its sized optimally". The five tabs and their order are his of October 13, and stay.

## What A is

The box goes. The icons and words stand straight on the page's own ground, under one fine line: the top bar turned over, so the page stands between two edges of one frame. The words stay, since nobody new guesses that a cross means Discover.

| | Today | A | Why |
|---|---|---|---|
| Height, without the phone's home line | 86 | 57 | 29 points more of every page |
| Icon | 22 | 24 | The size phones use for it, and it can be a little bigger with nothing round it |
| Word | 12 | 12 | The same, and it still shrinks to 10 where a language needs it. No word is cut in the 21 languages, from 320 to 430 wide |
| One tab, on a 390 phone | 66 by 58 | 75 by 56 | A thumb wants 44 by 44 |
| Between icon and word | 6 | 3 | They read as one thing |
| The lit tab | White, bold, twice the line | White, one and a half times the line | Without a box, twice the line shouts |

`size.jpg` is today's bar and A at this size. `on-screens.jpg` is A on four screens. `checkMock` passes on the bar at this size, on the seven palettes.

## For the build

- `git apply --3way docs/plans/v2.1/suggestions/notes/65-bottom-bar/held.patch`. With notes 66 and 67 laid beside it on `8ae0fdbc3`: no clash, no type error.
- **About 36 files stand on `--tab-bar-h`.** It falls from 86 to 57 there, so everything that floats over the bar comes down with it: the player, the cart, Write, the toast, Undo, the sheets. Each is looked at.
- `safe-bottom-pad` moves from the outer frame to the bar itself, so the ground reaches the foot of the screen, under the home line.
- The lit tab's own colour on the Christmas look (`html[data-look="christmas2026"] [data-tab-link="lit"]`) still holds. Look at it.
- To try by hand: the largest text of an iPhone and of an Android phone; an iPad and Split View; the bar going away and coming back on a long page; a sheet open over it.
- Three tests read the old bar and are written again with it: `lib/ui/__tests__/lookFootRoom.test.ts` (86, now 57), `lib/ui/__tests__/tabGlyphFrame.test.ts` (the lit tab's line), `lib/whatsNew/__tests__/tourLook.test.ts` (the tour's bar stands in the tab bar's place and form, so it changes with it: `components/whats-new/`). The rest of the suite passes with it (18,847 tests, December 26, 23:20 UTC). `scripts/export-walk.mjs`, section 25, measures the built app.
- The front page's phones and the store's pictures show the old bar. They are taken again once the apps wear this one.

## Risk

Medium. The change is small, but it stands on every screen of the apps. It wants a fresh checker on the export before a build.

## Kept

`kept/looks.patch` holds the three looks as he saw them, with a switch: A, B (icons alone, one word under the lit one in the variant) and C (words alone). `kept/bars.jpg` and `kept/phones.jpg` are his two pictures. B was put aside because icons alone leave a newcomer guessing, C because the bar loses its signs.
