# Orthodox History

His notes N16 (Orthodox History) and N17 (From Bartholomew back to Christ), built by Theology's chants and history chat from January 2, 2027, on the one design. **How each note stands, line by line, is at the end.**

| Part | State |
|---|---|
| **Orthodox History, its ages, and the foot of every event** (N16) | On the branch since January 2 |
| **From Christ down the line of bishops** (N17) | Next |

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
- **No new word.** All of it was in the 21 languages already. Words nobody says now stay in the catalogs: `study.history.` `continueAt`, `chooseEra`, `eraCount`, `timelineLabel`, `filterWithCount`, `shownCount`, `noMatch`, `countLine` and `category.*`.

## What was checked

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
| "better redesign for this also" | Next |
| Noticed: it is all text, and nothing shows the unbroken line from one bishop to the next | Next |
