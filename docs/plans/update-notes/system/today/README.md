# Today, whole

Today from its picture to its end, and what opens from it, in the design system he said Yes to on January 1, 2027. His notes N33, N34, N5, N21 and N32: **how each stands, line by line, is at the end.**

**Built, and on the branch since January 2, 2027**, with the flame's three movements (`../flame/`) in it. The first build that has it is Android 124.

**Ven's Yes, January 1, 2027:** Today from top to bottom (20:18 UTC, "Today, shorter: each thing once"), a verse to learn (22:02 UTC), and the saint's story (23:54 UTC).

**The streak: he likes the design, with two things of his** (22:02 UTC): "I like the design but I kinda liked the darker contrast. just make the darker contrast the default for the default themes. other themes can changer the color based on its variant but other than that I like the design. and make a high retention animation on the flame for when it's completed, going to die out, and static". Both are in: its sheet stands on the page's own dark in Dark, True black and Candlelight, and its flame moves. `parts.webp` below is from before: it shows the lighter sheet.

![Before, after, and after in Light](today.webp)

## What stays

- The picture first, whole. Under it the day and its fast, the greeting, Begin, the saint, the readings. Every card stands under the readings (his word, December 29).
- The first week's card, in the look he said Yes to.

## What changes

| What | Why | What it does for the reader |
|---|---|---|
| **The saint tells his story** (N33). A tap on his icon opens nine cards over the screen, about two minutes. His own page has the story too, one row under his name, so it is found on any day. His icon is the first and the last, whole. Between them each card shows the kind of place it tells of: an old photograph, dark and warm, as in the stills of edit 10. The answer he was given stands alone. Under each quotation stands the book it is from, and a tap opens it there; who comes back finds the card they left. A tap goes on, a tap on the left goes back. No clock | "1-10 cards", "similarly to a Instagram story card". Of those stills: "surprisingly beautiful" | They meet a saint in two minutes, and see where such a life was lived. What he said stays on Today for the rest of the day |
| **The last button is the reader's own**: his Life by St. Athanasius for the Orthodox, his short life for one who is learning, "What is a monk?" for one who is new | "contextualized to the users personalized options they picked at onboarding" | The next step fits them. The nine cards are the same for all |
| **Nothing stands twice** (N34). "Pray" and "The Church today" are gone: the saint, the fast and the readings were all on the page already | "if it needs to be removed and some parts changed then so be it" | The page is more than a quarter shorter. One look says what today is |
| **One card asks, never two** | Two could ask for something, one under the other | One next step |
| **A verse to learn is a small lesson** (N32): three marks for where you are, gaps you can tap, one button at a time | "could look way better" | It feels like a step forward, not a form |
| **The last card is one word, with its face** (N5): a line from the reader's own Florilegium. With none, a day in Church history, or a Desert Father | It was a grey box at the foot | They close the page with a word of a Father, and can send it as a picture |
| **The streak says the next step, and one thing to do** (N21). New flames at 14 and 21 days; after 40, a mark at 60, 80, 100, then every 50. In the evening the line by Begin says "keeps your flame lit" | "7 days to 40 days is impractical"; "a visual hood that keeps the user engaged" | The next step is never far. After the prayer it offers the saint, then the Gospel |

![The nine cards](story.webp)

The photographs stand on a shelf of scenes, [`scenes/`](scenes/README.md): a new saint costs only his text.

![The streak, the saint's place, the last card, the verse to learn](parts.webp)

## The risk

1. **An old photograph could be taken for the saint's own place.** The church is Bethlehem's and the cave is on Sinai, while he lived in Egypt. So each card says at its foot where and when its picture was taken.
2. **Only St. Anthony's story is written**, and checked against the printed Life (`../../saints/story/anthony-the-great.md`). His day is January 17. A saint with none opens his page, as before. In 2027 there are 154 days with a saint and his icon: Saint Additions writes them, the great ones first, and another checks each.
3. **"Pray" leaves Today.** A reader who began the midday or the bedtime prayers there finds them in Prayers, one tap away.

## Where each thing is now

| It was | It is |
|---|---|
| Pray: midday, evening, before sleep, the rope | Begin has the hour's prayer. The rest is in Prayers |
| The saint again, with his words | His place under Begin. His words are in his story, or on his page |
| The fast, as marks | The day's line at the top. A tap opens Fasting |
| Read all | A tap on the Epistle or the Gospel begins the day's readings there, the saints' included |
| Listen | The round button beside the readings |
| The evening's streak card | The line by Begin, from 6 PM |
| A day in Church history | The last card, on its day |
| The Nativity Fast's path | The one card that asks. Great Lent's forty days have the same place (N76) |

## How it is built

- **Where:** `components/today/` (`FirstScreen`, `SaintStory`, `RememberCard`, `VerseOfDayView`, `WordCard`, `FastPathCard`), `components/streak/`, and the row on a saint's page, `components/saints/SaintStoryRow.tsx`. Each has its stylesheet beside it. The drawing as it was: `today.patch`, on `../screens/system.patch`.
- **New words:** `todayNew.` in `en.json`, and `lib/i18n/waiting/todayNew`. Admin's chat writes the other twenty languages.
- **Who stands in the large place** (`firstSaint`, `lib/today/firstScreen.ts`). Whom the calendar names first, when there is an icon of him or of his feast. Else the first of the day's others who has one: under the feast's name, or with "Also today:" and the saint the calendar names first. Where the app has no icon of anyone kept that day, the name stands in words alone, with the calendar's own line ("Tamer of the lion, †475"), and no plate. An empty one never stands. Five feasts have an icon of their own in `DAY_ICONS`: the Three Hierarchs, Peter and Paul together, two councils, the Vladimir icon. `lib/today/__tests__/noEmptyPlate.test.ts` asks every day of two years, on three calendars.
- **How many days are left in words alone:** 127 of 2027 in a test build, 129 in a store build, none of them in January, August, November or December. `node docs/plans/update-notes/system/checks/days-left.mjs` lists them in order: each new saint with an icon takes his own day by itself.
- **The calendar named sixteen saints without their page**, so they stood twice on their day, first without their icon. Joined now (`data/calendar/daily-saints.json`). The daily quiz draws from the same saints as before, day for day, on both calendars.
- **On a low phone the picture gives way** (`--tall`, `first-screen.css`), so the saint and the readings stand whole over the tab bar from 360 by 740 up. His own phone keeps the picture as tall as it was.
- **A saint's story** is one small file in `lib/today/stories/told/`, fetched on his day a moment before the tap, or at the tap: no page carries them. Saint Additions' words as they stand, and under each quotation the line that says where it is (`cite`, and `shown`, written from it). `lib/today/__tests__/story.test.ts` holds every quotation to the book, word for word. **The next saint:** his file in `../../saints/story/` with the three last buttons (`doors`), then `node scripts/stories.mjs <slug>`. It writes the app's file and what Today says of him before the tap (`heads.json`). Nothing else is touched.
- **The last card's share** has the saint's own face, his name and the place of the words, for every saint. A verse goes out as the app's own picture of a verse. Words that are not the saint's own say whose they are (`by` on the last card).
- **The scenes** (six photographs, `public/covers/scenes/`) are streamed as every cover is. A test build carries them by itself. A store build asks the website for them, so they go up with a website push before it. Until they are there, and with no signal, his icon stands in their place.
- **On a low or a narrow phone** the picture gives way, never the words: it keeps the room that the longest card needs on that width, so the words of every card begin on one line.
- **An iPhone on iOS 15 mixes no colors:** each fade is drawn plainly first, and with its full curve inside `@supports`.
- **The story is dark on every palette** (`.dark-island`), so the phone's clock turns light over it by the app's own rule.
- **An old engraving** (49 saints, eight of their days in January) is bare white paper, the loudest thing on a dark page. It is printed on the look's own paper: `components/today/engraved.css`, and its list, `lib/saints/engravings.ts`. Good for a saint's page too.
- **An icon of many** stands from its own top (`bandPoint`, `lib/today/saintFaces.ts`), and two mosaics say where their faces are (`focus`, `lib/history/events.ts`). Before, the last card cut Christ's head on Abba Isaac's days, and on a tablet on July 16 and May 11.
- **Three days of Church history have their date alone** (1054, 1204, 1453; `DATE_ALONE`, `components/today/HistoryDayBand.tsx`) until Theology has its new words. May 11 and September 24 keep "commemorated today".
- **The little flame** is the app's own to the pixel in the dark looks. In a light look the unlit one is pale red, not a dark stain.
- **The two answers under the verse** come where the finger still is. They take no tap for half a second, so "Show the words" tapped twice never answers.
- **Nobody uses `PrayRail`** (`components/today/PrayNowCard.tsx`) any more but its test. It stays until he has seen Today without it.
- **Tests that asked for the old page:** `tests.md`.

## What was checked

**On the branch,** January 2, on the app's own export as a test build, with one made-up reader:

| Looked at | Result |
|---|---|
| Types, lint, the whole unit suite | 0 errors, and every test passes (`tests.md` says what was rewritten, and why) |
| Today from its picture to its end, in Dark, Light, Roses and True black, on January 2 and 17 | Whole |
| The story's nine cards at 360 by 640, 375 by 667, 390, 412, 430, 434 and a tablet | The words of every card begin on one line. Nothing cut, nothing over a face |
| A saint's page with the row, at 360, 434 and 834 wide, in three looks and in Arabic | The row stands under his name; the story opens, ends and closes |
| The streak's sheet in the morning, at noon, in the evening and kept, in Dark, Light and Roses | Right, darker where he asked |
| The card to learn in eight states | Right |
| A whole paragraph of 2,000 letters in a reader's Florilegium | It made the last card three screens tall. Now its first sentences stand there and " …" |

**On the drawing,** January 1, with the commands in `../checks/`. What is drawn is the same, so it is not measured twice:

| Looked at | Result |
|---|---|
| 18 states of Today and of what opens from it, in all 22 looks, by `checkMock` with pixels | 0 faults, nothing unmeasured. The story's nine cards again, with their scenes: the same |
| The story's nine cards at 360, 434, 768, 834 and 1112 wide, on a phone's side, in Arabic, by the keyboard, and with no connection from the start; the last card on six low phones, 360 by 640 the lowest | The words begin on one line on every card. Nothing cut, nothing over a face, nothing under the button |
| The story in the iPhone's engine, and as iOS 15 draws it (`wk-story.mjs`, `old.mjs`) | As on a phone of today |
| What stands over each scene, in all 22 looks | The cross that closes 3.7 at the weakest (3 is asked), the words 13.8, the photograph's line 7.8 |
| The turn from card to card, slowed ten times | One dissolve. Only the picture that is seen moves, very slowly, and it waits in its place when it is gone |
| The first screen down to Begin, and the tab bar, beside today's app, in Dark, True black and Candlelight; in Dark also in the evening, on January 6, in Arabic, in larger letters and at 360 wide | The same, to the pixel. In the evening one line is new, on purpose: "keeps your flame lit" |
| Every card in each of its states (waiting, kept, put away), at 360, 434, 768, 834 and 1180 wide and on a phone's side | Nothing cut, nothing over a face |
| Every saint of 2027 in his place, 154 days | Every face whole |
| The phone's letters at 1.35, 1.6 and 2, at 360 and 434 wide, in English and Arabic (`cut.mjs`) | No word is cut. At 2 up to six of the nine cards scroll, and on the narrowest phone all nine |
| Less motion, strong contrast, an old WebView | Nothing moves. Right. Whole |
| An older phone, the processor slowed six times, four tries each (`scripts/slow-phone.mjs`) | Today opens with 8 frames lost, as it does now, and scrolls with none. The story opens with 3, and a tap to the next card loses two at most. The streak's sheet opens with 4, as it does now, and without the blur |
| Its weight | About 50 KB in the package. The scenes: none in a store build, and about 100 KB each from the website |

**After Android 124,** January 2, on a new export: every day of January by eye, and January 1, February 5 and 6, March 4 and June 29 in all 22 looks by `checkMock`; thirteen phone sizes, in the morning and in the evening, in Dark, Light and Roses, in Arabic and German. Found and mended on the way: the readings stood half under the tab bar on every phone lower than 900, since the saint's place grew (my own fault of Android 124); the share button of the last card was a grey disc in the light looks; in a light look's evening "No fast" stood on the church's rocks at 3.45 to 1 on a low phone; and a phone on its side showed the picture alone, where the greeting and Begin now stand with it. **Left as it is:** at 360 by 740 and lower, and at 375 by 667, the picture is as low as it may be and the readings begin over the bar but do not end there.

**Two faults of Android 124 in the cards that ask** (`.one-ask`, `first-screen.css`), mended January 2: "One question, so Purify can fit you." opened a question that was hidden with the other cards, and left the page unable to scroll; and a kept day's card stood before the offer of an account and of the reminders, so a new reader never saw them (Admin's find). Both tapped through on a new export.

**A verse a story leaves** stands under the saint's name with its place after it ("John 3:30"), so nobody hears it as the saint's own words (Saint Additions' proposal). `scripts/stories.mjs` writes it.

**Not looked at:** a real iPhone, a real Android phone, a real tablet. The website: its Today shares the first screen, the verse and the last card with the app, so it changes with them.

### The gate's walk, January 2

What Android 124 did on Today in one frame, and what it does since (build 128). `node docs/plans/update-notes/system/checks/jumps.mjs <export>` measures the first three; `lib/today/__tests__/nothingJumps.test.ts` holds all four.

| What a reader did | What happened | Why | Now |
|---|---|---|---|
| Came back to Today | The cross of the saint's empty plate fell 27 px, until his picture came | The line that offers a smaller picture took a row of its own in the plate | It takes none |
| Saved the day's verse | The card under it was thrown down 302 px | The card that asks the verse from memory was put in at once | It is let down, and folds away when the verse is let go |
| Pressed Listen with no connection | Everything under it was thrown down 29 px | The line that says so was put in at once | It is let down |
| Pressed Begin on the skipped question | The page cut to an empty dark screen for a quarter of a second | The question's screen stood there at once, and its words came after | It comes up over Today by the first steps' own fade |

The walk's own questions on Today asked for the page before this one. They are written anew (`scripts/export-walk.mjs`, sections 13, 23 and 78): one for each thing a reader must be able to do here, asked by the tap itself. On Android 123's page nineteen of them say NO, and on this one none does. They found one fault: in the Nativity Fast the page named the fast twice, in the day's line and on the card under it. The card says it now only where the line has not. `lib/today/__tests__/walkAsksToday.test.ts` fails when the walk looks for a part that Today no longer draws. Four more questions of the gate looked for the white button that the one design took away, among them the whole of the first week's last day; they ask for the lit one now.

### After Android 128, five smaller things

- **The door at the end of a story** opens the Gospel that the calendar names for that saint or feast, and the day's own where it names none (the builds' checker, January 2). On January 7 the story of St. John the Forerunner ended at Luke 18; now it ends at "Behold the Lamb of God". The list is the calendar's, nothing is chosen here: `gospelAfterStory`, `lib/today/firstScreen.ts`. `lib/today/__tests__/storyGospel.test.ts` asks every day that has a story, over five years, on both calendars and in each Church's order.
- **January 6 has an icon of its own**: the Baptism of Christ from a Gospel book of Constantinople, 12th century, found by Saint Additions (`../../saints/theophany/README.md`). It stands in Ven's test build alone until a priest has looked at it once. It is set at 36% of its height, not at 50%: on a phone on its side the top of His head was cut.
- **The words "Tap to go on" answer a tap.** They did not, since Android 124: a tap on them was lost, one a finger's width higher went on. Found while a line was added beside them.
- **The maker of a picture is named on a story's first card**, in one quiet line, where the picture's license asks for it (Saint Additions' painted icons, CC BY 4.0). It opens the page of credits. The list is the saint's page's own: `saintPictureCredit`, `lib/credits/saintPictures.ts`.
- **A day without a saint's page can tell a story.** January 30, the Three Holy Hierarchs, is a feast with no page of its own. Its story goes by a name of its own, `three-holy-hierarchs` (`DAY_ICONS`, `lib/today/firstScreen.ts`). Saint Additions writes it. Until then the day stands as it did.

## "What will you learn?", the sheet (N32)

**Built, and on the branch since January 2, 2027.** The first build that has it is the one after Android 130. Before, in Android 123, and after:

![The card, the sheet and the practice, before and after](learn.webp)

| What | Why | What it does for the reader |
|---|---|---|
| **One field in place of four pills.** "A verse, a quote or your own words". A reference shows its verse at once, in the words of the reader's own Bible. A longer line can be looked up in the Fathers. Anything can be kept as it is | The pills asked what kind of thing it is, before a word could be written | They write what they have in mind, and see what it is |
| **What they are learning stands as cards**, each with the face of who wrote it, the first of its words and the three marks of where they are | It was a plain list of lines under a box: "could look way better" | How far each one is, at a glance |
| **The four sets each have their icon** and a line with a part for each of their lines | They were four rows of text | The Creed looks like a way to go. A part of the line lights for each line begun |
| **A line of a Father stands beside his face** | It stood without one | They see who is speaking |
| **One sheet with two views.** The card that is tapped opens, and its picture grows into the practice. Change folds it back into its card | One sheet opened over another | One place. The phone's Back undoes one step, and never throws them out |
| **The words are read whole first, and then hidden.** They stand large, and as large as their number allows | It began with holes in words nobody had read yet | It is how a verse is learned from a book |
| **One thing to do, always at the foot:** Hide. Then Show the words. Then Not yet, or I know it. Then Done | Three buttons and two links stood in a row | The thumb stays where it is |
| **Each word comes and goes in its turn**, from the first to the last, as the eye reads | They all changed at once | It is a calm thing to look at, and the eye knows where to be |
| **The answer is a moment of its own.** The plates leave the words one after another, the check is drawn, and a line says when it comes again | It was one more line of gray text | Something is finished |
| **A reader's own words** stand in the middle of the sheet, with no picture and no name over them | They are nobody's but the reader's | Quiet, and theirs |

**Two things changed on Today's card with it.** An answer there folds the card gently; before, all that stood under it jumped up 239 px in one frame. And the card under the sheet changes only as the sheet changes, never in front of the reader's eyes.

**What is not new:** choosing is open to everybody, and checking the words is Plus, with its lock shown, as it was. What a reader learns is kept as it was kept, on the device and in the account. No line is the app's own: a verse is the Bible's, a Father's line is the book's, with its place under it.

### How it is built

- **Where:** `components/learn/`. `LearnSheet` is the sheet and the way between its views, `Choose` the list, `Ask` the field, `Practise` the practice, `Blanks` the plates (Today's card has the same), `LearnSheets` what a page mounts. `learn.css` beside them.
- **The faces:** `lib/remember/faces.ts`. A verse has the Evangelist, the Apostle or the prophet of its book; a Father his own face, the one his works wear in the Florilegium; a set its icon. Nothing here is a new picture.
- **New words:** three, `learnNew.` in `en.json`, with `lib/i18n/waiting/learnNew`. Admin's chat writes the other twenty languages.
- **Undo:** a card taken off comes back to the place it stood at, and is brought into sight.

### What was checked

On the app's own export as a test build, January 2, with one made-up reader:

| Looked at | Result |
|---|---|
| The whole way of a new reader (`scripts/learn-walk.mjs`) | All 90 promises kept, with motion and without. Its 23 pictures pass the house's rules (`--stills`) |
| Every tap in it, photographed frame by frame (`../checks/turns.mjs`): 25 taps, with motion and without | No cut, no empty frame, nothing jumps |
| The list, the hidden words and the finish in 22 looks; every state in Light | Right |
| 360 by 640, 740 and 800, 390, 412, 434; 768 and 834; a phone on its side | Right. On its side there is no picture, and the button stands beside its line |
| The largest letters, Arabic, German and Russian | Right |
| Without Plus, with no connection, on an older phone | The lock stands where it stood. A line says that a search needs the internet. With the machine six times slower, the sheet opens with 3 frames lost of 40 and scrolls with none; a card opens into its practice with 5 of 31; Hide and Show lose 1 of 27 each. Android 123's sheet lost 3 of 29 as it opened |

**Not looked at:** a real iPhone, a real Android phone, a real tablet.

**For who measures a sheet next:** `../checks/sheets.mjs` opens both (`learn`, `practice`).

## Found on the way, for others

- **Theology:** today's app says "commemorated today" of the excommunications of 1054, the sack of 1204 and the fall of Constantinople too. Sent; they stand with their date alone until its new words come.
- **Saint Additions:** February 15, Apostle Onesimus: his picture is the scene of his beating. A portrait would be better on Today. Sent, with the shelf of scenes: whoever writes a story picks from it.
- **The fixes:** Christ's head cut on today's last card, `heads.patch`. Sent.

## His notes, line by line

**N33, the saint of the day.** "revamped in UI design and what it shows", "high retention, engaging, and looks visually appealing and minimalist", "clicking the saint of the day tells its story in a engaging and brief way. 1-10 cards. similarly to a Instagram story card", "contextualized to the users personalized options they picked at onboarding"

- Done: his icon is large, and under his name stands the first line of his story. A tap tells it in nine cards, with old photographs of where he lived.
- Done: the last card's button goes by what the reader answered in the first steps.
- Done, January 2, after Android 124: no day shows a large empty plate. Android 124 did on more than half the days of the year, and January 1 was one of them.
- Done, January 2, after Android 127: the stories of January 2 to 5 and 7 to 17 are in, as Saint Additions writes them (two of them wait for a priest). Each opens on Today on the day its first card names, by the reader's own calendar. Several saints are kept more than once in a year: on seven other days of this one the card would have said a wrong date. On the saint's own page his story opens on any day.
- Done, January 2, after Android 128: a story ends at the saint's own Gospel, where the calendar names one.
- Open: the next stories, by Saint Additions.
- Asked later, by the Overseer: whether the whole day is told so, or the saint alone.

**N34, "this section of today could be revamped and redesigned ... if it needs to be removed and some parts changed then so be it".**

- Done: "Pray" and "The Church today" are gone. The hour's prayer is Begin, and the saint, the fast and the readings stand once, on the first screen.
- Done: one card asks at a time. The day's verse is a picture with its words and four buttons. The page is more than a quarter shorter.

**N5, "the florigelium design on here revamped".**

- Done: the grey box is gone. The page ends with one word, with the face of who said it, the book it is from, and a button that makes it a picture. A reader who gathers sees their own lines there; who has none yet, a day of the Church's history or a Desert Father.
- Done: no line is cut in the middle any more. A very long passage opens by its first sentences.
- Not here: the Florilegium's own page is N12, in the chat of a reader's own pages.

**N21, "streak system looks good but could be more technical and 'active'. 7 days to 40 days is impractical for example. and the design could incorporate a better CTA".**

- Done: two and three candles at 14 and 21 days; after 40, a mark at 60, 80 and 100, then every 50. The bar says how near the next is: "3 days to the Candle".
- Done: one button at a time. The hour's prayer, then the saint, then the Gospel.
- Done: the flame moves when the day is kept, asks in the evening, and breathes at rest (`../flame/`). From 6 PM the line by Begin says what Begin keeps.
- Done: the overall look is kept, on the darker ground he asked for. A day that was held for the reader is named, so a dimmed Thursday is no riddle.

**N32, "the verse remember design system could look way better and so does the widget".**

- Done: the card. The words first, a blank opens where it is touched, one button, then two answers, and a line that says when the verse comes again.
- Done, January 2, after Android 128: the sheet "What will you learn?" and the practice it opens, made new. One field in place of four pills, what is being learned as cards with a face, the four sets each with their icon, and one thing to do at a time.
- Done: an answer on Today's card folds it gently. In one frame it threw all that stands under it 239 px up.
- Not here: the widget on the home screen goes with N71, in the fixes' chat.
