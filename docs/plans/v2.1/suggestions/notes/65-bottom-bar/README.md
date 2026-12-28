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

## A little bigger (December 28, for 2.1's last pair of builds)

His word on Android 121, 03:33 UTC, with a picture of the bar on John 17: "can you make this bottom bar just a little bit taller / bigger". `bigger.jpg`: now, and the new size, at his phone's own measure (434 by 964 at 2.8125, with a foot of 24; drawn on the built app and the same as his picture to a pixel).

| | As built | Bigger | Why |
|---|---|---|---|
| Height, without the phone's home line | 57 | 65 | The row is 64 and the line over it 1. Eight points: enough to see, about a quarter of a line less of a chapter |
| Icon | 24 | 26 | Its lines grow with it |
| Word | 12 | 13 | Easier to read. It still steps down to 10 where a language needs it |
| Between icon and word | 3 | 4 | The row stays one thing, with a little air |

The reading bar over it (John 17, Listen) keeps its size and moves up with it.

**Where the size stands:** `--tab-bar-h` in `html.is-native` (`app/globals.css`); the row's height and gap, the icon's `size` and the comment over them (`components/nav/MobileTabBar.tsx`); `TAB_LABEL_MAX_PX` (`lib/ui/tabLabelFit.ts`); the tour's bar, `.tour-bar-card` (`app/globals.css`) and `BAR_GUESS_PX` (`components/whats-new/tour/TourLayer.tsx`). The tests that hold it: `lookFootRoom`, `tourLook`, `tourDom`, `tabLabelFit`, `phoneLetters`.

**To look at on the export:** the 21 languages from 320 to 434 wide (no word cut, none nearer than before), larger letters, an iPad, a look with a foot (`--foot-clear` stays taller than the bar), and what stands over the bar: the player, Write, Undo, the save strip, the buying bar, a psalm's dock, the rope. The bar going away and coming back on a long page.

Looked at with the size laid over build 121, not in code: Today, Discover, Prayers and John 17 on his phone's measure, Today at 320 and John 17 at 360. Nothing stands under it. **Risk:** small; it touches every screen of the apps.

**Built (commit aa42e3abe), and looked at on the export:** 65 high, icons 26, words 13, the tour's bar with it. In 21 languages, at seven widths from 320 to 507 and three sizes of letters: no word cut, none smaller than before, none nearer than the old 5 px. On his phone every language has the full 13; at 320, seven do, and the rest step down as before. By eye: Today, Discover, Prayers, John 17, a psalm, the rope, the journal's Write, the shop, You; Light, Jordan, Christmas (the garland's berries whole) and Athos; Greek at 320, Arabic, an iPad both ways, a foot of 34 and of 0. Nothing stands under it. The walk's sections with something over the bar all pass: 19, 24, 25, 27, 29, 31, 33, 34, 35, 38, 40, 47, 48, 53, 70, 81, 83 to 89. Not looked at: the tour's bar in every language, a real phone.

## 80 on Android, 65 on an iPhone (December 28; note 79; commit d509edc95)

His word at 04:44 UTC, with a picture of our bar beside another app's: "our competitors navigation size vs ours." It takes the place of the 65 above on Android; the iPhone and the iPad keep it. `as-built-80.jpg`: Today and John 17 at his phone's measure, then Today at 360 by 800 with three buttons, build 121 and now.

| | Android | iPhone, iPad |
|---|---|---|
| The bar, with its line of 1 | 80 | 65 |
| Icon, word, between them | 26, 13 at most, 6 | 26, 13 at most, 4 |

**Where the size stands now:** `--tab-bar-full`, `--tab-bar-gap` and `--tab-bar-took` in `app/globals.css`, and `@supports (-webkit-touch-callout: none)` for the iPhone's. The row, the room under a page and the tour's bar read them, so nothing jumps as the page wakes.

**Today's picture gives the room back, on Android.** At 360 by 800 with three buttons the taller bar cut through the readings. The picture is 23 px shorter there, off its lower edge alone (`components/today/first-screen.css`). Between the readings and the bar there is now what there was on 121, to a tenth of a pixel, at seven sizes, morning and evening. The drawing keeps its size and place. On a stubby phone (360 by 740 and 760) it has the fade that short phones had already.

**Looked at, on the export:**
- The words of 21 languages, at seven widths and three sizes of letters: none cut, none smaller, none nearer than before (5 px).
- Twenty screens for what stands under the bar: nothing. By eye also the player (8 px over it), the buying bar, Write, the reader's bar, the rope, the Nativity and Pascha on Today, Light, the week's card, Android tablets both ways, and the iPhone's size laid on by hand.
- The walk's sections 19, 24, 25, 27, 29, 31, 33, 34, 35, 38, 40, 46, 47, 48, 53, 70, 81 and 83 to 89 pass. The tour's walk passes (`scripts/herald-walk.mjs`): its bar in 21 languages, 252 times over.

**What it takes away, let be:** on the look 2026 Christmas the bar now covers the lowest berries of the garland (on 121 it did so with three buttons only). Raised, the garland would show a straight cut under it whenever the bar steps aside.

**Not looked at:** a real phone; the iPhone's own engine, which picks the 65; the profile's save strip, which stands by the player's rule.
