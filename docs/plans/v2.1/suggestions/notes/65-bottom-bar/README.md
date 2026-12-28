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

## Bigger (December 28, for 2.1's last pair of builds)

Two words of his on Android 121. 03:33 UTC, with a picture of the bar on John 17: "can you make this bottom bar just a little bit taller / bigger". 04:53 UTC, with a picture of our bar beside another app's on the same phone: "our competitors navigation size vs ours." Measured in that picture, theirs is 80 tall and ours 57, with icons and words of the same size: what he sees is the room round them. `bigger.jpg`: build 121 and the new bar, at his phone's own measure (434 by 964 at 2.8125, with a foot of 24), drawn on the built app.

| | Build 121 | Android | iPhone, iPad | Why |
|---|---|---|---|---|
| Height, without the phone's home line | 57 | **80** | **65** | Android: as tall as the bar he set beside it. The iPhone's own line under the bar is taller (34, his Android's 24), so the two feet end up alike, 104 and 99 |
| Icon | 24 | 26 | 26 | Its lines grow with it |
| Word, at most | 12 | 13 | 13 | Easier to read. It still steps down to 10 where a language needs it |
| Between icon and word | 3 | 6 | 4 | The air grows with the row |

It costs an Android reader 23 points of each screen, one line of a chapter, while the bar stands; it steps away as they read. The first step, 65 on both, stood in the branch for an hour (`aa42e3abe`).

The reading bar over it (John 17, Listen) keeps its size and moves up with it.

**Where the size stands:** `--tab-bar-h` in `html.is-native` (`app/globals.css`); the row's height and gap, the icon's `size` and the comment over them (`components/nav/MobileTabBar.tsx`); `TAB_LABEL_MAX_PX` (`lib/ui/tabLabelFit.ts`); the tour's bar, `.tour-bar-card` (`app/globals.css`) and `BAR_GUESS_PX` (`components/whats-new/tour/TourLayer.tsx`). The tests that hold it: `lookFootRoom`, `tourLook`, `tourDom`, `tabLabelFit`, `phoneLetters`.

**To look at on the export:** the 21 languages from 320 to 434 wide (no word cut, none nearer than before), larger letters, an iPad and an Android tablet, a look with a foot (`--foot-clear` stays taller than the bar), and what stands over the bar: the player, Write, Undo, the save strip, the buying bar, a psalm's dock, the rope. The bar going away and coming back on a long page. Today's first screen at 360 by 800, the commonest Android.

Looked at with the size laid over build 121, not in code: Today, John 17 and Prayers on his phone's measure; Discover at 320 by 640; Today at 360 by 740 with three buttons (a foot of 48), where the readings' row begins at the bar's top. No word is cut, and the nearest two stand 11 apart at 320. **Risk:** small; it touches every screen of the apps.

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

## Thicker and cleaner icons (December 28)

**State: his yes, 05:58 UTC, with the bar at 80 and 65: "perfect let'sock that in" (lock). Both go into 2.1's last pair of builds, Android 122 and iPhone 43.** Shown to him at 05:57. His words, 05:48 UTC, of the same picture: "can you remake the widgets on the bottom to look thicker and cleaner similar to our competitors". The five icons keep their subjects, his choice of October 13. `icons/icons.jpg`: build 121, the new five, and each one while it is open. `icons/icons.mjs` holds the drawings.

Measured in his picture, theirs are drawn with lines of 2 points, ours with 1.1, and their open tab is a solid shape. So:

| | Build 121 | New | Why |
|---|---|---|---|
| Lines | 1.1 points, open 1.5 | 2.2 (2 of 24, at 26 points); the cross 2.4 | As strong as theirs. The cross has no shape to enclose, so its lines carry it |
| The open tab | The same drawing, thicker lines | A solid shape | It is seen at once, and not by its colour alone |
| Today | Half sun, five rays, one line | Half sun, three rays, two lines | Fewer parts, each of them strong |
| Bible | Square pages | Pages with round corners | The same corner as the rest of the row |
| Discover | The three-bar cross | The same cross, its bars set a little further apart | They stay three at this size |
| Prayers | Hands with rays, thumbs and cuffs, 12 lines | Two hands and the line where they meet; open, solid hands with their cuffs | At these lines the rays and the thumbs would close into one white lump, which he called "so thick you can't really tell what it is" |
| You | Head and shoulders | The same, thicker | It was clean already |
| Ink of the four at rest | 55 in the hundred | 70 | Theirs is 72 |
| Word | Medium | Semibold | A thin word under a strong icon looks weak |

**Each icon at rest is one path.** Two half-clear lines that cross show a brighter spot where they meet: on 121 the cross, the book and the hands have them. One path does not.

**For the build:** new glyphs of the bar's own. `Sun`, `User`, `tab/BookOpen`, `tab/OrthodoxCross` and `tab/PrayingHands` stay as they are for the other screens that use them. They are drawn at one size, so the bar no longer needs `frameGlyph` (`lib/ui/tabGlyphFrame.ts`); its test and section 25 of `scripts/export-walk.mjs` hold the drawings to that size instead. The colour goes with the ink (`text-paper/70`), so a look still colours the lit tab as before.

**Looked at,** laid over build 121 at his phone's measure, with the bar at 80: all five tabs, each open; Light and 2026 Christmas; an iPhone at 65; 320 by 640. The five words in semibold at 13, by the bar's own rule in 21 languages: at 434 every row stands at 13, at 393 all but Greek (12), at 360 all but Greek (11), Hungarian and Romanian (12), a quarter to half a point under medium. At 320 Greek asks for 9.7 and gets the floor of 10, so its two longest words come a little nearer to each other. **Not looked at:** larger letters, tablets, the small dot on Discover beside the new cross. **Risk:** small; the front page's phones and the store's pictures are taken again after it, as they are for the bar's size.

**As built, `aa5499322`:** `icons/as-built.jpg`, from the Android export. `components/ui/icons/tab/BarIcon.tsx` draws them, `lib/ui/__tests__/tabIcons.test.ts` holds them to `icons.mjs` path for path, and section 25 of the walk measures them in the app: 19.5 to 20.8 of 24 along the long side, open or not, each centred to 0.4. `tabGlyphFrame` and its test are gone from the code (git keeps them). Looked at there: the five tabs, each open; Light, 2026 Christmas, Jordan and Athos; an iPhone's 65, laid on by its CSS; Greek at 320, Hungarian at 360, Arabic (the row turns, the cross does not); letters at 1.3 and 1.5; a tablet both ways and a phone on its side; the small dot on Discover, at rest, open and in Light: it stands clear of the cross. No word is cut in 441 rows (21 languages, seven widths, three sizes of letters), the nearest two stand 5.4 px apart as before, and 125 rows are a quarter to half a point smaller. **Not looked at:** a real phone, and the iPhone's own engine.

## What stood whole on the bar stands whole on it still (December 28)

The bar grew by 23 px on Android and 8 on an iPhone, and it stands over the picture at a look's foot. Every look was seen
at his 434 by 964, build 121 beside (`foot.jpg`). Two had something whole that the taller bar cut: **2026 Christmas**, its
lowest berries, and **Roses**, half of the pink rose. In the apps their pictures, the fade over the words and the room
under a page go up by what the bar grew (`--foot-up`, `app/globals.css`), so each shows what it showed in 121. The rest
stay: Athos stands clear of the bar, and the cones, the lavender, the olive and the stones ran under it before. The website
has no bar and is as it was.

Where the bar steps away: the garland hangs free and is simply higher. The roses run off their picture's foot, so their
stems go soft into its own paper there; laid with the same picture underneath they showed a broken line, so that was let go.

`scripts/scene-check.mjs` said No to 2026 Christmas before this too: it took "a quarter drawn" for 72 percent of the
foot's height, and the garland's foot is whole to its leaves' tips since build 108. It reads the fade's own half way now
(`scripts/lib/look-foot.mjs`), and all fifteen looks pass. The words' walk (`last-words-walk`, 200 screens on the two) found
nothing in the foot but the rope's page, where the foot is not drawn.
