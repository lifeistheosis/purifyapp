# The Reading Room and its one reader (his note 18)

**Where it stands:** begun on 2026-12-26 and **not finished**. Nothing is on his page, he has seen none of it, and nothing is built. No app code goes on the branch before 2.1's final build is cut on December 29. His words and what he has settled: `docs/plans/v2.1/talk-2026-12-23.md`, 6, 17 and 18, and `docs/plans/his-notes/all-in-2026-12-25.md`, row 18.

## Drawn so far

`node docs/plans/reading-room/mock.mjs [--only cards,phone,reader]` draws them again in half a minute, from the app export in `out/`.

| Picture | What it is |
|---|---|
| `img/reader-1440-before.jpg`, `img/reader-1440-after.jpg` | St Gregory on St Athanasius, chapter 5, on a computer: today, and in three columns with St Anthony's card open |
| `img/phone-before.jpg`, `img/phone-after.jpg` | The same chapter on a phone, the card risen from the foot |
| `img/cards.jpg` | The five cards, each under the words of the book that open it |

**Not drawn yet:** the switch that turns the lines off; the room; a book's end and its questions; the Bible in the same reader; the cards of a place, a word, a verse and an event on a phone; the card behind "monastic", which the dictionary already explains; Arabic. `--check` (`checkMock` on every palette) is not written, so none of these has passed it.

**Wrong in them now:**
1. On the map the close button covers "Constantinople" and the edge cuts "Jerusalem".
2. The place's card says only "Egypt". It should say what happened there: History holds two events at Alexandria, "Arius and the Outbreak of the Arian Controversy" and "The Estrangement of the Non-Chalcedonian Churches" (`lib/history/places.ts`).
3. The export they came from is older than the one top bar on every page (`6fb80288f`). Make a new one before the last pictures.

## What is weak today

Five readers in three shapes on a phone. On a computer only the Bible has its columns: the other four are one column between two empty sides, with no contents, Listen or settings in sight. The oration says its chapter three times before it begins (the head, the citation, "5.") and its title fills the top half of a phone. The room is about fifteen rows long, and the book a reader stopped in comes third or fourth. A book ends with "Amen." and small print: nothing says it is finished.

## The design so far, and why

| The choice | Why |
|---|---|
| **One screen, not two.** The Bible's own frame, given to every text. The Bible only adds its verse numbers and the Fathers, who stand in the right column | He allowed two at most, and one is enough. Readers know this frame already |
| **Left:** the way back, the cover with a thin track and the minutes left, Listen, five small tools, the chapters | The cover carries the title and the author, so neither is written again |
| **Middle:** the chapter's name, a short rule, the text alone | The text starts about 180 px higher on a phone. The citation moves to "About this book" and to what a copy carries |
| **The edition's own number, "5.", is not printed under "Chapter 5"** | It is the edition's numbering, not the Father's words. Say so to him plainly, since it leaves something out of the page |
| **Right:** empty until a word is tapped, then one card: its picture, its name, one line of facts, two lines, one door | His word: quiet until something is clicked |
| A fine dotted line at a word's first mention in a chapter, and the open one lit | His word. The lit one says which word the card belongs to |
| **On a phone** the card is the Greek word's sheet, already in the Bible: nothing dims, and the text still scrolls behind it | One kind of card from the foot, not two |
| Scripture in the reading letter, Purify's words in the sans | His yes of December 23 |
| "Read his life" opens the life in the same column (on a phone the sheet grows) | The reader never leaves the book. To be asked: he has not settled it |
| Under 1280 px the left column folds, and the card comes as on a phone | Three columns need the width |

**The risk:** the wrong saint under a name. A name is linked only where the text says which one, or where a person has checked it.

## Worked out, not drawn

- **The switch:** one row in the reader's settings (`components/bible/ReaderSettingsMenu.tsx`), beside "Keep scrolling into the next chapter".
- **The room:** the book he stopped in on the page's stage (its cover, the place, the minutes left, one white Continue, a quiet Listen). Then four shelves: ten minutes, this season, where to start, and by Father, as round faces (`components/theology/FathersShelf.tsx`). Every other row becomes a plain row at the foot. A reader with no book begun sees the day's book, as now.
- **The listening time** must be real, and no work is recorded yet (`data/listen/` is empty). A drawing says that its times are worked out from the voice's own pace in the Bible.
- **A book's end:** the lit cross of the chapter's end (`docs/plans/chapter-end/`), the book's name, "You have read this to the end.", and his first question with its three answers. Then, for a reader who may have it, the four others, "Not now" as easy to tap, and the privacy said before the first. In another language: "Would you like this book in Spanish?"
- **On his page, three asks,** each with before and after: one reader for every book, the room, a book's end.

## For whoever draws the rest

- `kit.mjs` opens a page of the export (`open`), renders the app's own pieces (`cover`, `icon`, `app.lamp`, `app.buildRoom`), puts a drawing in the page (`put`) and takes the picture (`shoot`). It stops if a picture in the drawing did not come.
- A reader's place is `purify:reading-progress` in the browser's storage (`lib/reading/progress.ts`), and what was read lately is `purify:reading-history` (`lib/reading/history.ts`). `open` takes both in `set`.
- The app sets `h1` to `h3` in its serif. A title in the sans needs `font-sans!`.
- Words that exist already: `reading.continue`, `reading.work.finished`, `bible.minLeft`, `bible.chapterN`, `saints.readHisLife`, `study.history.readFullAccount`, `today.verse.openChapter`, `history.map.title`, `reading.row.short`, `reading.row.begin`, `plus.notNow`.
- The words in the cards come from the app's own files, never from here.
