# The order for the builder

Ven said Yes to all of it on his page, January 1, 2027, 15:55 UTC: the system, the flowers at each page's end, Discover's light (N26). One chat builds it, once, for the whole app.

- `system.md` says what is right. `lib/looks/roles.json` holds the values. `screens/system.patch` is the drawing as code, on `d1b814fc9`: copy from it.
- **His yes covers** the colors, the pictures, the signs, the titles and the pieces, with the same words in the same order on every page.
- **It does not cover a page drawn anew.** Where a piece would need a new layout, the place stays as it is and goes into `left.md` here, for its own drawing and his yes.

## Before the first line

1. `node checks/named.mjs`: the 467 rules that name a look, in groups, each with its line as it stands that day. Every tool in `checks/` says at its top how it is called.
2. The app as it is, exported once and kept: the "before" of every check (`APP_OUT`).
3. Its pictures: `REDUCE=1 node checks/shoot.mjs before all every` (13 screens in 22 looks), and the website's front page from a website build, `node checks/front.mjs before http://localhost:3000`. Tried on the live page: two takes are the same, to the pixel, at all four widths.

## The files

| File | What it holds |
|---|---|
| `lib/looks/roles.json` | The values of the 22 looks. The one place a color is written |
| `app/looks.css` | Written from it by `node scripts/looks-css.mjs`, never by hand: each look's block, its sign, and the ten names for Tailwind (`bg-page`, `text-quiet`, `border-line`) |
| `app/pieces.css` | By hand, from `system-pieces.css`. Laid after `globals.css` in `app/layout.tsx`, as in the patch |
| `components/ui/` | The pieces |

`app/globals.css` gets one line at its top, `@import "./looks.css";`, and after that it only loses rules. Tried: Tailwind makes the ten names from there, and `@layer utilities` in a file of its own works. So the builder and the chat of the fixes (N38, N19) never write in the same place.

## The steps. Each leaves the app whole, and each is one commit, so each can be taken back

**1. The colors, by their job. Nothing changes to the eye.**
- The files above, and their test: `checks/prove.mjs` on `app/looks.css`; every look of `lib/reader/readingModes.ts` has its block; the file is what the script writes.
- Names that are taken move first. `--color-ink`, `--color-line` and `--color-accent` are an old light kit's (`globals.css`, `@theme`): `Button`, `ProgressBar`, `DesktopInstallCTA`, and the commentary's mark in `VerseRow` and `DownloadedVerse`, which is a red. `Badge`, `Card` and `Divider` have no user and go. `--line` counts words in `.page-open-words` and stands in `marketing/front/path/path.css`; `--fill` in `ProductVideo` and `PictureSheet`; `--quiet` in `components/page/frame.css`; `--melt` in the week's card.
- **Proof:** `same.mjs`, 0 pixels on every picture of the walk.

**2. The old names stand on the roles: the whole app changes color.**
- Parts 1, 2, 3 and 10 of `system-pieces.css`. The class names stay in their 735 files; they change page by page, later.
- The two voices go in `@layer utilities`, without `!important`. Laid loose, as in the drawing, they win over `hover:text-paper` (385 places) on a computer.
- **Kept out by name:** the admin panel (`.adm`), and the website's front page with its bar and foot (one mark round its block in `app/page.tsx`). Both keep today's values.
- Two looks' own lines change in the 21 catalogs: Roses ("Cream paper and Redouté's roses") and Blush ("a bloom of rose low on the page").
- **Goes:** groups A, B and C, and the 42 class names in 18 components that name a look (`[html[data-reading-mode=parchment]_&]:`).
- **Found while building, and done here** (each is the smallest change that keeps what he was shown):
  - The chosen row of a list (`bg-gold/15`) is the look's **fill**: the accent at 15 left the line under a name at 4.3 to 4.5:1 in six looks. A share of the accent in words is the accent whole.
  - Settings' own quiet words took their color by hand in five places. They are the quiet.
  - A look's small page (`.set-mode-page`) wears the look (`data-tile`), so its 21 colors by hand go here, not in step 3.
  - Pro's card is lit a touch less at its head (59 to 55 of 255), so the quiet reads there in every look.
  - A member's card in a look of its own (`.theme-island`) keeps its faint lines at 75 percent: the two voices leave it alone.
  - On a light look the page rises a little more behind the first focus's name (72 to 78 percent).
  - A word that lies on a picture is ink, never the quiet: a saint's web names and lines, the web card's line, the paywall's first line, the florilegium's source, the streak's number in the top bar.
  - Theology's first card loses the grey cast at its head on the light looks: it is a light on Dark and a stain on paper.
  - You's flat cards, Settings' small plates and the rule's nodes were cream by hand in every light look: they are the look's own.
  - The front page and the admin panel keep the one lift they had (42 and 45 drawn at 50).
- **Proof:** `mock` and `seen` on the 13 screens in 22 looks; `same` and `front` for what must not change, below; the walk by eye.

**3. The pictures and the signs.**
- `components/ui/Print.tsx`, `lib/today/firstPaint.ts`, parts 6 to 9 and 11.
- `Print` stands at our own drawings and at nothing else: Today, Discover's doors, the week's card (in the patch), and the Bible's front. **Not** at the heads of the places' pages: they are off at his word of December 24, "no to the top pictures" (`lib/art/art.ts`, `ART_LIVE`). Not on the page that sells Plus, which is dark by design, nor on the front page.
- **The print is laid as inks, not as a mask** (`background-blend-mode`; step 3 measured it). The drawing of January 1 cut the light half out with the drawing as its mask. The result is the same to the eye, a slow phone draws it quicker, and the part for an old WebView (part 11) is not needed: every WebView the app runs on can do it.
- A print takes the very file its picture shows, or a page opens each drawing twice: `avif` where the picture has one (in the patch). On a wide screen Today shows a wider file, and its print takes that one: `screens/wide-pages.patch`, laid on `system.patch`, does it. **Take it:** without it a light look on a page 1024 wide or more shows the drawing as a hard block under the greeting, and with the wide file alone its dark side would stand there. With it an upright tablet keeps the phone's cut in a light look, and from 1024 the wide one comes out of the page on every side, in Arabic too (`screens/wide-pages.webp`, before over after).
- The sign: at the end of Today, Discover, Prayers and You (in the patch) and of the Bible's front; at a chapter's head; in a look's tile, which `ReadingModePages` has in the patch and `EarnedMoment`, `PlusParts` and `plusTry/TryReadingModes` still need.
- **Goes:** groups F, G and H, `.pill-fade`, the blur behind a sheet (`lib/ui/useDraggableSheet.ts`), and nine pictures, which go to the Vault by way of Posts, with their rows in `docs/licensing/THEME_PICTURES.md` and their part of `scripts/theme-pictures.mjs`.
- **Found while building, and done here** (each is the smallest change that keeps what he was shown):
  - **A swatch, not a tile, where four looks stand side by side:** the computer's reader popover (320 wide) and the row on the page that sells Plus. Four tiles left a name 60 px, and half of them were cut. They take Settings' own swatch over its name.
  - **A swatch has its look's sign on it**, small, on its ground. As drawn it was the ground alone, and a dozen looks are pale: the roses, the lavender and the garland were gone from Settings' first row (found on January 1, after step 3 was pushed, and mended by itself).
  - A swatch has no light on it. On paper it has no shadow either, as the small page it replaces had none.
  - **The running line over the reader's pill** ("v 7 of 38, 3 min left") stood on the fade that is gone. It stands on the pill's own card, with the pill's edge, or a verse would show on either side of its words.
  - What lies behind a page is Night sky's stars and the light of a fast on Candlelight, and the rules that let it through a page name those two alone. F and H keep two rules each: a swatch's edge on paper (it goes with the choice, step 5), and that light.
  - The sign does not turn round in Arabic: a flower has no side to read from, and the monastery is a real place.
  - **The Bible's picture melts on all four sides at every width.** As drawn it ran to the page's edges under 1024, and its dark walls stood there as two heavy blocks on paper. Ven has not seen this page drawn: it is on the sheet, with a line of its own.
  - **The website's own pages:** the melting of Today's picture was written for the apps alone, and a phone on the website had a block of the ink with the date on it. It is for both now. The sign stands at the end of the website's Today, and of Discover and Prayers on a computer. The computer's account page is a form, not a tab, and has none.
  - **A band runs on.** The garland, the mosaic, the damask and the stone are as wide as a phone's screen. On a computer that made the garland 960 high, a whole screen of holly. From 480 wide on, a band keeps the height it has there and repeats to both sides; the damask is eight rings wide now, so no seam shows. Holy Mountain's monastery stays within 560 and whole.
  - **The line at a page's end has no width of its own.** Made as wide as the window, it reached past a computer's scrollbar, and the page slid 8 pixels sideways.
  - **A phone on its side:** in a light look Today's picture showed the monk without his head. It shows the strip with his head whole under the bar, and in the evening the church to its cross.
  - **A tenth picture goes:** the Linen's line of stitches (`linen-rule.svg`), drawn by nothing since its top bar lost it. All ten wait in `kept/`, each with its size and source, for Posts to lay in the Vault.
  - Two walks go with the picture at the foot, since it was all they measured: `scripts/scene-check.mjs` and `scripts/last-words-walk.mjs`.
- **Proof:** `mock`, `seen`, `slow` and `paint` beside the first export; strong contrast (`odd.mjs`); the iPhone's engine (`wk.mjs`).

**4. One voice for titles.** Part 4, in `@layer base`. `--font-heading` names the sans. `font-serif` leaves titles and rows, never what is read. Two things to mind, which the drawing has wrong: **`--font-display-serif` keeps its serif**, for it is one of the three faces a reader can choose to read in (`FONT_CLASSES`, `components/reader/ReaderPrefs.tsx`), so its dozen titles change their class and the name stays; and **three quotations wear `font-heading`** and take `font-serif`: `today/SpeakerBand.tsx:117`, `councils/CouncilWords.tsx:62`, `today/SaintWindow.tsx:200`. **Proof:** `mock` at 390, 800 and 1032, in German, Russian and Arabic (`checks/voice.mjs`).

What building it changed in this order, each the smallest change that keeps what he said Yes to:
  - **A fourth quotation:** "Pray without ceasing." on Prayers is Scripture in a title's tag. It stays in the serif.
  - **The two top bars keep the spacing they have** (-0.01em on a tab, -0.005em on a page), since they stay the same to the pixel.
  - **The foot of the website keeps its column names at 700**, no closer: it stands on the front page, which does not move.
  - **The admin keeps its titles at 700**, by a rule of its own.
  - **Out of it, as drawn and approved:** a piece's name in the shop at 500, and two lines of the first opening at 500 and 700.
  - **The checker of mockups read a title's spacing as a fault of direction**: a title is a hair wider in Arabic, where its letters join and are never brought closer. It measures both ways with the letters at their own distance now (`scripts/mock-check.mjs`; its self-test passes).

**5. The pieces, one commit each,** put in everywhere before the next is begun: heading, card, group and row, full and quiet button, icon button, choice, chip, switch and check, field, sheet, tile. Their values are part 9b, and `checks/kit.mjs` shows them on one page (`kit.webp`). **As built:** the card and the group went first, by themselves (5a to 5c); the row and everything that is pressed, chosen or written in went as one (5d), since they stand in the same files and half of them would have left a screen in two ways. **Goes:** E with the card, and with each piece what stands on it of I, J, L, M and N. **Proof:** `mock`, `seen`, a tap on each kind, `census.mjs` (55 kinds of card become one).
- **First of them, the shadows that were drawn for a dark page and lie on paper** (found in step 3; they were so before). The worst is Today's "The Fast" card, and with it every `.theology-tray`: a black band under it in every light look. Then the sheet's head and the reader's pill. A card has no shadow; what floats has the one shadow of `system.md`. `checks/shadows.mjs all` lists them (4 kinds on the 13 screens) and ends at none.

**6. What is left.** O, the old names, the marks of step 2. Then the test that refuses a color or a share of one by hand: it begins with the list as it is (a share in 735 files, a color in 124) and only gets shorter. In the end `named.mjs` shows D and K alone.

   **Changed, January 2.** Two kinds stay beside D and K. A rule that answers for every light look at once (`data-reading-mode="parchment"`, which each light look wears) is not a look by name: it stays where a picture is cut otherwise under a solid bar. And Night sky's own stars. What is left besides stands on pages that other sections draw anew (`../all-in.md`): it goes when each of them has landed. **Done, January 2**: `built.md`, "The last pass".

## What goes, and what it was for

Read a group before you take it out: `named.mjs --list L` prints each rule with the note over it, and his words stand in some. What he asked for in one look is kept, or goes into `left.md`.

| Group | Rules | What it was for | Step |
|---|---|---|---|
| A | 24 | Each look's own values | 2 |
| B, C | 29, 34 | A share of the ink was too pale on some ground, in words and in a field's example, and was put right look by look | 2 |
| D | 30 | The calendar's feasts and fasts | Stays, for the calendar's own drawing |
| E | 35 | A card was a gradient for Dark, so each light look needed its own | 5 |
| F | 30 | A look's small page, drawn by hand for each | 3 |
| G | 9 | The mark under a chapter's name stays, from the clean plates. The Linen's stitch leaves the top bar | 3 |
| H | 20 | The picture at the foot, the shadow that let words pass under it, and the empty room it took | 3 |
| I | 23 | The prayer's own screen: its words put right. Its grounds stay (below) | 5 |
| J | 21 | The words that are sung | 5 |
| K | 17 | A reader's highlights, the colors of members' names, the phone's own fields | Stays |
| L | 108 | Glows and shadows, drawn for Dark and taken away on paper | 3, 5 |
| M, N | 34, 34 | A ground or a word typed by hand for paper | 5 |
| O | 19 | An edge, a size, an opacity for one look | 6 |

## What must look exactly as before

| What | Held by |
|---|---|
| Today's first screen, the top bar and the tab bar in Dark, True black and Candlelight | `same.mjs` on `shoot.mjs` and `hours.mjs`, in `0,0,434,760` and `0,860,434,104`: morning, evening, January 6 (there to 670, where its cards begin), Arabic, letters a third larger. The drawing does it, to the pixel |
| Icons, paintings, photographs, covers | Never printed. A test: `Print` is only given a file of `public/art/` or `public/today/` |
| What is read: its letters, size and spaces | `lib/reader/` is not touched |
| The prayer's own screen: pure black in Dark and True black, each other look's own ground, no picture (`docs/plans/v2.1/prayer-screen/README.md`) | `same.mjs` in Dark |
| The website's front page | `front.mjs` at 434, 834, 1280 and 1920, with no look and with Roses: 0 |
| The widgets, the emails, the pictures readers share | No file in `android/`, `ios/`, `lib/email/`, `lib/share/`. The quote pictures with flowers get the clean plates: look at one of each |
| 2026 Christmas: snow, fir, red | His three, not to the pixel: the snow is a hair deeper (`#f1f4f6`, it was `#f8fafc`), so a white card is seen on it. The garland, the tab's red and the season's shelf stay |

## What nobody has looked at yet

The drawing was seen on three screens, at his phone's size.
- **An iPhone.** The print works in the iPhone's engine as Ubuntu builds it, in Dark, Light, Roses and 2026 Christmas (`wk.mjs`, `screens/iphone-engine.webp`). That is not Apple's, and not a phone: Ven's own iPhone is the last word.
- **A tablet and a computer:** the website wears the same css at 834, 1280 and 1920.
- **Every other screen.** `PAGES` in `checks/screens.mjs` has 62 addresses; `mock.mjs` and `seen.mjs` take any address.
- **The largest letters** on those screens, Arabic, and an old WebView on a real phone.

## The tests that change with it

On the drawing 15 of some 20,150 fail, in five files. Each holds a thing his yes changes, so each is rewritten in the step of that thing, and none is skipped: `doorGrid`, `themePictures`, `readingModeGallery`, `round12`, `wordsOnPicturesMends`. More will speak as the old rules leave: about 57 test files read them.

## What it gives back

| | |
|---|---|
| Nine pictures leave and one of 42 KB comes | About 655 KB of the package |
| The rules that name a look, and the shares of a color | The stylesheet goes from 746 KB to about 560 on a phone, from 113 to about 97 KB in the package |
| What the system brings | 33 KB on a phone, under 6 KB in the package |

**The risk:** the whole app changes color in one day. Step 2 is one commit, it can be put back whole, and no build goes to Ven before the walk is taken again. No address, no file the apps in readers' hands stream, no table and no API changes (`scripts/apps-compat.mjs`).
