# The system

What every screen of Purify is made of, in all 22 looks. One page and its tables. **His Yes: January 1, 2027, 15:55 UTC,** to all of it, as shown in `screens/`. How it is built: `build.md`. How a page is drawn on it: `draw.md`.

- The colors: `lib/looks/roles.json`, made by `checks/roles-make.mjs`, proved by `checks/prove.mjs`.
- The drawing that wears them, as code: `screens/system.patch`. Where a value here and a value there differ, this page is right.

**The one rule.** A screen names a role, never a color. The look answers for the role. So a piece built once is right in every look, and nothing can be missing or unaccounted for.

**Where a look is written.** Today: 467 rules of the stylesheet (`checks/named.mjs`), and each new piece has to remember all 22. After: one block of eleven values, and one line for its sign. Every other line that names a look goes.

## 1. Color

| Role | What it is for | Stands on | At least | Takes the place of |
|---|---|---|---|---|
| `page` | The ground of every screen, whole and even | | | `night` |
| `card` | A card, a group of rows, a sheet, what floats | page | 1.1 | `night-soft`, `night-deep`, `--surface-card`, `--surface-band`, every gradient |
| `fill` | What is pressed on a card: a quiet button, a field, a track | page, card | 1.1, 1.13 | `paper/3` to `paper/15` as a ground, `.set-plate` |
| `line` | The hairline between two rows; the edge of a piece that has the page's own color | page, card | 1.2, 1.25 | `border-paper/..`, rings |
| `ink` | Titles, text, icons that are pressed | page, card, fill | 7 | `paper`, and its shares from 78 up |
| `quiet` | The second line, a label, what is not chosen, a field's example | page, card, fill | 4.5 | `paper/40` to `paper/75` |
| `accent` | The one full button, what is chosen, a link (underlined) | page, card, fill | 4.5 | `gold..`, `festal`, `premium..`, `link..` |
| `on` | Words and marks on the accent | accent | 7 | `on-paper` |
| `red` | An error, delete, a strict fast, the flame, the fine outline that says New | page, card, fill | 4.5 | `crimson..`, `streak`, `comment..`, `red-300`, `rose-300` |
| `green` | Allowed, done, verified | page, card, fill | 4.5 | `sage..`, `emerald..` |
| `scrim` | Behind an open sheet | | | Black at 0.6 in a dark look, 0.4 in a light one |

- **No share of a color is ever written** (`/70`, `/20`). That is what broke: one share is a different color on every ground. Two voices are enough, ink and quiet.
- **Pressed** is one step on: page and card become `fill`, fill becomes `line`.
- **Not ready yet** is `fill` with `quiet`. Never a share of the whole button.
- **Chosen** is the accent with `on` and a check, everywhere. In the tab bar it is ink beside quiet, with the icon filled, as now; in 2026 Christmas it is that look's red, as he has it.
- **The accent is the ink, or the look's own one hue** where it has one: Christmas red, the rose, the thread in the Linen. 2026 Christmas keeps his three: snow for the page, fir for what is pressed, red for what is chosen.
- **Color never says a thing alone.** A word or a mark stands with red, green and the accent.
- **Outside the looks:** the red count on the bell (white on `#c1272d`), another company's own mark, and a screen that is dark by design, which wears Dark's block: the picture viewer, the rope, the page that sells Plus. The prayer's own screen is pure black in Dark and True black; in every other look it has that look's own page, and no picture (his pick, `docs/plans/v2.1/prayer-screen/README.md`).
- **In Dark, True black and Candlelight** Today's first screen and the two bars keep the greys they have, and the flame its own red: nothing of them changes, to the pixel.

**The 22 looks.** The first thirteen are dark. `shade`, the dark half of a tile, is in `lib/looks/roles.json`.

| Look | page | card | fill | line | ink | quiet | accent | on | red | green |
|---|---|---|---|---|---|---|---|---|---|---|
| Dark | `#101013` | `#1d1d20` | `#2a2a2e` | `#36363a` | `#ffffff` | `#a8a8ac` | `#ffffff` | `#101013` | `#ed695e` | `#5abb87` |
| True black | `#000000` | `#161616` | `#232323` | `#2f2f2f` | `#ffffff` | `#a0a0a4` | `#ffffff` | `#000000` | `#e46157` | `#51b27f` |
| Candlelight | `#050505` | `#18181b` | `#252525` | `#313131` | `#d4d4d8` | `#a2a2a6` | `#d4d4d8` | `#050505` | `#e76459` | `#54b581` |
| Monastery | `#0d1119` | `#191e28` | `#262c36` | `#323843` | `#e6ebf4` | `#a1aabb` | `#e6ebf4` | `#0d1119` | `#ee6b60` | `#5bbc88` |
| Councils | `#0a1020` | `#161d30` | `#222b3f` | `#2e374c` | `#efe7d3` | `#a4a9b6` | `#efe7d3` | `#0a1020` | `#ee6a5f` | `#5bbc88` |
| Cappadocian | `#160f12` | `#241c1f` | `#32292d` | `#3f3539` | `#f1e6d2` | `#b5a6ac` | `#f1e6d2` | `#160f12` | `#ee6a5f` | `#5bbc88` |
| Night sky | `#05070d` | `#14171f` | `#20242d` | `#2c3039` | `#edf0f6` | `#9aa1b2` | `#edf0f6` | `#05070d` | `#e56258` | `#52b380` |
| Dawn | `#080a1e` | `#13172f` | `#20243e` | `#2b304b` | `#f2eff8` | `#9fa3b4` | `#f2eff8` | `#080a1e` | `#e76459` | `#54b581` |
| Incense | `#17141d` | `#25212c` | `#332f3a` | `#3f3b47` | `#f1eef7` | `#b3aec0` | `#f1eef7` | `#17141d` | `#f57165` | `#62c38e` |
| Holy Mountain | `#0e1420` | `#1a2130` | `#272f3e` | `#333b4b` | `#edf1f8` | `#a5aebe` | `#edf1f8` | `#0e1420` | `#f36e63` | `#5fc08c` |
| Forest | `#0b1711` | `#17251e` | `#24332b` | `#303f37` | `#edf5ef` | `#a0b3a8` | `#edf5ef` | `#0b1711` | `#f46f64` | `#60c18d` |
| Mosaic | `#0d1c40` | `#182a54` | `#253965` | `#314674` | `#eef3fd` | `#b5bdce` | `#eef3fd` | `#0d1c40` | `#ff7f73` | `#6fd09b` |
| Damask | `#240b14` | `#351721` | `#45242f` | `#52313b` | `#f9eef1` | `#bda7ad` | `#f9eef1` | `#240b14` | `#f26d62` | `#5ebf8b` |
| Light | `#f1e8d4` | `#faf7f0` | `#e5d9be` | `#d5c9af` | `#2b2317` | `#645744` | `#2b2317` | `#faf7f0` | `#aa2428` | `#18653c` |
| 2026 Christmas | `#f1f4f6` | `#ffffff` | `#dae7de` | `#cad7cf` | `#143a26` | `#4e6457` | `#ad1b29` | `#ffffff` | `#b22c2e` | `#216c42` |
| Jordan | `#e3f0ef` | `#f7fcfc` | `#d1e2e1` | `#c1d2d1` | `#132e36` | `#466068` | `#13525a` | `#f7fcfc` | `#ad282b` | `#1c683f` |
| Blush | `#f7e8ec` | `#fff9fa` | `#ecd8dd` | `#dcc8ce` | `#3d202b` | `#6d545d` | `#842544` | `#fff9fa` | `#ac272a` | `#1b673e` |
| Roses | `#f4ece8` | `#fefaf8` | `#e7ddd7` | `#d8cdc8` | `#392327` | `#6f5559` | `#91213e` | `#fefaf8` | `#ae282b` | `#1c693f` |
| Lavender | `#eee9f6` | `#fbf9ff` | `#e0d9eb` | `#d0cadb` | `#2c233c` | `#5e576c` | `#523982` | `#fbf9ff` | `#ab2529` | `#1b673e` |
| Olive | `#edeee2` | `#fbfcf6` | `#dee0d0` | `#cfd0c0` | `#24281a` | `#585e49` | `#46541f` | `#fbfcf6` | `#ad282b` | `#1c683f` |
| Stone | `#e6e3dc` | `#f3f1ee` | `#d8d4cb` | `#c9c5bb` | `#25231f` | `#5e5440` | `#25231f` | `#f3f1ee` | `#a51e24` | `#136239` |
| Linen | `#f0ede6` | `#fcfbf8` | `#e2ded5` | `#d2cec5` | `#1f1b1a` | `#6f5650` | `#a31c29` | `#fcfbf8` | `#ad282b` | `#1c683f` |

Every pair of the table above holds in all 22. The least of each, on any ground it may stand on: ink 9.9, quiet 5.0, accent 5.5, red 4.6, green 5.0, `on` 7.1. A card on its page: 1.1.

## 2. Pictures

A drawing is **printed in the look's own two colors**. Its dark half is one color of the look and its light half another, with the drawing itself as the mask. No second file, no blend, nothing over the words.

| | Dark, True black, Candlelight | The other dark looks | The light looks |
|---|---|---|---|
| A drawing (Today, a tile) | The file as it is | Dark half: the page (a tile: 0.7 page, 0.3 black). Light half: ink. One sheet | Dark half: ink. Light half: what it stands on, page or card. Two sheets, which lift its light (the evening on Today: three) |
| Where it ends | In the page, as now | In the page | In the page, at its foot, and on Today under the bar too |
| Its words | Ink and quiet, on the picture's dark foot | The same | Ink and quiet, on the pale ground it melts into |
| An icon, a painting, a photograph, a cover | As it is, in every look: never toned, never washed, never written on | | |

```css
.print { background: shade, lit, var(--sheet);         /* the two colors, each an even layer, over the drawing */
  background-blend-mode: screen, multiply, normal }    /* as inks. In a light look the drawing lies there twice */
```

- The `<img>` stays in the page, unseen: it loads the file and says when it has come. Inks, and not the drawing as a mask as it was first built: each mask was drawn apart, and Discover opened later on a slow phone. The picture is the same to the eye, and an old WebView can do it too.
- A feast's icon on Today is an icon: never printed.
- **Discover's drawings had too little light (N26, his Yes):** in Dark, True black and Candlelight a tile's drawing is laid on itself once more at 0.75 (`screens/discover-lighter.webp`). No new file. Black stays black.
- In a light look Today's picture begins under the bar and is shorter by the bar, so the day stands at the same height in every look. The sky melts over the first 31% of the morning, 46% of the evening.

## 3. A look's sign

He asked for the shadow at the foot to go, not for the flowers or the garland (December 29). The shadow was there so that words could pass under them. So the picture stands **in the flow** now, whole, where no word can lie under it: at the end of each tab's page (Today, Bible, Discover, Prayers, You), at a chapter's head under its name as today, and in the look's own tile. Nothing of a look is taken away (`screens/todays-end.webp`). The page itself is one even color.

| Look | Its sign | How it stands at a page's end |
|---|---|---|
| Roses, Lavender, Olive | The flower, whole: the quote pictures' plates, cut again so that no leaf ends in a straight line (`screens/flowers.mjs`) | Free, centred, 140 high (Lavender 168), 32 over the bar |
| Forest | The fir's cone on its twig, cut again and whole (`screens/fir.mjs`) | Free, 150 high |
| Linen | The stitched ornament | Free, 52 high |
| 2026 Christmas, Mosaic, Stone, Damask | The garland, the wall, the blocks, the weave | On the tab bar, as wide as the screen |
| Dawn | The first light, a gradient and no file | On the tab bar, 220 high |
| Incense, Holy Mountain | The smoke, the lit monastery | 200 and 220 high, melting into the page on every side |
| Night sky | Its stars, behind the page as now | None at the end |
| Dark, Light, True black, Candlelight, Monastery, Councils, Cappadocian, Jordan, Blush | None: their color is the look | |

## 4. Letters, spaces, corners

| | The values | Where |
|---|---|---|
| Letters, all DM Sans | 34 / 600 | The day's greeting, one on a screen |
| | 28 / 600 | The name of what a page is about |
| | 22 / 600 | A section's name, a card's title, a tile's name |
| | 17, 400 or 600 | Text, a row's name, a full button |
| | 15, 400 or 600 | The second line, a label, a quiet button |
| | 13, 400 or 600 | A caption, the tab bar, a name in a small tile |
| | 19 / 600 | The top bar alone, as now |
| Spaces | Steps 1, 2, 3, 4, 5, 6, 8, 12 of the app's own scale (4.25 each) | The page's side 5. Inside a card 5. Between cards 3. Between sections 8. Under a heading 3 |
| Corners | 10 | A picture or an icon's plate inside a row |
| | 14 | What is pressed: a button, a field, a track, a small tile |
| | 22 | A card, a group of rows, a wide tile |
| | 28 | A sheet, a window |
| | Round | A face, an icon alone, a chip |

- The reader's own face and size are for what is read: Scripture, a prayer, a life, a book. Nothing else.
- Today's first screen keeps its two lines of 16, as he approved it.
- A title's letters stand a hair closer (-0.012em; the greeting -0.03em). Never in Arabic or Urdu, whose letters join.

## 5. The pieces

Flat: a piece is seen by its ground. Nothing has a gradient, a glow or an inner light. Only what floats over a page has a shadow, one for all: `0 8px 32px rgb(0 0 0 / 0.3)`.

| Piece | What it is | Replaces |
|---|---|---|
| Top bar, tab bar | As they are, in the same places, with the hairline they have. Ground: page. Clear over a picture, and they fade. No blur | |
| Heading | 22, and at most one quiet line of 15, 4 under it | 35 kinds |
| Card | `card`, corner 22, step 5 inside | 55 kinds |
| Group | A card of rows, parted by `line`, which begins where the names begin. None after the last | `.theology-tray`, `.set-plate` and the rest |
| Row | 52 high at least, 64 with a second line. A picture or icon, the name 17, the second line 15 quiet, a chevron | 55 kinds |
| Tile | Wide: 11 to 5, corner 22, the name 22 and a line of 15 inside, on its picture's foot. Small: corner 14, its name on a strip of `card` | `DoorTiles`, `.set-mode`, the prayers' tiles |
| The first week's card (his Yes, January 1) | On `card`, its second line `quiet`, its seven marks `line` and `accent`. Its drawing melts into the card in the look's colors | |
| Full button | `accent`, `on`, 52 high, 17 / 600, corner 14. One on a screen | 39 kinds of button |
| Quiet button | `fill`, `ink`, 44 high, 15 / 600, corner 14. In the accent (`ui-on`) it is the one action of a card, a row or a bar, where a full button is too much. Small (`ui-small`), 36 to the eye and 44 to the finger, it stands in a line of words. What takes away for good says so in `red` | |
| Icon button | 44 to the finger, the icon 22 to 24, no plate. Over a picture, a plate of black at 0.5 | 13 kinds |
| Choice | A track of `fill`, 44 high, corner 14; the chosen part is the accent | 18 kinds of switch, choice and tabs |
| Chip | 36 high to the eye, 44 to the finger, round, `fill`. Only to filter what is on the screen | |
| Switch, slider, check | On: the accent, with an `on` knob. Off: `fill`, with a quiet knob | |
| Field | `fill`, 52 high, corner 14. In use: a fine quiet edge and the caret, no ring | 7 kinds |
| Sheet | Corner 28, on the scrim. No blur. **In Dark, True black and Candlelight it stands on `page`, with a fine `line` along its top edge** (his word, January 1: "I kinda liked the darker contrast"). In every other look it stands on `card`. Its rows are a group on the sheet itself, not pills and not a card. What it stands on is a value of the look (`--sheet-on`, `--sheet-edge`, written by `scripts/looks-css.mjs`) | `components/ui/Sheet.tsx`, and 31 by hand |
| Handle | 36 by 4, round, `line`: the one mark that a sheet is pulled | 12 by hand |
| Window | What floats in the middle of a wide screen, or under the button that opens it: as a sheet, corner 28 (22 for a panel under its button), a fine `line` all round, and the one shadow | 9 by hand |
| List of things to do | Under its button: `card`, corner 14, a fine `line`, the one shadow, rows of 44 in 15 | 6 by hand |

**What the pages still to come need from them.** The story is drawn, the rest is not yet.

| The note | What carries it |
|---|---|
| The day told in cards (N33) | A **story**: the whole screen, one card at a time, dark on every palette as Now playing is: black on Dark and in the light looks, `page` in the others. Thin tracks at the top, those seen in `accent`, those to come in `ink` at 38%. The icon whole and framed on the first card and the last, its words under it and never over it. Between them a **scene** from the shelf (`today/scenes/`): an old photograph from the top of the screen down to the words, where it falls into the dark, its place and year at the foot, 13 `quiet`. The words begin on one line on every card: 28 and 22. One quotation alone has no picture, 34. A tap goes on, a tap at the start side goes back, a cross closes. Drawn: `today/story.webp` |
| The rest of Today (N34), Prayers (N25) | Heading, tile, group, row: four kinds of card become one. No word runs over an icon, Christ's face least of all |
| A book's reviews (N24), a post (N44) | A card: a round face of 40, the name 17 / 600, the day 15 quiet, the words 17, its actions as icon buttons. What a reader gives a book, stars or a gentler word, is his to choose; if stars, `ink` and `line` |
| Pray together, Talk together, and the filter (N44) | A choice, and chips |
| Settings (N10, N11, N40) | One page of groups of rows, with the switch, the slider and the choice. The looks as small pages. A page of its own only for the account, Your space and the downloads; Security is one list, and each form is a sheet. No glow, no card inside a card. Built |
| Widgets (N71) | The same values from `lib/looks/roles.json`: a widget cannot read the stylesheet |

## 6. A press, and how things move

| What | How |
|---|---|
| A press | The ground goes one step at once (90 ms). A card, a tile and a button also draw in to 0.98. A row never moves. No grey box (N19) |
| A change of state | 200 ms, `--ease-house` |
| A sheet, a page coming in | 320 and 260 ms, the same curve. A page arrives whole (`.claude/rules/design.md`, "Motion") |
| A look is chosen | The whole app changes at once, in one step |
| What moves | Only position and opacity. Never a blur, a shadow or a height while a finger is on it |

## 7. For every reader

| | The rule |
|---|---|
| Large letters | Every height is a least height, every name may take a second and a third line, nothing ends in dots but the top bar. From 130% up, two things side by side stand one under the other |
| Strong contrast (`prefers-contrast: more`) | `quiet` becomes `ink`, `line` becomes `quiet`. Nothing else changes |
| Right to left | Start and end, never left and right. A chevron and an arrow turn; a picture, a sign and a player do not |
| Less motion (`data-motion="reduce"`, as now) | Everything stands at its end at once. A press answers by its ground alone |
| A screen reader | A piece is a true button or link with the words that are seen. Chosen is said (`aria-pressed`, `aria-current`). A drawing and a sign are silent. An icon says whose it is |
| The keyboard | Its ring stays: 2 px of `accent`, 2 off |
| An old iPhone (iOS 15) | It mixes no colors. So whatever is drawn with `color-mix` is drawn plainly first, and with its full curve inside `@supports (color: color-mix(in srgb, red, blue))`. It reads the JPEG beside each AVIF. `checks/old.mjs` shows a screen as it stands there |

## 8. What leaves the app

- **About 650 KB of pictures,** kept in the Vault: the five pages' pictures (`public/themes/*-room.webp`) and the three heads (`rose-head`, `lavender-head`, `olive-head`), since the same flowers are in the app already, whole, as the quote pictures' plates (`public/share/flowers/`); and `forest.webp`, for a lighter one.
- The picture over the foot, the empty room it needed under each page, the fade behind the reader's bar (`.pill-fade`), the 118 glows, the blur behind a sheet (`lib/ui/useDraggableSheet.ts`), Lora in the app's titles.
- The rules of the stylesheet that name a look, in groups by what each was for (`build.md`). Each is read before it goes, so that nothing he asked for in one look is lost.

## 9. In what order it is built

`build.md`: six steps, each one commit that leaves the app whole, with what proves it.

## 10. What he keeps

Today's first screen whole in Dark, and its cards under the readings. Discover's wide pictures with the name inside. The bottom bar and its five icons. The prayer's own screen in black. No glow.

## 11. The risks

| The risk | What holds it |
|---|---|
| The whole app changes color in one day | One commit, so it can be put back whole. Part 1's walk is taken again on every screen before a build goes to him |
| A reader who chose a look for its flowers meets them at the page's end and a chapter's head, and no more over every screen | He sees it before he says yes |
| A new piece is written by hand again | The test that refuses a color or a share of one in a file |
| A printed drawing is more work for an older phone | Measured beside today's app. The processor slowed six times: Today and Discover scroll as evenly as now. Painting and opening the pictures take the same work as today (`README.md`) |
