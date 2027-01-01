# The prayer in a screen of its own

**His word, December 28, 2026, 06:10 UTC, on Android 121:** "rather then making begin do a small scroll down. make a nice smooth animation when you click begin and it makes a dedicated pop up to start the prayer rather then a all in one page scroll screen", and "the begin should automatically lead you to the dedicated pop up to start the prayer rather then another "begin" screen".

**Where it stands.** He asked for variants, and four went to him at 06:27 UTC: `variants/` (A before the icon, B the night sky, C only the words, D one prayer at a time). **He picked C at 15:48 UTC, and it is built and on** since that evening, behind one switch that takes it off again ("The one switch", below). This page holds the first drawing, `sheet.jpg`, and **how it is built** (below). What the first drawing says of the still page, the bar, the movement, the end and Back stands under C.

Drawn over build 121's own pages at his phone's measure (`draw.mjs`). `checkMock` passes with pixels on the page, the first line and the end, on every palette worn.

## The first drawing: what it is

One movement, half a second. The page sinks into the dark, its icon stays where it is, faint, and the prayer rises over it. As he prays on, the words go up over the icon and only the prayer is left. At the end the icon is there again.

## Each choice, and why

| The choice | Why |
|---|---|
| The page is one still screen: icon, name, one quiet line, Begin, Save, Share, About, Pray with | It has one thing to do. Nothing on it moves from where it stands today; only the prayer's words leave it |
| The icon now reaches the top of the screen | On 121 it begins 34 px down, with a dark strip behind the clock. A fault, met on the way |
| The prayer rises with a soft edge, no corners, no line | The icon already melts into the dark at its foot. The same dark goes on up, so it reads as one movement, not a window put on top |
| The first line stops in the middle, lit, and stays there | His word on build 97, the middle of the screen. Nothing jumps when the movement ends |
| The icon stays faint over the first words, then the words cover it | He begins before the icon. Without it the upper half of the screen stood empty. It is never behind a word |
| From Today, Today goes into the dark first, then the icon comes | Never one picture through another |
| The bar: a way out, the name small, the chant's mark | The player's own arrow in the player's own place. The mark is there also while nothing plays: from Today he never passes Pray with, so it is his only door to a chant |
| The lit line is plain white, with no glow, and no light stands behind the words | His rule of December 26 |
| Titles, labels and the end in DM Sans; the prayer's words in the letters the reader chose | His rule on fonts. The prayer's letters are the reader's own setting |
| The end: the icon again, the candle, "Glory to God", Done | A candle before the icon. The bar has gone, so there is one way out |
| Done stands where Begin stood, quiet | The thumb finds it where it began. It never shines like a thing to buy |
| Sources wait at the foot of the end, closed | His word of December 2: only for who asks |

No count, no bar of progress, no "continue", no place kept.

## Where it is better than what was asked, or other

- The icon does not go away wholly at the first line. It goes as the prayer goes on, and it comes back at the end.
- The chant's mark stands always, not only while one plays.
- The daily question "Pray with chant?" stays on the page and never comes over the prayer. It comes only where its card has room, 8 px clear of every button: the page is one still screen, and on every iPhone from 375 to 440 wide and most Android phones the card lay over Chant and Ambience themselves (the tap walk of 122), and at 434 by 964 it touched them. There it does not come and the day's one question is kept. The card is measured against the page's buttons as it would come, never by a list of sizes (`components/player/PrayWithChant.tsx`).

## Closing

The arrow, a pull down from the top of the prayer, or the phone's Back: the same movement the other way, back to where he was. Today never left, so it stands as he left it.

## Elsewhere

| Where | What it is |
|---|---|
| Tablet | The whole screen, the words in a column in the middle, the same movement |
| Computer | The whole window. Space begins, Space moves on, Shift and Space goes back, Escape closes |
| Arabic | The arrow on the right, the chant on the left. The movement is up and down, so it is the same |
| Light and the light looks | The palette's own ground, not a dark island as the player: the icon sinks into the light |
| Larger letters | The words wrap and the lit line stays in the middle. If the page no longer fits, it scrolls |
| A short phone | The icon gives its height, so Begin and Pray with stay on the screen |
| Less motion | A plain fade, every line at full strength |
| No network | All of it is in the app. Only a chant that is not saved needs a signal |

**Not drawn yet:** all of this table. Each is looked at while it is built, and he sees any that comes out worse.

## As it stands, built

December 28, 2026, all six steps of "The order", on the branch. Taken from the running screen, at his phone's measure.

- **Stills:** the page, the opening, the middle and the end on Dark, Light and 2026 Christmas. `built-stills.jpg`
- **The movement:** Begin, the arrow, and Begin on Today, with everything that moves on the page held at the same moment. `built-movement.jpg`

**The doors are built too** (step 4): Today's Begin, the lit Begin in the day's list and on the Hours, and Your rule. What the building settled:

- **The prayer waits over Today before the tap,** once the page stands still: the first Begin down the page. Only its first prayers are drawn, as many as fill the screen, and the rest once it stands. The work comes in small pieces, each when the phone has a moment: drawn, laid out, two more prayers. All at once it held Today for 80 to 130 ms on a phone four times slower, twice the longest piece of Today's own; so it adds none longer than Today has without it. Laid out as the finger lands, it made the tap itself a third slower. Nothing is said of it while it waits: not in Opened lately, not counted, no day kept.
- **Nothing written before the first prayer is hidden above it.** The checker's find 21. In the Great Fast the First Hour's rule for bows is longer than the room over the first line. There the rule stands whole and the prayer begins under it, for a pull at the beginning closes the prayer and could never reach what was hidden.
- **A # opens the screen at that prayer,** also one that stands inside a prayer. Three places give such an address: Saved, the card that helps one learn by heart, and a quote kept in the journal. A # the prayer does not know opens the page alone.
- **From the prayer to another page and back** (the guide on bowing, a chant's own page from the player, a notification), it stands open again, at the same line in the same place; so it does after a reload, and on Forward. The checker's find 23. The browser's own entry remembers the line, written as the words come to rest and never while they move (`lib/prayers/screenHistory.ts`). It is kept nowhere else: Begin always begins at the beginning.
- **What goes by the page's address asks for the prayer first:** the week's day, a quote for the journal, and our count of what is opened.
- **A pull closes the prayer from its beginning, give or take a thumb's roll** (32 px): it takes what is left of the scroll first and then the screen, in one gesture. The finger is timed by its own time, from where it landed, by the sheets' one sum (`liftSpeed`), so a busy app neither closes it nor holds it open. The checker's finds 16, 17 and 19.
- **An akathist has no words outside its own page,** so its Begin goes there, and the page comes with its screen up.

What the building settled beside the drawing, and why each is so:

- **Closed from the middle of a prayer,** the words go into the dark first and the page comes back after them. Sliding down, they crossed the icon and Begin.
- **The icon gives the height** that a short phone, a name of two lines or a look's picture needs, so the whole page shows and Pray with is never under the holly. It stands to 360 by 640.
- **At the end the arrow goes,** and Done is the way out. The icon stands where it stands on the page, so closing only brings it back to full light.
- **A tablet, a computer and a phone on its side have no icon at the end.** Their page has a small plate and no icon at its head, and it came as a wide strip with a hard edge.
- **In the apps a tablet's still page no longer scrolls:** nothing stands under it. On the website the foot stays under a whole screen.
- **The hand feels one click as the first line stands in its place,** as Begin always gave it.
- **One press closes one thing:** a line held shows Copy and Quote, and Back or Escape puts those away before the prayer.
- **The note mark** opens the list of chants, or the player while a chant sounds, since only the player can stop one.

### Step 6: what was run, and what it showed

On an Android export of `316432cb8`, cut both ways, December 28, 2026. The commits after it change one line of Night sky's end and turn the switch on.

- **Weight:** 84.3 MB packed and 227.9 MB on disk, the same with the switch on and off. The website's Today fetches 69 KB more, packed: 3 in a hundred of the page.
- **The walk,** sections 12, 39, 48, 55, 58, 69, 72, 73, 90 and 92, both ways: every check says yes but one, at two widths, and it says no both ways. Pentecost's icon at the head of its page is too small a picture to be sharp (595 px wide).
- **The day's frame and the first openings** (`scripts/gate/day-frame.mjs`, `scripts/first-open.mjs`), with the switch on: whole.
- **The finger,** with the processor four times slower: a pull closes after a roll back of 0, 2, 4 and 8 px, also from a prayer scrolled down and back; caught on its way in or out it holds and goes on; it never rises past its top. A phone that is busy for 80 or 120 ms as the thumb lifts closes nothing by itself, 0 times of 40. One move costs 7 to 9 ms of the page's work, and no frame is lost.
- **Begin on Today,** with the processor four times slower: the next picture comes about 190 ms after the tap, where the page of 121 took about 90 to begin leaving. What waits over Today adds no longer piece of work to it (55 ms against 57), and the longest wait for another tap while it is laid out is 67 ms against 51.
- **The note on bows** stands whole at five sizes, from 434 by 964 to 360 by 640 and 375 by 667, on six days and Hours.
- **The words are readable** on all 22 palettes a reader can choose, and axe finds nothing on the page, in the open prayer, at its end, and over Today.
- **By eye:** Today's opening, the page, the middle and the end, Night sky's end with no star over His face.

- **All unit tests,** with the switch on and with it off: green.
- **The website,** built from the code with the switch on and no variable set: `scripts/space-walk.mjs` says yes to all of it, and the smoke tests of Prayers pass. The words stand in the page's own HTML.

**Not looked at here:** a real phone, Safari's engine, an export for the iPhone, and `scripts/prayer-ground-walk.mjs`, which is about the light behind the words that this screen does not have.

## How it is built

Read in the code on December 28, 2026, and measured on build 121, before anything was built.

### Where it lives: a state, not an address

One new screen, `components/prayers/screen/PrayerScreen.tsx`, stands over whatever page is there, as the player does.

- **Why not an address of its own.** Today would have to leave for it, so it could not stand under the prayer as he left it. The opening would be a page switch and not one movement. And every prayer would be written into the export a second time.
- **Two places hold it, never both at once.**
  - *On a prayer's page*, in the page itself: its words are in the page's HTML as today, closed and unseen, so a search engine still reads them. It is not drawn through a portal, because a portal writes nothing into the HTML.
  - *From Today and Prayers*, in one host beside the player (`components/layout/RootFrame.tsx`), which draws nothing until it is asked.
- **One reading of the prayer.** `PrayerRuleReader.tsx` is parted in two: its head (the icon, the name, Begin) and its body (the prayers, the marks, the end, the sources). The page holds the head, the screen holds the body. The old page is both, one under the other, as today.
- **Without scripts** the words stand open under the page, as today.

### How Today opens it, with no second Begin

1. Begin stays a link, so it works before the page has woken and with a long press. Its address ends in `#begin`.
2. A page opened at `#begin` opens with its screen already up. So a tap that comes too early still never meets a second Begin.
3. Once the page has woken, the tap opens the screen over Today and goes nowhere. A closed screen leaves Today where it was, its scroll with it.
4. The words come from `lib/prayers/library.ts`. The app already carries it for a reader's own rule (about 90 KB), so the export gains no text. It is brought in once Today stands still, after everything Today itself needs.
5. If it has not come yet, or the prayer is not in it (the akathist), the link is simply followed, to `#begin`.
6. One small table, `lib/prayers/screenDoors.ts`, says for each address which words, which name and which line under the head (the Hours' line on bowing). A test holds it to what each page hands over, so the two can never drift.

| The door | What changes |
|---|---|
| Today's Begin (`today/FirstScreen.tsx`, and `lib/today/firstPaint.ts`, which writes its address before the first paint) | Opens the screen |
| The hour's card (`TodayHourRule.tsx`) | Begin opens the screen |
| The day's list (`DayTimeline.tsx`) | The whole row is one link today, with Begin a word inside it. Begin becomes a control of its own; the rest of the row still opens the page |
| Your rule on Prayers (`RuleToday.tsx`, `mine/RuleHead.tsx`) | Pray my rule opens the screen. Continue, and a row, open it at that prayer: their addresses already name it (`#<step>`), and the page no longer has the prayers under it to go to |
| A notification, the widget, Saved, a sent link | Nothing. They open the prayer's page, with its one Begin |

### The movement, and what it costs

One number, from 0 to 1, on the app's own curve and time (`--ease-house`, `--duration-slow`). It moves two or three layers, by transform and opacity alone: the page going dark, the words rising, and the ground's own picture where it has one. A finger moves the same number, so a pull catches the screen where it is drawn, on its way up or down.

Measured on build 121's morning prayers, at his phone's measure, with the processor four times slower (`measure.mjs`):

| | |
|---|---|
| Parts in the prayer | 152 |
| Laying it out the first time | 28 ms, two frames |
| Opening it when it is already laid out | 20 ms, about one frame |
| The 480 ms of the movement | 32 frames, none longer than 18 ms: none dropped |

So the words are laid out **before** the tap, closed and out of sight, and the tap only slides them: the player's own way. These figures are from a copy of the page in this machine's browser. They say the way is right; they do not prove his phone. That is measured again on what is built.

### Closing, and Back

- **The arrow, a pull down from the prayer's top, Escape on a computer, and Back** all do one thing: the same movement the other way.
- **A pull** counts only when the words stand at their top and the finger goes down. A finger that rolls back 4 px as it lifts still closes it (`lib/ui/sheetGesture.ts` and the sheets' own rule of today, read and not changed: they are the other builder's). The player has no pull today, so this is new.
- **Back in the apps:** `useAndroidBack`, the list where the last thing opened takes the press. One press closes one thing.
- **Back on the website:** one entry in the browser's history when it opens, taken away once when it closes, as `components/marketing/AppNudge.tsx` does it. A page opened at `#begin` from Today adds none, so Back goes to Today, once. Forward opens it again.
- **Begin always begins.** Closed and opened again, it starts at the first line. The marks stay. No place is kept: his rule.

### The lit line, the count, Space

These read the page's own scroll today, and must read the screen's. Each takes the thing that scrolls as an argument, the window when none is given, so everything else that uses them is untouched.

- `useLitLine`, `usePassedSteps`, `useSpaceKey`, `goToPrayer`, and `goToReadingPlace` in `lib/ui/readingPlace.ts`.
- `visibleBand()` counts every bar marked on the screen, also the tab bar and top bar now covered. Inside the screen it counts only the screen's own.
- Space stands aside today whenever any window is open. It must know its own.
- The words may stand only once in the page: `goToPrayer` finds a prayer by its id.

### The marks, the day and the end

They live on the phone and are told to every screen at once, so Today says "Prayed today" as the prayer closes, with nothing new. Two things would be lost, and are handed over:

- **The first week's day** is found by the page's address (`DayKeptBy`, `onboarding/DayFrame.tsx`). Over Today the address is Today's, so the day would not be kept. The screen hands over the prayer's address.
- **"Opened lately"** is written when a prayer's page opens (`RecordPrayerOpened`). From Today the screen writes it.

And one is a loss to know of: **our own count of screens goes by address.** A prayer begun from Today would no longer count as a visit to the prayer's page, and the figures would seem to fall. The screen counts one visit to the prayer's address when it opens over another page.

The end is `RuleEnd.tsx` as it is, with one quiet way out under it.

### The one switch

`PRAYER_SCREEN` in `lib/prayers/screen.ts`. **On since December 28, 2026,** for the apps and the website alike, after the checker's yes. **To take it off again:** build with `NEXT_PUBLIC_PRAYER_SCREEN=0`, or change that one line, and build once more. An app already in a reader's hands keeps what it was built with.

Off: the page of 121, whole, every Begin as it was, no `#begin` in any address, nothing brought in early. The unit tests run both ways, and the walk of the export asks the page which of the two it is.

### The ground is one part

What stands behind the words is one file, `components/prayers/screen/ground.ts`, and nothing else in the screen knows which design it is. A ground says four things:

1. **Its pictures,** and where they stand.
2. **The words' window:** where they come out of nothing, are whole, and are gone again.
3. **The band** in it, where the lit line and the count are read. Today's two rules then work unchanged: lit over the band's middle, counted at two fifths.
4. **How it opens,** from Today and from the prayer's own page.

Measured from the four drawings, as shares of the screen, so a short phone keeps them:

| | Words come, whole | whole, gone | The band | The lit line | Room under the last prayer |
|---|---|---|---|---|---|
| A | 43%, 50% | 85%, 96% | 43 to 85% | 64% | 40% |
| B | 10%, 18% | 52%, 59% | 18 to 52% | 35% | **68%** |
| C | 10%, 22% | 77%, 96% | 22 to 77% | 50% | 56% |

- **The room under the last prayer is the ground's too.** The page leaves 62% today. In B that is too little: the last prayer could never rise past the place that counts it, so the rule would never be complete and the day never kept.
- **The words are never masked as they scroll.** The ground stands over their edges instead: the icon over them in A, the picture's soft top in B, a strip of the ground in C. A mask on what scrolls is drawn anew on every frame.
- **Some single lines are longer than the window.** 13 of 454, the longest about nine times A's and B's window (before Communion). They stay lit while they pass, as today.

### What each design needs

| | Pictures | Weight | Risk |
|---|---|---|---|
| **A** | Every icon at his phone's width. Only Christ of Sinai is large enough (9 of the 21 prayers). The other six icons are drawn 2 to 2.7 times larger than they are, on 12 prayers, **the Morning among them** | About 2 MB for six more of the same kind, which the app has no room for now | Soft icons, held on the screen for the whole prayer. A model that enlarges must not redraw a holy face: these need larger photographs, with their rights |
| **B** | Today's own two files, already in the app | None to begin with | Low. See below |
| **C** | None | None | The least |
| **D** | The hills: they are only on the website's front page, not in the app | One small picture | The most. See below |

**D, one prayer at a time.** 26 of the 124 prayers are taller than his screen at the letters of today, and D's are larger (the longest, before Communion, is nearly four screens). So each still scrolls inside itself, and moving on must never be taken for scrolling. A swipe down must mean the prayer before, so a pull down can no longer close it, but on the first. The count, the click, Space and the lit line all need a second way of working. He had the pull from prayer to prayer taken out on build 93.

### B, and the pictures' chat

- **Nothing is needed to begin.** `public/today/morning.v2.webp` and `evening.v2.webp` are 1280 wide for the 1221 his phone draws. They are the very pictures he taps on, already on the screen, so the movement is one picture going down by about 450 points, at one size.
- **The monk is turned round in the drawing.** On Today he looks to the right, in B's drawing to the left. As drawn he would flip half way down. The build keeps Today's way.
- **If the foot looks too dark,** the pictures' chat makes the same two cuts again without the fade they carry in their lowest third, from its larger masters (`docs/brand/art/mist/large/`, 2048 wide: enough). Same cut, same size, about 0.35 MB for both. Saved as WebP at 97 with a grain of about 2.4 levels, or the dark comes back in rings (the pictures' chat).
- **A tablet needs two cuts of its own,** the whole width without the dark side Today keeps for its words: about 0.2 MB for both.
- **Which picture:** the prayer decides where it has an hour (morning and on waking the monk; evening, before sleep and Compline the church), the clock for all others. From Today it is always the one he tapped.
- **On four feasts Today wears the feast's icon,** and there is no church to sink. Then Today goes dark first, and the picture comes, as from any other page.

### What stands behind the words, by palette

One rule for all four: **a ground that cannot stand on a palette gives way to C's, the palette's own ground.** So Light and every look are safe from the first day. It is my proposal, and he sees each before it goes in.

| Palette | A | B and D | C |
|---|---|---|---|
| Dark, True black, Candlelight, Monastery, Councils, Cappadocian | The icon, melting into the palette's own dark | The picture, on the palette's own dark | The palette's own dark |
| Light | The icon melts into the white, as at the head of the page today | **No picture.** Both are drawn as night, and a night on Light would turn the words white on a palette chosen for dark words | White |
| The eight light looks | The icon, over the look's own room | **No picture of ours.** A look has its own, already at the foot | The look's own |
| The seven dark looks | The same | The same | The look's own |
| Candlelight in a fast | The fast's light behind the words goes from this screen, for the reason the grey cloud goes. The Bible keeps it | The same | The same |

- The screen covers the page, so it draws the look's picture itself.
- C is pure black on Dark, his pick, as on True black. Every other palette, and every look, keeps its own ground.

**A prayer with an icon of its own.** Every prayer has one. In A it is the ground. In B, C and D it stands at the head of the prayer's page as today, goes down into the dark as the prayer opens, and comes back at the end over the candle.

**From the builder's side:** C is the surest. B is nearly as sure and adds no weight. A waits for larger icons, or stands with soft ones. D is the one that may not be proven by December 29.

### Tests and walks

- **New unit tests:** the doors (each address, the same words as its page), the switch both ways, the number and its finger (a caught pull, a rolled thumb), the ground (its window, its band and its room, so that the last prayer of every rule can be counted; the ground on all 25 palettes), Back once, the first week's day over Today, one count.
- **Changed, each with today's lines kept for the switch off:** in `lib/prayers/__tests__/`, `immersive`, `prayerLight` (both hold the glow and the light, which the screen does not have), `easyScroll`, `spaceKey`, `prayerPages`, `ruleToday`, `yourRulePage`; `lib/ui/__tests__/readingPlace` and `fifteenScreens`; `lib/onboarding/__tests__/dayFrame`; `lib/today/__tests__/firstPaint`; `lib/nav/__tests__/readyAhead`.
- **The export's walk** (`scripts/export-walk.mjs`): section 39 (the prayer pages, Your rule, Today's lead) and 55 (the lit line, Begin, the clicks, real touch) learn the screen, and one new section walks it from every door. The other sections that open Today or a prayer are read for it.
- **Beside it:** `scripts/space-walk.mjs`, `scripts/prayer-ground-walk.mjs`, `scripts/gate/day-frame.mjs`, `tests/smoke/prayers-morning.spec.ts` and `prayers-today.spec.ts`.

### What the build is held to

From the sheets' night of December 28, brought by the Overseer. Each gets a test that fails without the frame.

- A thumb that rolls back 4 px, and 8 px, as it lifts: the screen still closes.
- One move of a finger under 16 ms, with the processor four times slower.
- A phone's own bars above and below, at his measure.
- No style written on an element while it moves, if a `:has()` rule listens to it: the whole page is then counted again.
- A slider or a list inside the screen keeps its own finger. The pull never takes it.
- Less motion is a fade. Larger letters, a short phone, a tablet and Arabic are each looked at.

### The order

1. The scroll helpers take what scrolls. Nothing to see; every test of today passes.
2. The reader parted in two, behind the switch. The old page is compared with today's, still by still.
3. The screen on a prayer's page, on C's ground: the movement, closing, Back, the end. Then the ground he picked.
4. The doors: Today, Prayers, Your rule.
5. Tablet, computer, Arabic, light looks, larger letters, less motion, no network.
6. Types, lint, all unit tests, one export and its weight, the walk, every still looked at.

Steps 1 and 2 are the same for all four. Because C's ground is under every design, the screen stands whole on it before any picture goes in.

**Size:** medium to large; D is large. **Hardest:** the scroll helpers, since the Bible and the saints use them too. **Risk:** it touches the most used screen three days before the release. The switch is the answer.
