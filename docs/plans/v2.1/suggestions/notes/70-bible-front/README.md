# 70. The Bible's front page

**State, December 27, 2026: drawn and checked, in the apps' own build too,** by session_01VuYTwZr5xsFoc15thvSfBy. It waits for Edgar's yes. Nothing is built before his yes, and no app code is on the branch. `held.patch` lies on note 75's two (`../75-theology-computer/`), since the page wears their frame.

![](before-after.jpg)

Today, and drawn: the app on a phone, 390 wide, and the website on a computer, 1440 wide. A reader who stopped at John 6.

## What to ask him

| Title | `say` | `more` | `look` |
|---|---|---|---|
| The Bible's front page | Your open book under the moon, today's readings, and every book in plain rows. | One Begin reads the day's Epistle and Gospel, and the place where you stopped stands beside it. The Old Testament and the New stand side by side, so both begin on the first screen: today a phone has to scroll almost four screens to Matthew. On a computer the readings stay in sight while all 78 books pass. The apps get the same page. There is no switch between the Old and the New, since you had it taken off in October. I recommend yes. The risk: the numbers of chapters and the six doors "Begin where you stand" go, and on a phone the Old Testament is one long column. | `bible-before`, `bible-after`, `bible-computer-before`, `bible-computer-after` |

The pictures are in `ask/`, each a first screen: 780 by 1688 for a phone, 2000 by 1250 for a computer. "Before" is the same code without the change.

## In one look

**What to read now, where you stopped, and all the books by their names.**

| | Today | Drawn |
|---|---|---|
| **On a phone, in the app** (390 by 844): Genesis, from the top | 705 | 614 |
| Psalms | 1935 | 1754 |
| Matthew | 3340 | 614 |
| Books whole over the bottom bar on the first screen | 1 | 6 |
| The page, in screens | 5.9 | 4.4 |
| **On a computer** (1440 by 900): the first row of the books | 1142 | 257 |
| Psalms | 1903 | 301 |
| Books of the list on the first screen | 0 | 39 |
| The day's readings | Not on the page | First |
| The page with its foot, in screens | 4.5 | 3.2 |

![](whole.jpg)

The whole page: a phone today and drawn, a computer today and drawn. (The bar at the foot of a phone's screen floats in the middle only because the picture is of the whole page.)

| What | Why | What it does for the reader |
|---|---|---|
| **Today's readings first, by their names, with one white Begin** | Today a phone has them under a manuscript, and a computer not at all | One tap, and you read what the Church reads today. It leads on from the Epistle to the Gospel by itself |
| **Your own place beside Begin:** "John 6, Continue at v27 of 71", or John 1 for whoever has read nothing yet | It is the other thing a reader comes for, and it is said once | You go on where you stopped |
| **The Old Testament and the New side by side,** both from the first screen | On a phone the New begins almost four screens down | Matthew is as near as Genesis |
| **No switch between them.** The Overseer's brief had one | In October he wrote "cut out the whole entire Old Testament and New Testament selectors" and took that drawing (his note 65). `bibleIndex.test.ts` has held the page to it since. Side by side does what a switch was for | Nothing hides behind a tap |
| **Each book a plain row: its name, a finger tall, no box** | Today a computer has 78 small boxes, with white dots nobody explains | You read it like the first leaf of a printed Bible |
| **His own picture: the open book on a window sill, under the moon** | He picked it in November, and the app has never shown it. Nothing is written on it | The page says what it is before a word is read |
| **The picture stays low** | On December 24 he said "no to the top pictures" of the places Discover leads to: they moved everything down by a quarter of a phone's screen. Here it takes the place of the manuscript and its credit, and the books begin higher than today | Quiet at the head, and no scroll for it |
| **On a computer the picture, the readings and Begin stay at the left, and the books pass in three columns** | "Horizontal with its own optimized design rather than vertical" | All of it on one screen, and the way on is always in sight |
| **DM Sans, no serif, no box, no pill, no light** | His rules, and the hand of the front page, Theology and Job | It reads as one work with what he has chosen |
| **Reading plans and Your journal under the books,** as "Study tools" | Today they stand over the books. The page is for reading | Still one tap, no longer in the way |
| **Gone:** the boxes and their dots, the numbers of chapters, the six doors "Begin where you stand", the line of examples under the search, the small ornament and the word "Scripture", the manuscript with its credit | Each thing once. All six doors are books of the list, and the search's own line says what can be typed | On October 13 he said of this page: "this design has way too much stuff going on here" |
| **Kept:** the search on a computer, Susanna and the other passages under Daniel, the check on a book saved to hear offline, the sources word for word, every old link | Nothing a reader leans on is lost | |

**Other days and readers:** `states.jpg`: whoever has read nothing yet, a day with six readings (Lent, on the eve of the Annunciation), Holy Thursday with its long Gospel, the Light palette, and Arabic. **Other sizes:** `sizes.jpg`: the narrowest phone, a phone's browser, a tablet upright and on its side, a small computer.

**Weighed and not taken:** on a phone, each Testament in two columns, the New first. The page is shorter so, but Genesis begins a screen and a half down, and the New stands before the Old.

## What the apps would see

The same page: it is one page for all. The app's own bar says "Bible", so the page does not say its name again, and it opens on the picture. Then today's readings, Begin, the reader's own place, the Old Testament and the New side by side, the study tools, and the sources. On a tablet it has three columns, and on its side the computer's two parts.

The Bible tab still opens the reader's own chapter, as he chose in October. This page is behind "All books", a chapter's way back, and the foot of the site. It asks nothing new of the server, so it opens with no signal (tried in the apps' own build), and the apps in readers' hands today do not change: they carry their own page.

## Its words, and the clergy check

**No new word.** Every line is one the app has in all 21 languages, and a test holds that. **For a priest: nothing.** The readings are the ones the app already gives, in the order its own walk through them has, Epistle first; the books keep their groups and their order.

## The picture and its rights

`docs/brand/art/mist/picked/email-left-off.jpg`, his own, made in his Gemini and picked by him in November ("Where you left off", `docs/brand/art/PICKED.md`). It is made for the app the way his other pictures are (`scripts/art/build.mjs`), and nothing is drawn on it or changed in it. It weighs 14 KB, or 8 where a browser takes the smaller kind. It shows nobody, and no icon.

## The risk

- **His drawings are grey, and it is night in this one in the morning too.** Of the front page's, in the same grey, he said "perfect".
- **It is 1024 dots wide,** so on a large sharp screen it is a little soft. A Bible picture of its own has a prompt waiting (`docs/brand/art/PLAN.md`, "Section mastheads"): if he makes it at 2048, it goes in by one line.
- **On a phone the Old Testament is one long column** of 51 names, and the place beside its second half is empty.
- **The numbers of chapters go.** A reader who wants to know how long a book is sees it inside the book, where the chapters are listed.
- **Reading plans and Your journal stand lower,** so fewer will meet them here, and the plans are Plus's. Both stay in a chapter's own sheet and in search, the plans in the foot of the site, and the journal in You.
- **A day with more than two readings,** most of Lent among them: on the website's first load the second row of readings comes a moment after the page, and on a phone the books move down by it, once (60 points for three readings). The server cannot know the reader's day. In the apps, and from page to page, all of it is there at once: the page is drawn on the device, which knows the day.
- **In the app on a tablet on its side** the bar's title stands a little to the right of the page's edge. The bar is one for every page, and not this note's to change.

## Checked

- **`checkMock` with pixels,** seven palettes, nineteen screens: the website at 360, 412, 768, 1024, 1280 by 720, 1366 by 650 and 1440; the app at 360, 390 and 412, and on a tablet upright and on its side; in Arabic at 390 and 1440; in Georgian at 360 and 1024; a day with six readings, Holy Thursday, and a reader with books saved to hear offline. All pass.
- **Its by-eye list.** Built from the app's own pieces: its bar, its search, its walk through the day's readings, its mark on a saved book. The arrow and the glass are from the app's icon file (`components/ui/icons`). Plus is promised to nobody: the journal is every reader's, and the plans' page says Plus on each plan. No sample word: every line is the app's, and the day's readings are the real ones of the day in the picture. No new line.
- **By eye** at 320, 360, 390, 412, 768, 820, 1024, 1180, 1280 by 720, 1366 by 650 and 1440; on all seven palettes; in Arabic and nine other languages; on days with one, two, three and six readings, and on Holy Thursday. The picture goes into the night without a ring: the dark lifted fourteen times shows none.
- **In all 21 languages** at 360, 390, 768, 1024 and 1440: no word is cut in two, nothing runs off its side, both Testaments begin on one line, and Begin keeps one line.
- **A reader's hand,** on the built website: Begin opens the first reading, with the second next in the app's own walk; a tap on the last reading begins there; the reader's own place opens at its verse, and a broken one on the device goes to John 1; the search opens with the keyboard in it; a book opens and the way back lands at the same height; Susanna opens under Daniel; an old link with a verse goes on to it; on a computer the readings stay in sight while the books pass; the keyboard goes in order and its ring is seen. No error on the way.
- **Nothing moves as the page opens,** on a phone and on a computer, but for the days in "The risk". This check caught one fault: the outline that waits for the page was shorter than a computer's screen, so the site's foot showed under it and dropped away. It is mended.
- **For readers who cannot see well** (WCAG 2.1 AA, the app's own check): eight screens pass, on the built website.
- **With all three patches together, on the branch as it stood at 12:49 UTC** (`d5120dd3`): types are clean and the whole unit suite passes, none failing. On the morning's code (`41d8e642`), with the same page: the whole lint is clean, and the website and the apps' build are cut. On the newer branch only the changed files were linted, and neither build was cut again.
- **The app's browser tests** of the phone, the tablet, the Bible and three other parts: 42 of 46. The four that fail do not touch this page, and are old: "Found on the way".
- **The apps' own build,** cut the gate's way (`scripts/gate/export.mjs`): it passes its own guards, 220.5 MB, under its ceiling of 240. **Its walk** (`scripts/export-walk.mjs`), the seven parts that open this page or stand beside it (8, 22, 25, 27, 28, 32, 81): 248 checks, all pass. Section 27 is this page's own and new in the patch.
- **The page in that build, opened as a phone opens it, with no signal** (`app.mjs`): at 390 and 360 and on a tablet on its side, on an ordinary day, a weekday of Lent, a day with six readings and Holy Thursday. All the day's readings and the reader's own place stand in the first frame, nothing moves, his picture is in the build, nothing runs off its side, and Begin opens the first reading. Looked at: it is the page drawn here (`in-the-app.jpg`).
- **Not checked:** a real phone, Safari, a screen reader, a native reader of each language.

## For the build

1. **It goes on after Theology and Job,** which have his yes and their builder: their patches as they stand in note 75, or as they were built, then `git apply --3way --index` this `held.patch`. On `d5120dd3` all three lie without a clash. It was cut again there at 12:50 UTC, for one line of one test that the branch had changed; the page is the same to the letter.
2. **Nine old parts leave with it,** the ones only this page used: `components/mobile/{BibleMobile,BibleBooks,BibleAppointedToday,BibleMobileContinue,BibleStudyRow}.tsx` and `components/bible/{BibleContinueDesktop,BibleStudyLinks,CategorizedBookList,StartHereStrip}.tsx`. They are in git before the build's commit.
3. **Left standing, for a tidy later:** `components/mobile/SectionMasthead.tsx` has no page left, and the words `bible.startHere.*` and `bible.appointedToday` none either.
4. **For the website alone, before the apps' next version:** the page needs nothing of the server and changes no address, so the apps in readers' hands are not touched.
5. Pictures and checks again: `look.mjs`, `check.mjs` (with `AXE=1` for readers who cannot see well), `langs.mjs`, `hand.mjs` and, on the apps' build, `app.mjs`. Each says in its head how it is run. On a cloud machine the export's walk wants `PW_CHROMIUM=/opt/pw-browsers/chromium`.

## Found on the way

- **On the website at 360 wide, signed in, the menu button of the top bar runs 12 points past the edge.** Three buttons, the menu and the name do not fit. Seen in this copy on `/bible` and on `/saints`; the live site has the same bar. From 390 up it fits, and so it does for whoever is signed out. The bar is not this note's.
- **Four of the app's browser tests ask for what is no longer there,** with or without this page: `mobile-shell.spec.ts` for the line "Private on this device" on `/account`, which left on December 20, and for a Discover that does not move, which the website's own bar does move under the app's name (the live site by the same 0.11); `history.spec.ts` for the old title of `/history`; `meta-pages.spec.ts` for three giving links on `/support`. They are for Updates.
- **On the weekdays of Lent today's page names only the first of the day's three readings** on a phone.
- **In a phone's browser today's page has no name in sight.** The drawn one has.
