# Orthodox History

His notes N16 (Orthodox History) and N17 (From Bartholomew back to Christ), built by Theology's chants and history chat from January 2, 2027, on the one design. **How each note stands, line by line, is at the end.**

| Part | State |
|---|---|
| **Orthodox History, its ages, and the foot of every event** (N16) | On the branch since January 2 |
| **From Christ to today: twelve Churches and their bishops** (N17) | On the branch since January 2, **in test builds alone: his priest reads it first** |

![Android 123 above, and now: the front, further down, an age, the foot of an event](history.webp)

## Orthodox History: two thousand years in one look

His words: "same with Orthodox history redesign. i want structure, simplicity, and better formatting and flow". It goes with what he wrote of Chants: no pills, and a good first impression.

| What | Why | What it does for the reader |
|---|---|---|
| **The history begins on the first screen,** with Pentecost as wide as the page | A count, "Continue at ..." and a Filter stood before it, each in its own style, and the first large picture began two thirds down | They see what this is about before they read a word |
| **Eleven ages, each a picture, its years and its name,** in the order of time | It was one list of every event, fifteen screens long | The whole of it in three moves of the thumb. A newcomer sees where the Church has been |
| **Each age is shown by the event that opened it** | Somebody had to choose a picture for each, and a choice says which event matters most. The first one is nobody's choice | The picture, the first year and the order say one thing |
| **It ends with the Liturgy today, in an ordinary parish,** and that door opens "Your first Liturgy" | The list ended with a quarrel of 2018, and then stopped | It is not over. The next page of it is a church near them |
| **No filter and no pills.** The search in the bar finds every event, and by the saint in it: "Constantine" finds the Edict of Milan | A filter asks a question before anything is seen | Nothing to choose, only to look |
| The map stands at the foot, as it was | It shows the same events by place | The other way in, for who thinks in places |

## An age: a chapter, not a stretch of a list

| What | Why | What it does for the reader |
|---|---|---|
| **A page of its own:** its years, its name, one sentence on what it was | The sentence stood over a long run of rows, and was past in a moment | They know where they are, and when |
| **Its first event large, the others as rows:** a picture, the title whole, the date | Titles were cut, and pictures were small | They choose with their eyes |
| **The next age waits at the foot** | One long page had no ends, and so no rests | They read on from Pentecost to today without going back |
| **The picture goes with them:** from the front into the age, from the age into the event, and back to where it was | Every page switch is a transition, and it says where one is | They are never lost |
| What is new in this version wears its thin red line, and its age says "New" on the front | It was told at the door and then not found | It is two taps away, and marked on both |

## The foot of every event

"The chain of events", what else Purify has on it, and the events before and after were words alone, cut by dots. **Each is a row with its picture now,** the same row as on an age's page. So the history reads on from the foot of all 42 pages. What an event's page says above that, and its four parts, is as it was: neither note speaks of it.

## On a tablet and a computer

Four ages to a row, and Pentecost as tall as two rows. On a computer all eleven stand in one look, seven to a row, and an age's name and sentence stay at the side while its events pass.

## What went, and where it is

"42 events across 11 eras", "Continue at ...", the Filter with its kinds and its slider of centuries, the thin line with its dots, and the sheet that came up before an event's page. Nothing of the history itself: every event has its page at the address it had, and **on the website an old link still opens the same age or the same event** (`next.config.ts`). Today still says "Continue in history", and it leads to the event they opened last. The code is in the branch's history, last whole at `7ed0b868`.

## The pictures

Two cuts of each event's own picture, from the large one the app has already: one for the front (eleven and today's, 540 by 648) and one for a row (41, 216 square), each cut by eye, a whole face in every one (`scripts/history-tiles.mjs`). `public/history/media/front/` and `small/`, **0.7 MB and 0.5 MB, streamed from the website as every picture of the history is.** A test build carries them until they are live. Rights: `docs/licensing/HISTORY_MEDIA.md`, "The ages' pictures". The one new photograph is of a parish in Indiana, and its author and licence stand under it.

With no signal every frame holds its own picture a few pixels wide, never an empty box.

## How it is built

- `lib/history/ages.ts`: the ages, what opens each, where a door leads. An age of one event (the mission to Alaska) opens the event itself.
- `components/history/HistoryFront.tsx`, `AgePage.tsx`, and what they share, `AgePieces.tsx`; the stylesheet beside them, `ages.css`. The foot: `EventRelations.tsx`.
- The ages are written ahead for the website and inside the apps, so they open with no signal.
- **A name in a tile parts a long word only where a whole line is too short for it** (`TileName.tsx`), read in all 21 languages at five widths. In an age's bar stands its whole name, and its short one where the bar has no room for it (`shortTitleKey`, `components/nav/MobileTopBar.tsx`).
- **No new word.** All of it was in the 21 languages already. Words nobody says now stay in the catalogs: `study.history.` `continueAt`, `chooseEra`, `eraCount`, `timelineLabel`, `filterWithCount`, `shownCount`, `noMatch`, `countLine` and `category.*`.

## What was checked of it

On the app's own export (Android, test build), January 2, 2027:

- **By eye:** beside Android 123; Dark, Light, True black, Roses and Christmas 2026, on his phone and on a tablet; 360 wide; Arabic; large letters. The moves frame by frame: into an age, into an event, and back.
- **The design's check** in every look, with the pixels read, on the front, two ages and an event's page: no fault, and every word measured on its own ground.
- **No word is cut** at 100, 160 and 200 percent letters, in English and Arabic. It had found one, "years" in the map's button at 160: the button takes a second line now.
- **On an older phone** (six times slower, turn about with Android 123): there 546 ms after the tap, where it was 745. A scroll loses 1 frame, where it lost 5.
- **With motion off** nothing moves on the front, an age or an event, nor on the way between them. A pressed card only dims.
- **The walks of the export:** the history as a whole, an event opened from a list and back to its place, the old links, the pictures and their rights, Arabic, large letters, and four iPads, standing and on their side.
- **The website built,** and its own test of the history walked over it: the ages in order, in and out and on to the next, and the addresses the one long timeline wrote.
- Types, lint and the whole unit suite: 21,871 passed at the first run, and the five that still read the old page were mended and pass.

Not checked: a phone in the hand, and an iPhone.

## From Christ to today: one line through every man

His words: "better redesign for this also". The old page was all text, and nothing on it showed the line, which is the point of the page.

![Android 123 above, and now: the front, the twelve Churches, further down, one Church's line, one man of it](lines.webp)

| What | Why | What it does for the reader |
|---|---|---|
| **The door on History's front is the thing itself:** Christ, and from Him one line that turns to four Apostles | It was a row with a small icon, "From Bartholomew back to Christ" | They have understood it before they read it |
| **The page begins with Jesus Christ,** His icon the largest, and His words: "Go ye therefore, and teach all nations." From Him the line goes down | The old page began with the Patriarch of today. Christ stood at its foot, sixteen screens down, as a name | They look down the line and see Who it comes from |
| **Twelve Churches, each with the saint it began with and its bishop today,** all one size, by age and never by rank. Rome stands among them, until 1054 | Only Constantinople had a line | Whoever they are, their own Church is there, and none stands over another |
| **A row under the title, "In plain words":** what a bishop is, and how one follows another, in three sentences | Somebody who is new does not know what they are looking at. It is the councils' row, and one choice for both | It is open for them, and one closed line for a reader who has said that they are Orthodox |
| **At its foot stands the other half of His saying:** "I am with you alway, even unto the end of the world." | The page ended in its sources | They read by Whose promise it goes on |

**One Church's line**

| What | Why | What it does for the reader |
|---|---|---|
| **One line from Christ through every man,** and it never breaks: 1,408 bishops in twelve lines | Names and years stood in a table | They follow it with the thumb, from Christ to the one who serves today |
| **A saint with an icon has his face on the line.** A saint without one has a larger name. Every other man has his name and his years | The first face came nearly five screens down, as large as a stamp | They meet people on the way, not a list |
| **Years without a bishop are told in a sentence, on the line itself** | An empty stretch reads as a mistake | Nothing is hidden, and nothing has to be guessed |
| **A younger Church goes back through its mother:** Bulgaria, Serbia, Romania and Russia through Constantinople, which opens there | It is how each of them came to the Apostles | They see that the line is one |
| **Every man opens.** A saint opens his page among the saints. Every other man has a page now: who came before him, who after, and what is known of him | Only the saints opened | No name is a dead end |
| **The picture goes with them:** Christ from the front, a Church's saint into the first place of its line. Back returns to the very man | Every page switch is a transition | They are never lost in a long line |

**On a tablet and a computer** the line runs across, row after row, through the middle of the icons: it comes in from one edge of the screen and goes out over the other. The twelve Churches hang from one trunk, four to a row, six on a wide screen. On a computer Christ stays at the side while the whole of it passes.

**Where it stands until his priest has read it.** `lib/history/linesOpen.ts` opens all of it in a test build, and nothing of it anywhere else: the website and the stores' builds keep the old page, its door and its address, and an address of the new pages is not found there. What is to do on the day it opens is written in that file.

### Lines that wait for his priest, and where each lives

The ten questions on the lists: `docs/plans/theology/lines/for-a-priest.md`. Besides them, every line around the lists:

| The line | Where |
|---|---|
| What a bishop is, in three sentences | `clarity.line.says`; what it rests on: `../prayers/history.md` |
| "From Christ to today", over the twelve | `study.history.succession.fromChrist` |
| Christ over every line, and His icon | `Christ` in `components/history/line/pieces.tsx`; `CHRIST_ICON` in `lib/history/lineWords.ts` |
| Matthew 28:19 at the head and 28:20 at the foot, over all Churches alike | `HE_SAID` in `lib/history/lineWords.ts` |
| "The line of Constantinople goes back through here" | `study.history.succession.through` |
| "In the line of the Church of Greece", on the page of a man whose Church is a land | `study.history.succession.inLine` |
| "Its bishops in turn, from St. Andrew to Bartholomew today", over a line and on the door to it | `study.history.succession.lineLede`, `.lineLedeUntil`; `LineDoor` in `components/history/line/Man.tsx` |
| What is told of Jeremias II and of Nestorius | `MEN` in `lib/history/men.ts` |
| Why no name stands in some years | `study.history.succession.gap.*`; the years in `GAPS`, `lib/history/lines.ts` |
| How sure each list is | `study.history.succession.sure.*` |
| Who stands in each list, in what order, and who is called a saint | `data/history/succession/`, and Constantinople's in `lib/history/succession.ts` |

### Its pictures

The icon of the saint each Church began with (twelve, and four of them in a small cut for the door), Christ the Pantocrator, and the frescoes of Constantinople's first bishops: `public/history/media/churches/` and `line/`, **1.6 MB and 1.2 MB, streamed from the website once it is open there.** A test build carries them. Every other face is the icon of the saint's own page. Rights: `docs/licensing/HISTORY_MEDIA.md`, "From Christ to today".

### How it is built

- `lib/history/lines.ts` reads the twelve lists; `churches.ts` says what stands over each; `linePictures.ts` which face is whose; `men.ts` what is told of a man, each fact from a named book.
- `components/history/line/`: the twelve (`Churches.tsx`), a line (`ChurchLine.tsx`), a man (`Man.tsx`), the door (`LinesDoor.tsx`), and `line.css`. The line is borders and quarters of a ring: no picture, no script, and nothing on these pages moves.
- **In the apps a man of whom nothing is told yet has no file of his own:** one page opens for all of them and reads his Church's list (`/history/apostolic-succession/<church>/man/?who=<his name>`, `app/history-data/`). Over a thousand files with two names and a date in each would be weight for nothing. On the website each has his own address.
- **One new line,** the row in plain words, in English alone until he has read it (`lib/i18n/waiting/clarity`). All the rest was in the 21 languages already. A man's name and what is told of him are in English for now.

## What was checked of it

On the app's own export (Android, test build), January 2, 2027:

- **By eye:** beside Android 123; Dark, Light, True black, Roses and Christmas 2026, on his phone and on a tablet; 360 wide; Arabic; large letters. The moves frame by frame: from History to the twelve, to a Church, to a man, and back.
- **The design's check** in every look, with the pixels read, on History's front, the twelve, three Churches' lines and a man's page: no fault.
- **The line never breaks.** On each of the twelve it was followed pixel by pixel, from Christ to the last man and on to His promise. On the page of the twelve its color reaches every one of them.
- **No word is cut** at 100, 160 and 200 percent letters, in English and Arabic. It had found long words past the edge at 200, on two events' pages and an age's: every page of History breaks such a word now.
- **With motion off** nothing moves, and Back returns to the very place one left.
- **The walks of the export:** 1,408 bishops, each Church's line run through to its end; the pages opened with no signal, a man without a file of his own among them; Arabic; four iPads, standing and on their side.
- **The website built twice.** As it goes out, closed: its own test finds the old page, and none of the new addresses. It had found a bishop's address that broke where it should say "not found"; mended. And once with the lines open, for a trial: every kind of address answers, and a name nobody bore is not found.
- Types, lint and the whole unit suite: 22,194 passed. The one that failed had found two costly rules in the new stylesheet; they are mended, and it passes.

Not checked: a phone in the hand, an iPhone, and how fast a line opens on an older phone.

## His notes, line by line

**N16, Orthodox History**

| His line | |
|---|---|
| "same with Orthodox history redesign" (Chants: "I don't like the pills and it doesn't look like a good first impression design") | Done: no pill and no filter, and the page opens on Pentecost |
| "i want structure" | Done: eleven ages, each a page, and each leads to the next |
| "simplicity" | Done: nothing to choose before one looks. One line over the history, where three things stood in three styles |
| "and better formatting and flow" | Done: every event a picture, its title whole, its date. From any page one reads on |
| Noticed: the timeline began halfway down the first screen | Done: it begins on the first screen |

**N17, From Bartholomew back to Christ**

| His line | |
|---|---|
| "better redesign for this also" | Done, in test builds: it begins with Christ, and twelve Churches stand on His line where one did |
| Noticed: it is all text, with no pictures | Done: thirteen faces on the first page, and on the lines every saint whose icon the app has |
| Noticed: nothing shows the unbroken line from one bishop to the next, which is the point of the page | Done: one line runs from Christ through every man. It is measured, not only drawn: no break in any of the twelve |
