# What is built

One part for each step of `build.md`: its commit, its proof, and what was not looked at. The newest is last.

## Step 1. Every look as eleven colors, each with one job

**Commit:** `fd3f70b4` (the step), `5b2a372f` (with the branch as it stood). January 1, 2027.

**What stands now**

- `lib/looks/roles.json`: the 22 looks. The one place a color is written. `scripts/looks-css.mjs` writes `app/looks.css` from it, and the test refuses a file written by hand.
- `app/pieces.css`: the pieces by name (`ui-row`, `ui-card`, `ui-full`), worn by nothing yet.
- The app's older names that stood in the way of the eleven have moved aside (`--color-old-*`, `--filled`, `--nth`, `--row`, `--second`).
- `Badge`, `Card` and `Divider` are gone. Nothing used them.

**Nothing changes to the eye.** That is the step's whole proof:

| Looked at | Result |
|---|---|
| 294 pictures of the app in every look, before and after (`checks/shoot.mjs`, `same.mjs`) | The same. 17 to 53 pixels differ at the rim of the picture on You, as they do between two takes of the *before* |
| The website's front page, 4 widths, no look and Roses (`front.mjs`) | 8 of 8 the same |
| `prove.mjs` on `app/looks.css` | Every pair of colors holds in every look |
| Types, lint | 0 errors |
| The whole unit suite | 20,209 passed, 0 failed, 10 skipped as before |
| The app's export, the website's build | Both pass |
| `scripts/apps-compat.mjs` | The website still serves the store builds, 1.9 and 2.0 |

**Not looked at:** a phone. The commits of other chats that came in with the last merge were run through the push guard (types, lint, the tests near them), not through a new export.

## Step 2. One look on every page, and two voices for words

**Commit:** `501c19396` (the step), `8c7ea6c59` (with the branch as it stood). January 1, 2027.

**What stands now**

- A page, a card, a line and a word take their color from `app/looks.css` and from nowhere else, in all 22 looks. The older names (`--color-night`, `--color-paper` and the rest) point at the eleven.
- Words have two voices, ink and quiet, in place of a dozen shares of the ink. A word that lies on a picture is ink.
- The shadow at the foot of Dark's pages and the pictures behind the light looks are gone. The bars stand on the page's own color, and nothing is blurred behind them.
- Groups B and C of `build.md` are empty, and A holds one rule (the phone's own color scheme). What was found on the way is under "Found while building, and done here" in `build.md`; what waits for a drawing is in `left.md`.

**How it was proved**

| Looked at | Result |
|---|---|
| Every word on the 13 screens, and on 29 more addresses, in 22 looks (`checks/seen.mjs`: the word's own pixels beside the ground it stands on) | Every word holds its 4.5:1, but for three things that were so before: the words in the fade behind the floating buttons (step 3 takes the fade away), the two places in `left.md`, and Candlelight's "Prayers" in the top bar, 4.14, a bar that must not change |
| `checks/mock.mjs` on 12 of the 13 screens in 22 looks | 0 faults on eleven. Community has two that it had before and that are not about color: its profile button is 36px where 44 is asked, and "Start a discussion" keeps its words at the left in Arabic. Both wait for step 5, where those pieces are made once |
| Today's first screen and its two bars in Dark, True black and Candlelight, morning, evening, January 6, Arabic and large letters (`same.mjs`) | 11 of 11 the same, to the pixel |
| The website's front page, 4 widths, no look and Roses (`front.mjs`) | 8 of 8 the same. One section turns as the page goes down and was caught mid-turn in one picture; taken again, it is the same |
| By eye: Today, Discover, You, Settings, Community, Plus; 600 to 1920 wide, a phone on its side, Arabic, letters a third larger (`checks/wide.mjs`, new) | Nothing cut, nothing over anything |
| Types, lint | 0 errors |
| The whole unit suite, at `70a94cc63` | 20,177 passed, 0 failed, 10 skipped as before |
| The app's export, the website's build | Both pass |
| `scripts/apps-compat.mjs` | The website still serves the store builds, 1.9 and 2.0 |

**Tests:** the ones that held a look's own share of the ink now hold the two voices, through one helper (`lib/looks/__tests__/asWorn.ts`) that reads a look as a page wears it. `premiumPlanCardEarned.test.ts` went with the one rule it held.

**Not looked at:** a phone. `checks/mock.mjs` on the Reading mode page: its rows of small Bible pages did not finish in a quarter of an hour, and step 3 draws them another way, so it is measured then (`seen.mjs` did read its words in all 22). The first week's card as another chat changed it in the last merge went through its own tests and the push guard, not through a new export.

**Mended on January 1, in a commit of its own: this step cut the top of every icon on a phone.** The rule that laid the page's own color on both bars also caught the bar that should lie clear over a picture until the reader scrolls. On a saint's page, a chant's, a plan's, a theology page and a collection, in every look, a band of the page's color stood over the picture: St John Chrysostom lost the top of his head. The claim above, "nothing over anything", was wrong: no check looked at those pages' tops. `checks/bars.mjs` does now, on all 62 pages, and `clearBar.test.ts` holds the rule. In the same commit the room beside a theology page's icon stands on the page's color, not the card's: it was a cold grey in the light looks.

## Step 3. The pictures, and a look's sign

**Commit:** 6bb8f656f, and the merge 6f58f9e91 that it was proved on. January 1, 2027.

**What stands now**

- **The flowers stand whole at the end of the page**, in the flow, after the last card: Today, Discover, Prayers, You and the Bible's front, in the apps and on the website. The same sign is under a chapter's name and on the look's tile. Nothing lies under it or over it.
- **Our own drawings are printed in the look's two colors** in every look with a hue: Today, Discover's doors, the Bible's front, the first week's card. An icon, a painting and a book's cover are never printed. The two colors lie over the drawing as inks (`background-blend-mode`), so an old WebView can do it too.
- **A look is picked from tiles that are pieces of its own page**, in Settings, the reader's sheet, the Plus sheet and the moment one is earned.
- The fade at the foot of a page, the room kept for it, and the blur behind a sheet are gone.
- Groups G of `build.md` is empty; F and H keep two rules each, named there. About 1,400 lines fewer than before.
- **Ten pictures left the app** (700 KB) and wait in `kept/`, each with its size and its source, for the Vault by way of Posts. One came: Forest's cone, 42 KB.

**Found by looking, and mended before the commit**

| Where | What was wrong |
|---|---|
| The website's Today on a phone, in a light look | The picture ended as a dark block with the date on it. The melting was written for the apps alone |
| Today on a phone on its side, in a light look | The monk without his head |
| The Bible's front from 600 to 1023 wide, on paper | The picture's dark walls stood as two blocks at the page's edges |
| The line over the reader's pill ("v 7 of 38") | It stood on the fade that is gone, and the verse showed round its words. It has the pill's own card |
| The website's Today, and Discover and Prayers on a computer | No flowers at the end |
| 2026 Christmas, Mosaic, Damask, Stone on a wide screen | The garland was as wide as the screen and so a whole screen high. From 480 wide on, a band runs on at the height it has there |
| Holy Mountain on a wide screen | The monastery's tower cut off. It stays within 560 and whole |
| Any page with the line at its end, on a computer with a scrollbar | It slid 8 pixels sideways. The line has no width of its own now |
| Discover in every look, on a slow phone | It opened later than before: 26 frames lost against 12. Each drawing was cut out as a mask of its own. Laid as inks it is the same picture (27 screens side by side: a third of one step of 255 apart) and as quick as before |
| Damask | Its rings did not meet where the band repeats. The drawing is eight rings wide |

**How it was proved**

| Looked at | Result |
|---|---|
| Types, lint, the whole unit suite on the commit's own tree | 0 errors, 0 findings, 20,273 passed, 10 skipped as before, none failed |
| The app's export and the website's build, one after the other | Both build |
| Today's first screen and its two bars in the grey looks: morning, evening, January 6, Arabic, large letters (`same.mjs`) | 11 of 11 the same, to the pixel |
| The website's front page, 4 widths, no look and Roses (`front.mjs`) | 8 of 8 the same |
| Every word on the 13 screens and on 30 more addresses, in 22 looks (`checks/seen.mjs`) | The words in the fade are gone with the fade: 176 weak ones on a psalm, the prayers and the rope are 0. What is left was so before: three books' covers and Candlelight's "Prayers" in the top bar, both in `left.md`. One verse number counted low because the bar cuts it in half at that scroll |
| `checks/mock.mjs` on 13 screens in 22 looks, the Reading mode page for the first time | 0 faults on twelve. Community has its two old ones, which wait for step 5 |
| By eye: the end of Today, Prayers, You and the Bible in 8 looks; the tiles in Settings, the reader's sheet, the Plus sheet, its preview in German at 360, and the earned moment; Today and the Bible at 600 to 1920 and on four phones on their side, morning and evening, in Arabic; the website's Today at 12 sizes | The nine above, mended. Nothing else cut, and nothing over a face |
| The four plates the quote pictures use, before beside now | The same to the eye: specks of the scan are gone |
| A page that slides sideways, on the website at 1280 with a scrollbar | None of five |
| The apps in readers' hands (`scripts/apps-compat.mjs`) | The website at this commit still serves them all |
| A slow phone, the processor six times slower, in Roses, before and now turn about, six times (`scripts/slow-phone.mjs`) | Discover opens with 14 frames lost against 14, in 595 ms against 569. Today 19 against 16, in 700 against 649: inside the scatter of single runs (15 to 29). Scrolling loses 3 against 1, and 4 against 3, of about 145. The Bible's front was measured with the mask only: 6 against 5 |
| The iPhone's engine, as Ubuntu builds it (`checks/wk.mjs`): Today, Discover and the Bible's front in Dark, Light, Roses and 2026 Christmas | The print and the melting are whole in all twelve |
| Strong contrast (`checks/odd.mjs`): the same three in Roses and Dark | Whole. The Bible's front keeps its second words quiet there, where Today's turn full: it was so before, and goes with step 5 |

**Mended the same evening, in a commit of its own:** the small tiles in Settings' first row, the computer's reader and the page that sells Plus had lost their look's sign. They have it again.

**Known, and not of this step**

- A shadow drawn for a dark page still lies on paper under Today's "The Fast" card, the sheet's head and the reader's pill. It was so before. It is the first thing of step 5, in `build.md`.
- On a very busy or slow phone, a reader with Plus can see the "Plus" button in the top bar on the first opening, and their look falls back to Dark with it: the app waits 3 seconds for the answer and then does not ask again until the next page. The same in the build from before the one design. Told to the Overseer.

**Not looked at:** a phone, and Apple's own build of the iPhone's engine. The glow round the "Listen" button is as it was and goes in step 5.

## Step 4. One voice for titles

**Commit:** `4759f4d2d`. January 1, 2027.

**The sheet:** `step4.webp`, four pages in Light, before above and now below. The icons' tops are step 2's mend.

**What stands now**

- **A page's name, a section's, a card's and a row's are the app's sans at 600**, its letters a hair closer (-0.012em), by one rule in `app/pieces.css`, "One voice for titles". Never closer in Arabic or Urdu. The two top bars' names stay as they were drawn, to the pixel.
- **The serif is for what is read**: Scripture, a prayer, a life, a book, a Father's words, and the covers of books.
- The rule stands in the base layer, so a class beside a title has the last word again. The old one stood outside the layers and beat every class. Nineteen screens wore a mark to get out from under it, and nine labels a style by hand: all gone.
- A title carries no face, no weight and no closeness of its own in 308 files. `lib/ui/__tests__/titles.test.ts` refuses a new one.

**Kept in the serif, each for its reason**

| Where | Why |
|---|---|
| "Pray without ceasing." on Prayers | It is Scripture. The fourth quotation that wore a title's class; `build.md` named three |
| The speaker's words on Today, a council's words, the words in a saint's window | Quotations |
| The ornate face in the reader's settings | One of the three a reader can choose to read in |
| Books' and studies' covers, the EIKON seal, a page in the reader's journal | A picture, or the face its writer chose |
| The admin, and the column names at the website's foot | They keep 700: the two places the design leaves alone |

**How it was proved**

| What | Result |
|---|---|
| Every page and the open sheets at 390, 800 and 1032, in German, Russian and Arabic (`checks/voice.mjs`, new: 558 screens) | No title cut, none over its neighbour, none out of place. What it found stands in 25 screens and was so before this step, but for one: the German date on "Prayers for today" is 1.6 px wider when the checker sets German from right to left, which no reader sees |
| Today's first screen and its two bars in Dark, True black and Candlelight, morning, evening, January 6, Arabic and large letters (`same.mjs`) | 20 of 20 the same, to the pixel. The bar's name had grown a pixel in the making, and that was mended first |
| The website's front page, 4 widths, no look and Roses (`front.mjs`) | 8 of 8 the same. The foot's column names had grown lighter in the making, and keep their 700 |
| The top of all 62 pages (`checks/bars.mjs`, new) | As before the work began. This is how step 2's fault was found (above) |
| By eye: 12 screens in Light and in Roses beside the export before; Today, Discover, Prayers, Saints, History and Settings at 600, 768, 834, 1280, 1920, a phone on its side, Arabic, and German with letters half as large again | Titles whole, one hand on every screen |
| Types, lint | 0 errors |
| The whole unit suite, on the tree that was pushed | 20,416 passed, 0 failed, 10 skipped as before |
| The app's export, the website's build | Both pass |
| `scripts/apps-compat.mjs` | The website still serves the store builds |

**Known, and not of this step**

- The sizes of titles (34, 28, 22, 17) are step 5's, with the heading.
- "The Fast" has a dark card on a light page. It goes with the card, in step 5.
- A piece's name in the shop stays at 500, and two lines of the first opening at 500 and 700, as they were drawn and approved.

**Not looked at:** a phone.

## Step 5. The pieces

### 5a. Flat

What lies on a page is seen by its ground: no shadow, no glow, no light inside it. What floats over a page (a sheet, a menu, a pill over the words, the player, a note that comes and goes) has one shadow, `--shadow-float`, the same in every look.

| What went | How many |
|---|---|
| Rules in `app/globals.css` left with nothing in them | about 95 |
| Shadows and glows in the components | 73 classes in 104 files |
| Names of shadows | Seven became one |
| Glows (`checks/glows.mjs`) | 118 before. The 29 it still counts are not glows of a page: the soft edge that keeps a word readable over a picture, the sung words, the opening's cross and the Plus mark |

`lib/looks/__tests__/flat.test.ts` refuses a second shadow, a glow and a light inside, in the stylesheets and in the components. A line round a thing is an edge, and stays.

**Stays as it was:** the readers' own profile looks and medals, the gift and its box, the shop's box, the first opening, the page that sells Plus, the Plus mark in the top bar (the bar does not move by a pixel), and the words of a chant as they are sung (`left.md`).


| Proof | |
|---|---|
| `shadows.mjs pages` and `all`, in Light | 0 kinds of shadow on 62 pages and 13 screens |
| `same.mjs` on Today in the three grey looks, by day, by evening, on a feast, in Arabic, with letters a third larger | 20 of 20 the same |
| `bars.mjs` | 62 tops, 8 differ by 0.3% at most: the hair in the chevron, as before |
| `front.mjs`, with no look and with Roses | The same but for one faint light under the opening's arrow, 5 of 255 at most, which the front page keeps by its own class again |
| The unit suite | 20,419 passed, and two spoke: a council's Father held a glow (rewritten), and a highlight in the journal had lost the 3 px it reaches past its words (put back: it is ink and no shadow) |

### 5b. The letters

Seven sizes in all: 34 the greeting, 28 a page's name, 22 the name of a section, a card and a tile, 17 text and a row's name, 15 a second line and a label, 13 a caption, 19 the top bar. The classes keep their old names (`text-title`, `text-title-sm`, `text-body`, `text-ui`, `text-detail`, `text-caption`, `text-eyebrow`) and take the new measures; the old names go in step 6.

**Stays as it was:** the head of a Bible's chapter and of a Father's work keep 40, and 44 on a wide screen: they are the title page of a book, and Ven was not shown them smaller (`left.md`).

| Proof | |
|---|---|
| `voice.mjs`, 558 screens: 62 pages in Light, Dark and Roses, in English, German, Russian and Arabic | Two new faults, both mended with the row (5d): a letter on a plate at 4.23:1, and a name in Russian cut in the Saints' tiles |
| `same.mjs` | The same, 20 of 20 |

### 5c. The card, and the group of rows

One card (`.ui-card`) and one tray of rows (`.ui-group`), on the color `card`, corner 22, nothing else on them. Out of the stylesheet: the glass and the gradient cards (`lm-card`, `lm-feature`, `lm-violet`, `lm-gold`), `you-flat`, `theology-tray`, `shop-raise`, `set-panel`, the rules drawn between rows by hand, the light behind Discover's page and the sheen on its tiles; in the components `CARD_BG` and `BOOK_BG`, each a gradient under another name. A card inside a card is a step of `fill`, corner 14.

| Proof | |
|---|---|
| `same.mjs` | 20 of 20 the same |
| `bars.mjs` | 62 tops, 8 differ by 0.3% at most (the sign-in page 1.3%: its name is a step smaller) |
| `shadows.mjs pages` and `all`, in Light | 0 on 62 pages and 13 screens |
| By eye at 434: Today, Prayers, Theology, You, Settings, the shop, Discover, Community, a council, the reader's sheet, Plus, Saints, History, in Dark, Light and Roses | One card on every one of them |
| `front.mjs`, with no look and with Roses | The same, 8 of 8 |
| Types, lint | 0 errors |
| The whole unit suite | 20,445 passed; seven named the old cards and were rewritten to hold the new one, and pass |
| The app's export, the website's build, `scripts/apps-compat.mjs` | All pass |

**Not looked at:** a phone. The wide screens and the largest letters are looked at with the last piece, since the rows and the buttons on these cards change next.

### 5d. The rows, and everything that is pressed, chosen or written in

One commit, and not one for each piece: they stand in the same files, so a commit of one alone would leave half a screen in each way. It can be taken back whole.

| The piece | What it took the place of |
|---|---|
| **Row** (`.ui-row`) | The app's rows drawn by hand. 52 high at least, 64 with a second line, the name 17, the line 15. The line between two rows begins where the words do |
| **Full button** (`.ui-full`) | The white, gold, black and green ones, the round ends, the lit edges (`shop-btn-lit`, `pn-lit-btn` and the rest) |
| **Quiet button** (`.ui-quiet`) | The bordered ones. In the accent (`.ui-on`) it is the one action of a card; small (`.ui-small`) it stands in a line of words; what takes away for good is in `red` |
| **Icon button** (`.ui-icon`) | 44 to the finger, no plate. Over a picture (`data-over`) a plate of black at 0.5 |
| **Choice** (`.ui-choice`) | The tracks, tabs and pills of two to four: New and Old, Monthly and Yearly, a saint's Life, Writings and Web, the reading face. `components/ui/doors.ts` is gone with them |
| **Chip** (`.ui-chip`) | The round filters |
| **Switch, check** (`.ui-switch`, `.ui-check`) | The switches by hand |
| **Field** (`.ui-field`) | The boxes one writes in. In use, a fine quiet edge and the caret |
| **Sheet, window, list, handle** (`.ui-sheet`, `.ui-window`, `.ui-menu`, `.ui-handle`) | The sheets and the floating panels by hand, each with its own ground, edge and shadow |

- **What a sheet stands on is a value of the look** (`--sheet-on`, `--sheet-edge`, written by `scripts/looks-css.mjs`): the page's own color with its fine line on top in Dark, True black and Candlelight (his word, January 1), the card in the other looks. Every pair of it is held by `lib/looks/__tests__/looks.test.ts`.
- **Note 14, on You:** the grey square behind each round badge in the light looks was the shade under the medal, drawn for a dark page. It is gone in every look, and the medal is as it was.
- **While it works, a button is quiet:** `aria-busy` wears what `disabled` wears.
- **Found by looking, and mended:** a saint's row stood 8 px too far to the left and was cut there; a saint's three doors had lost the track under them; a second line that ended in dots is whole now, and a third line may come; on a tile the shade rises with the phone's letters, so a tall name does not climb out of it.

**Stays as it was** (`left.md`): a word alone that is pressed, the social marks at the website's foot, the catechism's questions, Discord's colors, a small tile's name on its picture, the page that sells Plus (Dark's block by design), the gift, the medals and the shop's box.

| Proof | |
|---|---|
| The whole unit suite | 20,487 pass. 108 files of tests named an old class and hold the piece now; none was skipped |
| Types, lint | 0 errors |
| The app's export, the website's build, `scripts/apps-compat.mjs` | All pass |
| `same.mjs`, Today in the three grey looks by day, by evening, on a feast, in Arabic, with larger letters | 19 of 20 the same; in Candlelight 3 pixels differ by 5 of 255 at most |
| `bars.mjs` | 62 tops, 8 differ by 0.3% at most (the sign-in page 1.3%: its name is a step smaller) |
| `shadows.mjs pages` and `all`, in Light | 0 on 62 pages and 13 screens |
| `front.mjs`, with no look and with Roses | The same, 8 of 8. The bar and the foot of the website keep what they have: a ring round the menu, TikTok's mark, the language |
| `edges.mjs pages`, in Light at 434 | Nothing is cut: 2 things near an edge, a row that scrolls and a name under a picture |
| `sheets.mjs`, new: 25 sheets, windows and lists opened by a true tap, in Light and Dark | It found two lists with a hard line round every row, mended |
| By eye at 434 in Light, Dark and Roses, about 60 screens; five of them at 834, 964 by 434, 1280, in Arabic and with letters half as large again | As described above |

**Not looked at:** a phone, 600, 768, 1024 and 1920 with these pieces, the gifts, the EIKON box, the cart with something in it, a moderator's pages, the tour.

### 5e. Settings whole: notes 10, 11 and 40

| His words | What stands now |
|---|---|
| **10**, "settings page full redesign" | One page of short groups: you, reading, the text, prayers, the calendar, this device, Purify. No raised grey card, no glow on a switch or a slider |
| the empty gap under the reading modes | Gone. The looks stand as small pages in a row, each in its own colors with its name on it, and a tick on the one in use; on a wide screen four across |
| the preview cut off at the bottom | The line of John 1 stands whole at the head of its own group, and the size, the face and the Greek are changed right under it |
| **11**, "some pages are unessecary for an extra page." | Five of the eight are gone: prayers, the calendar, language, data and Purify are on Settings itself. Your account, Your space and Downloads keep a page, since each fills one |
| **40**, "full security design revamp" | One list: email, password, Google, Apple; then the devices, then Community's two lists, then the account's dates. No form stands open: each opens in a sheet when it is asked for. How passwords and sign-in work is untouched |

- **The old addresses still lead there.** `/settings/prayers` and the other four open Settings at their section (`lib/settings/parts.ts`, `MOVED_PARTS`), so a link in an older update, in search or in an email is never lost.
- **Two new pieces:** the slider (`.ui-slider`), and the looks as small pages (`.look-marks`), both in `app/pieces.css`. `app/globals.css` lost the rules of the old ones.
- **Taken along, since they are a step from it:** the Data page behind Delete account (its hidden list stands open now, and both deletions ask in a window), and the sign-in, sign-up and password forms in the look's own colors.
- **Found by looking, and mended:** the drawings made of letters grew with a phone's larger letters and ran into the words; Security was wider than Settings on a tablet; two rows stood 3 px out of line.

| Proof | |
|---|---|
| The whole unit suite | 20,494 passed and 5 named the old page; those five hold the new one now, and the ten folders they stand in were run again: 3,326 pass |
| Types, lint | 0 errors |
| The app's export, the website's build, `scripts/apps-compat.mjs` | All pass |
| `scripts/export-walk.mjs`, parts 28, 73 and 84, in a browser with a finger | Every check passes: the seven groups in their order, the five old addresses, signed in and signed out, the password's sheet, the haptic switch off and on |
| By eye, Settings | All 22 looks at 434; 360, 600, 768, 834, 1024, 1280, 1920, 964 by 434; Arabic; letters half as large again; signed out |
| By eye, Your account and Security | Dark, Light, Roses, Olive, Jordan; 360, 834, 1280, 964 by 434; Arabic; the large letters; the sheets of email, password, blocked and muted readers, language and patron |
| Before and after | `step5-settings.webp` |

**Not looked at:** a phone, an iPhone, a slow phone, an account with no password (it has a form of its own, unchanged in what it does), and the website's Data page on a computer.
**New words, in English for now:** five lines of `securityNew.` (`lib/i18n/waiting/`), which took the place of "Wipes every purify:* entry from localStorage" and its like.

## Step 6. What is left

### 6a. The quiet pages take the eleven names

The pages nobody redraws in this round: the shop, the councils, the saints, the calendar, the fast, the heresies, apologetics, the glossary, topics, the walks, About, the legal pages, the gifts, What's new, sign-in. They were written in shares of white by hand ("paper at 62"), 2,000 and more of them; each is now one of the eleven names, so a new look reaches them without a line of its own.

- **`app/globals.css` lost 15,300 characters**: the rules nothing used, the copies a look no longer needs, and the saints' web's own key, which is the system's choice now. Rules that name a look by hand: 202 before, 158 after, one of them new with Purify Wrapped.
- **The walks and the page frame** (`walk.css`, `frame.css`, `theology-wide.css`) stand on the names too, so "Begin" on a walk is the look's own full button, as everywhere else.
- **The tab bar** has the look's ground and its line, as the tour's has.
- **Found by looking, and mended:** on a computer the month had grown a grey ground under every day, so a feast no longer stood out: a plain day has none now, a feast has the card. The same slip on a council's opposing parties, the EIKON box and the ambassador's figures. Night sky keeps its stars on every page whose ground was renamed.
- **Left as they are:** the website's bar and foot and its front page (`left.md`), and every page another section draws now.

| Proof | |
|---|---|
| By eye, in the app's export | Some 40 pages in Dark and Light at 434; the larger ones also in Roses, Mosaic, Night sky, Olive, Cappadocian, Candlelight and 2026 Christmas; 600, 768, 834, 1024, 1280, 1920, 964 by 434; Arabic; letters half as large again |
| The website's front page, 4 widths, no look and Roses (`front.mjs`) | 8 of 8 the same |
| The least a feast's red reads on its day, in any look | 4.77 to 1 |
| The whole unit suite | 20,715 pass, none fails |
| Types, lint | 0 errors |
| The app's export, the website's build, `scripts/apps-compat.mjs` | All pass |

**Not looked at:** a phone; the shop's own photographs, which this machine cannot fetch; the seller's pages, the cart with something in it and a moderator's pages, which need an account; the other looks beyond those named.

### 6b. The top bar, and what every page shares

The bar over every page, the sheets, the language, the bell, the picture to share, the undo bar; Theology, the Creed, the catechism; the reading plans; sign-in and its sisters; what stands when something failed or the phone is offline; Discord's settings. Each was in shares of white by hand, and is one of the eleven names now.

- **The top bar is the page's own ground with its line**, in every look, where it was a glass of the night at 85 in 100.
- **Words over a picture have one halo**, in the page's own color (`.doctrine-shadow`). It was a black shadow for Dark with four rules to take it off again elsewhere, and where the words stood on the page itself it showed as a smudge.
- **A small label is the second voice.** Some wore the accent, which is for what is pressed or chosen.
- **`app/globals.css`:** the Light copies of the path's plates and of the saints' web, two empty rules and six names nobody read are out.
- **Sign-in at the largest letters:** its two links stand one under the other instead of in three thin columns.
- **Left as they are:** the big button of old pages (`components/ui/Button.tsx`), which three places still use, and every page another section draws now. A plan's head went into `left.md`.
- **Found by looking, and mended:** each message in the bell stood in a box of the page's color on a sheet of another (a row that slides away takes the ground it lies on now, `--under`); the new Chants hid Night sky's stars behind a ground of its own; small words on the Trinity's icon had become too quiet.

| Proof | |
|---|---|
| By eye, in the app's export | Theology, a path, a study, the Creed, the catechism, the plans and a plan, sign-in, sign-up, the Fathers on, Security, Settings, the bell, the streak, About, in 4 to 8 looks each; 768, 1280, 964 by 434; Arabic; letters half as large again |
| Pages other sections landed, looked at | Prayers, Chants and the Library: each in all 22 looks at 434, lower down in 4, and in Dark and Roses at 600, 834, 1280 and 964 by 434. They hold |
| The website's front page, 4 widths, no look and Roses (`front.mjs`) | The same, but for the foot's list of doors, which another section renamed (Library, Discover) |
| The whole unit suite | 20,832 pass; one failed on a word of another section's and is mended |
| Types, lint | 0 errors |
| The app's export, as a build for his own phone | Passes. It is 91.7 MB packed: **over the stores' ceiling of 85**, which stops a store build and lets his own pass. The new pages' pictures are what grew, and all are in use |
| The website's build, `scripts/apps-compat.mjs` | Pass |

**Not looked at:** a phone; the undo bar and the picture sheet open; Discord's settings on a computer; the offline line; the other looks beyond those named.

### 6c. The last old pieces, and one word for light

- **`--light` is 1 in a light look and 0 in a dark one** (`app/looks.css`, from `lib/looks/roles.json`), and 0 in a piece that stays dark on a light page. A glow or a shadow that has to be fainter on paper says so with it, `calc(0.5 - 0.3 * var(--light))`. Each of those had a second rule for Light, and the looks that came after it took Light's brown.
- **So one rule serves every look** for: the gift's light, its cards and its check; a look that was earned; the light behind a saint's web, behind a subject's icon and behind a study; the way on to the next chapter; the halo of words on a picture; the head of Community and of a new post; the knot of the prayer rope that waits; the ring round a reader on You; the two companies' marks at the website's foot.
- **The tab bar's lit tab** is a value of the look (`--tab`): the red in 2026 Christmas, the ink in every other.
- **The Bible's Begin is the look's own color**, as every main button. It was the ink, so it was green in 2026 Christmas where Today's is red.
- **Gone, for no page showed it:** the old tiles with a name on their picture, the wide masthead, the book spine, the old rows and labels (`components/mobile/`, ten files), the Coming soon pages, two old marks, ten drawings, and the calendar's grain. Their rules went with them.

| Proof | |
|---|---|
| By eye, in the app's export | The gift with its light, a look that was earned, a saint's web, a study, a new post and the Bible's front, in 8 looks at 434; the web and the study at 834, 964 by 434, 1280, in Arabic and at twice the letters, in Dark and Roses |
| Pages other sections landed, looked at | The journal and its page to write, a book's own title page, a chant's new page, Your rule, Search, the Bible's picker and its settings, the profile's editor: each in all 23 looks at 434. They hold |
| Rules that name a look | 110, from 159. What is left stands on pages others draw anew, or stays (`build.md`, step 6) |
| The website's front page, 4 widths, no look and Roses (`front.mjs`) | The same, but for the foot's list of doors, which Discover's section changed |
| The whole unit suite | 20,995 pass; one failed on a word of another section's page, made anew in the same hour, and is mended |
| Types, lint | 0 errors |
| The app's export, the website's build, `scripts/apps-compat.mjs` | Pass |

**Found by looking, and mended:** at the largest letters the names in a saint's web lay over the next saint's face (they keep their drawn size now, and his card and page have them large); on a wide screen a study's share button had a plate beside a search button that had none.

**Not looked at:** a phone; the ring round a reader on You and the prayer rope's waiting knot in each look; the gift on its real page, which needs a code (its markup was laid into the app's own build); a chant while it sings, Wrapped's scenes.

### 6d. The tablet and the wide screen, and the last doubles

- **On a tablet, in a light look, a reader's name on You was dark on the picture's brown.** The picture starts under the bar there, so the name stands higher on it than on a phone. It gives way sooner now; the dark looks and the phone are as they were.
- **The Bible's Begin has every main button's corner.** It was the one pill left.
- **The moderators' switch gives each word its own width**, so "Waiting (2)" stays on one line, at twice the letters too.
- **A number in a small circle keeps its drawn size**: the bell's count, the cart's two, the shop's filters, the Library's new books, a study's and a council's parts, the steps of the sign of the cross. At the largest letters it was larger than its circle. Its label says it aloud.
- **Every kept line, the end of a reading, the quiet list, a book's row and the update's line** take the eleven names (15 files).
- **Gone, for no page showed it:** the old `Button` (the question at leaving Plus, its last user, has the one main button), the reader's four old setting buttons, the old index rows and settings list, a drawing, and three colors.

| Proof | |
|---|---|
| By eye, the widths nobody had walked: 600, 768, 1024, 1920 | Today, the Bible, Discover, Prayers, Community, You, Chants, the Library, Settings, the journal, the saints, Theology, the shop: Dark and Roses. They hold |
| By eye, pages that wait for data of their own | A filled cart and the moderators' queue, in 8 looks at 434, with made-up names. They hold. In Dark and Roses also in Arabic, at twice the letters and at 964 by 434 |
| Community, made anew by its section | In all 23 looks at 434; a post's own page, its replies and its "could not open" card in 8. They hold |
| You's picture at 768 and 1280 | Light, Christmas, Roses, Stone, Dark, Councils |
| What a reader kept, a name's sheet, the end of a chapter | In 8 looks at 434, in the app's export |
| The whole unit suite | 21,265 pass; one asked for a package another section had just added, which this machine then got, and passes |
| Types, lint | 0 errors |
| The app's export, the website's build, `scripts/apps-compat.mjs` | Pass |

**Not looked at:** a phone; the shop's own pictures, which come from the website; the EIKON box with a box in it, which the app keeps as "Opening soon".

### The costly rules (January 2)

Six shared rules made the browser work out every button or title of a page again each time anything came onto it: a `:has()` before the last part, and a bare tag at the end (`> button`, `h1`, `footer`, `:is(a, button)`). Found by the profiles' chat. Each now ends in a mark of its own: `data-bar-button`, `data-bar-name`, `data-site-foot`, `data-swipe-remove`, and the website's bar over Today says `data-overlay="day"`.

- `lib/ui/__tests__/cheapHas.test.ts` knows the pattern. It fails on the code before, in two places.
- John 1, its sheet "More actions", on a phone six times slower, the middle of six: long work 936 to 682 ms, standing there after 766 to 672 ms. Community's "Start a discussion": 167 to 150 ms.
- The same to the eye: the bar over Today, You, Discover and the Bible in Dark, Councils, Light and Roses, with and without Plus, 32 pictures: 31 the same to the pixel, one 2 of 255 apart in the moving shine of the pill. The website's bar over Today in Dark and Light, and the rope page's footer at 434, 1024 and 1280.
- Types, lint, the whole suite (21,439), the app's export, the website's build. Not looked at: an iPhone.

### No button on a face, and the keys in a sheet (January 2)

- **Faces.** On a phone the bar's round buttons stood on a face at the head of ten pages: Apostles John and Peter, the Archangel Michael, Sts. Basil and Gregory the Theologian, and the councils of Nicaea (both), Chalcedon and the second and third of Constantinople. There the picture begins lower now and its top melts into the page, as its foot did (`lib/ui/pictureLow.ts`, `.picture-low`). A council's picture is short, so its room grows by as much: the name keeps its distance from the figures. The other nine keep the picture from the screen's top. Looked at: 434, 390, 360, a tablet and a phone on its side, in Dark, Light and Roses, and an apostle and a council in all 23 looks (`checks/under.mjs`). Before and after: `faces.webp`.
- **A small phone on its side** (667 by 375): a saint's picture was a strip with his name over his face. It stands beside his name now, as on a tablet.
- **The keys.** Every shared sheet and the confirm dialog take the focus as they open, keep Tab inside, and give it back to what opened them, a sheet opened from a sheet too (`lib/ui/keepFocus.ts`; `checks/keys.mjs` walks it by keys and by tap). No ring after a tap. In a confirm, Enter on Cancel confirmed: it cancels now.
- **Small buttons.** Five on Security were 36 to the finger; they are 44. `smallButtons.test.ts` holds every one.
- **Settings' Notifications** says the hours the prayers come, as its page does.
- **The saints' list** guessed 81px for a row that is 67 to 73 now, so it was 8 to 15% longer before it was drawn than after. It guesses 70, and more with larger letters: within 4%.
- **The Creed**: the shade behind the added words ends with the last word. **Prayer campaigns** while they are closed have their top bar and the way back.
- Not looked at: an iPhone, and a screen reader's own voice.

### No shadow cut in a line, and the walks that had grown old (January 2)

- **The verse's window.** In the light looks its soft shadow was cut in a hard line at both sides: the box that scrolls ended where the cards end. It is the whole screen now and holds the gap inside. Tab goes round in this window too.
- **`checks/cut-shadows.mjs`** measures every soft shadow in sight against every box above it that hides what runs over. In Light, each screen and each of 29 sheets, lists and windows, at 434, 600, 834 and 1280: none is cut.
- **`checks/sheets.mjs`** tapped by old names, and seven did not open. Six open now (the taps are in `checks/taps.mjs`); a verse opens by a hold, as Ven chose. The seventh, a picture to share from You, is made by the live website and cannot be drawn by the check.
- **`scripts/route-motion.mjs`**: a chapter comes in where it stands (his N3), which the walk did not know; a page that is slow to come was walked after the tab bar had fetched it, so it never was slow; a council's document opens at its title page. `ONLY="<words of a walk>"` takes one walk. What is left red are the Library's own four walks, which look for the Library before N24: its chat knows.

### Names that fit, and one line around a field (January 2)

- **"Your space".** In German, Russian and Greek a long name was cut at the edge of its picture card ("Kirchengeschich"). A card is as wide as its name's longest word now, and 90 at the least, so English looks as it did. The choices over it ("Strenge Regel, Vereinfachte Regel, Ausgeblendet") give the long word more room, and take a second row only where the words do not stand side by side. In 21 languages at 360, on the five pages of Settings with such choices: every word stands inside its part.
- **A field in use** wore two lines on the same pixel, the old one over the new. It has one.
- **The rows of a list with a search** (your parish, your patron saint) were 39 high; they are 44 and more. Both found by Community's chat.

### The last pass: one set of names (January 2)

- **The old names are gone from the pages.** `text-paper`, `bg-night`, `text-gold` and nine others, in some 180 files, say the role now: `text-ink`, `bg-page`, `text-accent` (`later/old-names.py`). Each old name already had the very color of its role in all 23 looks, so nothing looks different. They stay in the admin panel, on the website's front page where the accent is its own silver, and on the prayer rope, whose words are white on the wool in every look.
- **Some 20 rules that named a look are values of the look now** (`scripts/looks-css.mjs`): how a drawing is printed (`--print-dark`, `--print-light`, `--print-melt`), the ground of a screen that is dark by design (`--stage`), how far back the lines around a prayer stand and the light behind it. A look added later has them without a word in any page's file.
- **What still names a look, 92 rules:** the calendar's feasts and a reader's highlights (43), which stay; and pictures that are cut otherwise where a light look's bar is solid, the pearl of the Plus pill, the first launch's ground and Night sky's stars.
- **`lib/looks/__tests__/byHand.test.ts`**: a page with more colors typed by hand than it had fails, and is told which name to say. On a picture, or for a thing with a color of its own, the count goes into `lib/looks/by-hand.json` with a word beside it in the code. `node scripts/by-hand.mjs` says what is left: in ten hours of January 1 and 2 it fell from 6,469 shares and 1,110 colors to 1,212 and 496.
- **`checks/colors.mjs`** holds every color of every thing on every page beside the one before, in every look, also under the fold. On 92 pages, screens and sheets of the app in all 23 looks, 1,486,421 readings on the commit Android 131 was cut from: none has another color. The website too, 13 addresses at two widths in three looks: none.

### A tap while a page moves, and a sheet on a phone on its side (January 2)

- **A tap made while a page is still arriving is answered** (`lib/ui/tapWhileMoving.ts`; found by the Library). For about four tenths of a second the browser's own picture of the move lay over the page and took every tap: Back tapped at once after a cover did nothing. Now the picture is let go and the tap goes to what stands under the finger. The second half of a double tap (under 300 ms) is still nobody's. `checks/thru.mjs` walks it both ways: 2 of 8 taps were lost before, none after.
- **A card sheet on a phone on its side** stands on the phone's foot, round at its top alone, and opens whole. It was drawn as on a tablet, lifted and round below, with dark wedges over the phone's foot, and a long one opened at half of a very low screen (`onItsSide` in `lib/ui/viewport.ts`, asked by `components/ui/Sheet.tsx` and `lib/ui/useDraggableSheet.ts`). The height is asked without the keys: they leave a tablet on its side as low as a phone, and the sheet would change its shape while they come.
- **The last three layers that say they hold the keys do hold them**: the card for the app on the website, a review's photos, and "Where are you coming from?" when it is asked again (`lib/ui/keepFocus.ts`).
- Proved: types, lint, the app's export, the website's build, the whole suite (22,466). `checks/thru.mjs`: two of eight taps were lost, all are answered now. The keyboard's film (`own/checks/keyboard.mjs`) at 434, 768 and 1024 wide: one movement each. The three layers walked with Tab: the keyboard left each of them before, none now. Not looked at: an iPhone. "Where are you coming from?" closes by its own button alone, as before: not by Escape, nor by the phone's Back (next).

### Each page, as it lands

The app's export at the branch's `f0d840f5e4`, and for the last four rows that were added at `6f2ef4f213`, January 2. `checks/landed.mjs`, `checks/unseen.mjs`, `checks/wrap.mjs`, `checks/wide.mjs`.

| Page | Looks and widths | |
|---|---|---|
| The Hours, Learn to pray, a lesson (the Sign of the Cross) | All 23 looks at 434; Roses at 768, 964 by 434, 1280, 1920, in Arabic and at twice the letters | They hold |
| Purify 2026 Wrapped, its eleven scenes | Dark, Roses, Councils | They hold: black in Dark and in the light looks, the look's own ground in the other dark ones |
| A chant while it sings | Dark, Candlelight, Councils, Night sky, Light, Christmas, Marble, Roses | It holds |
| Orthodox History: its ages, one age, one event; Start here, one question, Your first Liturgy | Dark, Councils, Night sky, Mosaic, Light, Marble, Roses, Christmas at 434; Roses at 768, 964 by 434, 1280, 1920, in Arabic and at twice the letters | They hold. Two titles of History stood with the lines of a paragraph at twice the letters (1.55): 1.2 now |
| A saint and a council with the picture begun lower | All 23 looks at 434 | They hold |
| The councils, Find a parish, Pray together (its page, one request, asking), the profile's editor, Your Vault | Dark, Councils, Mosaic, Light, Roses, Christmas at 434; Roses or Light at 768, 964 by 434, 1280, in Arabic and at twice the letters | They hold |
| From Christ to today and one Church's line, a new post, the voices (with made-up recordings) | Dark, Councils, Mosaic, Light, Roses, Christmas at 434; Roses at 768, 964 by 434, in Arabic and at twice the letters, the lines at 1280 and 1920 too | They hold |
| The profile's editor on small phones | Dark and Roses at 320, 360 and 375, in Arabic, and at 1.3 times the letters | It holds |
| Purify Plus, You with the Vault's door, Ambience over the prayer rope | Dark, Mosaic, Light, Roses at 434; Ambience at 768 and 964 by 434 too | They hold |
| The Library, a theology study under its whole icon, the reading plans, an invitation for Sunday, Chants | Dark, Councils, Night sky, Mosaic, Light, Marble, Roses, Christmas at 434 | They hold |
| The player's small bar and its full page | Dark, Night sky, Mosaic, Light, Marble, Roses, Christmas at 434 | They hold: the full page is dark in the light looks, as its plan says |
| "What will you learn?", a practice, and 26 other sheets and lists | Dark and Roses at 434 (`checks/sheets.mjs`) | They hold |
