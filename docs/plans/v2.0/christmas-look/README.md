# The Christmas look (2.0): drawn again, more Christmassy, waiting on his yes

His word, 2026-12-06: "I also want you to make a Christmas theme and allow everyone (doesn't need plus) to have it on and ensure its turned on automatically when they load up the photo (also allow them to turn it on in settings if they want) we will send out a new version when December ends removing this Christmas theme on the first day of next month."

The first try was a green look, and he sent it back ("No. not this theme. CHRISTMAS themed. That's just green"). Shown two ways (red and snow, a snowy night), he named the way: "Christmas themed is snowy White, Greed, Red", then "but also ensure the design doesn't look vibe coded".

On the first drawing (`kept/drawing-1.jpg`), zoomed on Settings' Christmas tile and the holly over "Night", he wrote: "its cropped here. but make it even more christmasy".

`drawing.jpg` is the second drawing, the look on three screens of the Android export (390 by 844, the clock set to 12 December 2026): Today, John 1, and Settings, Reading mode. `close-up.jpg` is the spot he zoomed into. `draw.mjs` makes the drawing and runs checkMock on each screen; every check passed (contrast, 44px targets, glyph icons, palette tokens, gold, stripes, mirroring, em dashes, rays, sparkle, pictures, keys, cuts). `node scripts/scene-check.mjs christmas` passed too: the faintest words 5.86:1 above the foot, full ink 12.07:1, and a prayer's line stepped back 4.63:1.

## What changed on the second drawing, and why

- **The holly is whole.** The first picture cut Redouté's bough in two with straight lines and laid one piece over the picture's top edge, so the tops of the leaves were sliced flat in the middle of the screen: what he saw. Each holly is now the whole bough as Redouté painted it, from the top leaf to the cut stem, and the picture script refuses a piece that reaches the picture's top edge.
- **A garland across the foot, not two sprigs.** Two holly boughs, their berries above the tab bar, lie over two boughs of silver fir. The fir is the Forest look's own (Köhler's plate 54, 1883 to 1887, public domain), redrawn in greens taken from the holly's leaves so the two old plates sit together. Holly and fir are the plants of a Christmas garland; both are real botanical plates, never clip art or a generated picture.
- **Today's top card is evergreen.** The day's top card is a night on every look; in this look its night is deep green, the Nativity star's too: white words and the star on green, as on a Christmas card, and the white Begin button on it like snow.
- **The words are a green that reads as green.** The ink is a deep evergreen (#143a26) where the first drawing's was near black. It holds 12:1 on the page. The scene check's first run on the second drawing found a prayer's stepped-back line at 4.43:1 with a lighter green (#173f2a), so the ink went one step darker.
- **The lit tab is red.** The tab bar's current tab is Christmas red. Its heavier label and line stay as on every look, so the tab is never marked by colour alone.
- **The foot is a little taller,** 270px where most looks use 240 (the Holy Mountain's is 256), so the garland shows above the tab bar. The picture stays under 72 percent of it, where the scene check holds that words are still read whole.

## Why each choice (from the first drawing, still true)

- **The page is white, as snow.** A clean white (#f8fafc), not cream or paper (the parchment rule). The snow is the page itself: no falling or scattered flakes, which read as made by a machine (his "doesn't look vibe coded"). The dots that were tried are kept in `kept/christmas-snow.svg`.
- **Red is where the house already writes red.** The verse marks of the Fathers' commentary, the feast days and the rubrics, in a Christmas red (#b01d2b). No gold or yellow anywhere (noGold.test.ts).
- **In Settings, each thing once.** The page's own first row stays first (Dark, Light, True black). Under it, through December only, "This season" with one line, "On by itself through December, for every reader. Choose any other look to put it away.", and the Christmas tile, marked while it is worn. A reader whose app has turned white learns why, and how to change it, in one place.

## How it works

- Free for every reader, no Plus.
- On by itself from 1 December, for every reader, at the first paint (the pre-paint script), so the page never flashes the old look first.
- Choosing any other look puts it away for the season, on that device; tapping Christmas brings it back. The choice is never synced or stored as the reader's look, so on 1 January every reader is back on the look they had.
- It ends by itself on 1 January by the phone's own clock, on every build already installed, so no reader is left in Christmas if the January update is late. That update can then remove the code, as he said.
- Evening candlelight (Vespers) still takes over at night for the readers who set it.

## The code (draft, not on the branch)

The draft is in a worktree cut from `fd084458`: `lib/reader/christmas.ts` (the season and the reader's choice), `lib/reader/readingModes.ts` (the look, free), `lib/reader/prepaint.ts` (on before the first paint), `components/theme/AppThemeController.tsx`, `components/reader/ReaderPrefs.tsx` and `components/catechism/ThemeRow.tsx` (a pick puts it away), `components/settings/ReadingModeGallery.tsx` (the shelf), `app/globals.css` (the look, Today's evergreen lead, the red tab), `scripts/theme-pictures.mjs` (`--christmas`: the garland from the two plates, `public/themes/christmas.webp`) and `docs/licensing/THEME_PICTURES.md` (its row, both plates named).

## At his yes

1. The four new lines in all 21 languages.
2. Tests that fail without it: on in December and off in November and January, put away by any other pick and back by its own, free, never stored as the reader's look, the evergreen lead and the red tab in this look alone, and the picture's licence row.
3. Typecheck, unit tests, lint, the export, the scene check and the tap walk on the changed screens; then build 108.

## Kept (the Vault)

`kept/`: the first drawing (`drawing-1.jpg`, the holly cut in two), the snowy night that was offered (`christmas-star.svg`, `christmas-firs.svg`), the first green look's holly (`christmas-green-holly.webp`) and the snow dots (`christmas-snow.svg`).
