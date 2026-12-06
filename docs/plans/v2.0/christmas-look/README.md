# The Christmas look (2.0): drawn, waiting on his yes

His word, 2026-12-06: "I also want you to make a Christmas theme and allow everyone (doesn't need plus) to have it on and ensure its turned on automatically when they load up the photo (also allow them to turn it on in settings if they want) we will send out a new version when December ends removing this Christmas theme on the first day of next month."

The first try was a green look, and he sent it back ("No. not this theme. CHRISTMAS themed. That's just green"). Shown two ways (red and snow, a snowy night), he named the way: "Christmas themed is snowy White, Greed, Red", then "but also ensure the design doesn't look vibe coded".

`drawing.jpg` is the look on three screens of the Android export (390 by 844, the clock set to 12 December 2026): Today, John 1, and Settings, Reading mode. `draw.mjs` makes it and runs checkMock on each screen; every check passed (contrast, 44px targets, glyph icons, palette tokens, gold, stripes, mirroring, em dashes, rays, sparkle, pictures, keys, cuts).

## Why each choice

- **The page is white, as snow.** A clean white (#f8fafc), not cream or paper (the parchment rule). The snow is the page itself: no falling or scattered flakes, which read as made by a machine (his "doesn't look vibe coded"). The dots that were tried are kept in `kept/christmas-snow.svg`.
- **The words and buttons are evergreen.** A deep fir green (#13301f) in place of black: titles, the Listen button, the tab bar's ink. It reads as Christmas without colouring the reading.
- **Red is where the house already writes red.** The verse marks of the Fathers' commentary, the feast days and the rubrics, in a Christmas red (#b01d2b). No gold or yellow anywhere (noGold.test.ts).
- **Real holly at the foot.** Pierre-Joseph Redouté's holly, painted for the Nouveau Duhamel (Paris, 1800 to 1819), public domain, in the plate's own green and red: the berries at one corner, the bough's crown at the other. A real botanical painting, never clip art or a generated picture. It sits at the foot as the house's other picture looks do (Forest's silver fir, Garden's roses), so the reading stays clear.
- **Today's top card keeps its night.** The day's lead is a night on every look (1.9), and in Advent it holds the Nativity star rising: the night of the Nativity over the snow.
- **In Settings, each thing once.** The page's own first row stays first (Dark, Light, True black). Under it, through December only, "This season" with one line, "On by itself through December, for every reader. Choose any other look to put it away.", and the Christmas tile, marked while it is worn. A reader whose app has turned white learns why, and how to change it, in one place.

## How it works

- Free for every reader, no Plus.
- On by itself from 1 December, for every reader, at the first paint (the pre-paint script), so the page never flashes the old look first.
- Choosing any other look puts it away for the season, on that device; tapping Christmas brings it back. The choice is never synced or stored as the reader's look, so on 1 January every reader is back on the look they had.
- It ends by itself on 1 January by the phone's own clock, on every build already installed, so no reader is left in Christmas if the January update is late. That update can then remove the code, as he said.
- Evening candlelight (Vespers) still takes over at night for the readers who set it.

## The code (draft, not on the branch)

The draft is in a worktree cut from `fd084458`: `lib/reader/christmas.ts` (the season and the reader's choice), `lib/reader/readingModes.ts` (the look, free), `lib/reader/prepaint.ts` (on before the first paint), `components/theme/AppThemeController.tsx`, `components/reader/ReaderPrefs.tsx` and `components/catechism/ThemeRow.tsx` (a pick puts it away), `components/settings/ReadingModeGallery.tsx` (the shelf), `app/globals.css` (the look), `scripts/theme-pictures.mjs` (the holly cut from the plate, `public/themes/christmas.webp`) and `docs/licensing/THEME_PICTURES.md` (its row).

## At his yes

1. The four new lines in all 21 languages.
2. Tests that fail without it: on in December and off in November and January, put away by any other pick and back by its own, free, never stored as the reader's look, the picture's licence row.
3. Typecheck, unit tests, lint, the export, and the tap walk on the three screens; then build 108.

## Kept (the Vault)

`kept/`: the snowy night that was offered (`christmas-star.svg`, `christmas-firs.svg`), the first green look's holly (`christmas-green-holly.webp`) and the snow dots (`christmas-snow.svg`).
