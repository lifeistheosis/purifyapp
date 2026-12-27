# 65. The apps' bottom bar, more minimal

**State, December 27, 20:00 UTC. Built, in 2.1 after all** (his "add EVERYTHING into v2.1", 19:01 UTC; `../../../with-everything.md`). A, at the size below: `components/nav/MobileTabBar.tsx`. What the build added to the drawing is at the foot, "As built". The website on a phone has no bottom bar, so only the apps change.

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

## As built (December 27)

- The bar is 57 points and the phone's own foot: 91 on a phone with a home line, 77 on an iPad. `held.patch` is in it and stays here as the record.
- **What floats stands 8 points over it.** The old bar ended in a clear strip of 4, which kept the player, Write, Undo and the save strip off it. The new one ends in a line, and they touched it. The gap is given once, in `.now-playing-lift` (`app/globals.css`), and the room under a page grows by the same (`--now-playing-h` 64).
- **The tour's bar** has the same form, in the same place. Its nudge moves the row alone: a full bar that rises would show the page under it.
- **The shop's bars.** On the export the buying bar and the cart's ended on the new line: their buttons stand 12 over it now. On an iPad the round cart in the corner lay half under the new ground, which goes from edge to edge where the old box left the corners free. The shop's own row shows the cart there at every width, so the round one is the website's alone now. Forty-eight pages at 820 and 1032 were asked for anything else that lies there: nothing.
- **Seen by eye** on the code as it runs, 390 by 844: the five tabs, a chapter at its head and scrolled, a psalm's dock, a prayer with the chant's card, the rope, Theology, a saint, his web with its card, the journal's Write, the player, a sheet and the verse's own hold over the bar; the ends of Discover and You; Parchment, Jordan and Christmas; Greek at 320 wide and Arabic; larger letters; an iPad at 820 and 1194, and its narrow window of 507. No word is cut.
