# 2026 Christmas (2.0): built

His words, 2026-12-06, in order:

1. "I also want you to make a Christmas theme and allow everyone (doesn't need plus) to have it on and ensure its turned on automatically when they load up the photo (also allow them to turn it on in settings if they want) we will send out a new version when December ends removing this Christmas theme on the first day of next month."
2. On a green first try: "No. not this theme. CHRISTMAS themed. That's just green". Then: "Christmas themed is snowy White, Greed, Red", and "but also ensure the design doesn't look vibe coded".
3. On the first drawing (`kept/drawing-1.jpg`), zoomed on Settings' tile and the holly over "Night": "its cropped here. but make it even more christmasy".
4. On the second drawing (`kept/drawing-2.jpg`): "and call it 2026 Christmas and make it saved with every persons account that uses v2.0 Christmas version". Asked what that should mean, he chose "Theirs for good" (everyone who opens v2.0 in December 2026 keeps it, to wear any time) and, for a reader with no account, "Kept on the phone" (it joins their account if they sign in later).

`drawing.jpg` is the look as built, on three screens of the Android export (390 by 844, the clock at 12 December 2026): Today, John 1, and Settings, Reading mode. `kept-after-december.jpg` is Settings on 5 January 2027 for a reader who kept it: back in their own palette, the look's page under "Kept". `close-up.jpg` is the spot he zoomed into. `draw.mjs` makes the four screens and runs checkMock on each.

## What it is

- **2026 Christmas**, a look worn over Light: a snow-white page (#f8fafc), evergreen ink (#143a26), the house's red in Christmas red (#b01d2b), no gold.
- **A garland across the foot**: Redouté's holly (the Nouveau Duhamel, 1800 to 1819), the whole bough twice, in the plate's own green and red, over Forest's fir (Köhler, 1883 to 1887) in greens drawn from the holly. Nothing of a leaf reaches the picture's top edge (`scripts/theme-pictures.mjs --christmas` refuses one that does). No snow particles: the page is the snow.
- **Today's lead an evergreen night** with the Nativity star, as on a Christmas card, and **the tab bar's lit tab in red**, in this look alone.
- **Free to every reader**, no Plus.

## How it behaves

- **The season** is December 2026 by the phone's own calendar. Through it the look is free to every reader and worn only once chosen: its tile in Settings (Reading mode) wears it like any palette, and it is stored as the reader's palette from then. A reader keeps the palette they were using, and a new reader starts on the default colours (build 108 note 1, his word of 2026-12-06: "keep the theme the user was already using ... keep the default color when it drops but just ensure the users knows the new theme was added"). Until build 108 it was worn by itself through the season, over the reader's own palette, from the first paint. How readers are told it was added waits on his yes (`docs/plans/v2.0/build-108.md`, note 3).
- **The foot** (build 108 note 2, his word: "the fade on the bottom of the theme is a little too high"): the page stands solid over the garland's dense holly and its fade is gone just above the leaves' tips, 170px and 220px at a phone's 390 where it was 130px and 270px (`christmas.test.ts` reads both from the picture's own rows).
- **The keepsake**: opening v2.0 in the season keeps the look for good, on the device before anything is drawn (the pre-paint script), and with the account for a reader signed in, or the moment they sign in later (`components/theme/KeepsakeSync.tsx`). The account's own record holds it (Supabase's user metadata, under its own name, merged name by name), so it is every signed-in reader's, Plus or not, needs no table and no migration, and no older copy of the app writes over it. A reader can write their own record, so the keepsake decides nothing but whether the look's page stands; it is a free look.
- **After December** the look's page stands in Settings under "Kept", "Yours from Christmas 2026. Wear it any time.", for keepers alone, and a tap wears it like any palette. A reader who first opens the app in 2027 never sees it.
- **Vespers**: a night's Candlelight still takes over for a reader who keeps it.

## Checks (on the export of `8d6b27c2`)

- checkMock on all four screens: every check passed (contrast, 44px targets, glyph icons, palette tokens, gold, stripes, mirroring, em dashes, rays, sparkle, pictures, keys, cuts).
- `node scripts/scene-check.mjs christmas2026`: the faintest words 5.86:1 above the foot, full ink 12.07:1, a prayer's line stepped back 4.63:1. Its first run caught that line at 4.43:1 with a lighter green, and the ink went one step darker.
- The unit suite: `lib/reader/__tests__/christmas.test.ts` (the season, the keepsake and its join with the account, the pre-paint in and after the season, a storage that refuses writes, the garland's top edge), and the guard tests that count the palettes and looks, each changed with its reason. The full suite ran; the push guard passed on each push.
- **The export's size**: the guard stopped the first build at 85.2 MB packed, over the owner's 85.0 MB ceiling (`lib/build/exportSize.ts`). The lineage saints' fourteen new icons were brought to the house's own icon settings (`scripts/resize-icons.mjs`: 800px, JPEG 85), 915 KB to 665 KB, and the garland encoded a step lighter, 110 KB to 92 KB. No ceiling was raised. The export now stands at 85.0 MB with 37 KB to spare: the next addition of any size needs the ceiling raised (his decision, by the file's own rule) or a cut elsewhere.
- **Wider than a phone**: at 744px (an iPad mini upright) every look's picture grew past its foot and stood behind the words; the pictures stood down only from 768px. They, and the room the foot gives a page, now stand down from 600px (`lib/ui/__tests__/lookFootRoom.test.ts`).

## Kept (the Vault)

`kept/`: the first drawing (`drawing-1.jpg`, the holly cut in two), the second (`drawing-2.jpg`, before the name), the snowy night that was offered (`christmas-star.svg`, `christmas-firs.svg`), the first green look's holly (`christmas-green-holly.webp`) and the snow dots (`christmas-snow.svg`).

The logo for Christmas (2026-12-06), scrapped at his word ("I don't like it just scrap the idea"): the logo's own cross, traced from `public/purify-cross.png`, with a hat in the look's red (`logo-hat.svg`), on a snowy ground (`logo-snow.svg`), and with snow-covered firs behind it (`logo-trees.svg`). Each opens in a browser at any size.
