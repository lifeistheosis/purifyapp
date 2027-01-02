# The Library (notes 24 and 87) and Ambience (36 and 37)

Commentaries' pages, built straight on the branch, page by page (`../all-in.md`). This file says what each page is now,
why, what is still missing, and ends with his words line by line.

## Page 1: the Library's front page (`/reading/`)

| What | Why | Where |
|---|---|---|
| An open book at the head: a saint's icon on one page, on the other the words the reader stopped at, or the day's book at the words that say what it is | A library is opened at a book, not at a wall of posters. What a reader wants first is the page they left | `components/reading/OpenBook.tsx`, `useDesk.ts` |
| Its pages turn, under a finger or by the row of six books below it | The one motion of the page, and it is the motion of the thing itself. Two flat pictures turned about the fold, `transform` and `opacity` alone, so an old Android turns it as an iPhone does | the same |
| The words where the reader stopped are kept on the phone as they read | The book lies open where it was left, without opening it | `lib/reading/lastWords.ts`, `pageWords.ts` |
| "How long do you have?" 5, 10, 20 minutes, 1 hour: one shelf | His "I want short reads at the top", as a question | `TimeShelf.tsx`, `lib/reading/deck.ts` |
| The season, with its feast's icon across the card | The Church's year, in a picture, and not only in a row's name | `SeasonCard.tsx`, `lib/reading/seasonPictures.ts` |
| "How you feel": a Father's answer stands in the card | His "a section for emotions": the answer, not a door to it | `Feelings.tsx`, `lib/reading/voices.ts` |
| The Fathers, by their faces | Who wrote the books | `Fathers.tsx` |
| One list for the rest: Your books, Themes, By tradition, the councils, paths | Fifteen shelves of posters were here. The themes and the traditions have a page each | `Places.tsx`, `/reading/themes/`, `/reading/traditions/` |
| A cover is its picture alone, four by five, and the title stands under it, whole | The thin line he photographed was the seam of the two shades that held the title on the picture. No title on it, no shade, no line | `components/covers/BookPicture.tsx` |
| The search finds rows: the picture, the whole title, who wrote it, how long | The titles were fitted into covers three across | `ReadingSearch.tsx` |

## Page 2: a book's own page (`/saints/<who>/<book>/`, `/councils/<council>/<document>/`) and a feeling's

| What | Why | Where |
|---|---|---|
| A book opens at its title page, and lies open there: the picture on one page; on the other its name, who wrote it, how long, how many chapters | His "cleaner UI", and the front page's own motion carried on: the book that was tapped is the book that opens | `components/reading/BookFront.tsx`, `front.module.css` |
| Every chapter has a name | His photo of The Abgar Documents: twenty bare numbers. The edition's own title; where it prints none, the chapter's own first words, whole, in the letters of what is read. Nothing is written by us | `lib/reading/chapterLines.ts`, `incipit.ts` |
| The chapters inside a long part are listed too | On the Incarnation is one part of two and a half hours, and its fifty-seven chapters were in no contents at all | the same |
| "Canon I" says under it how it begins | Most of the councils' canons, and the prophets' chapters, have a number for a title and nothing more | the same |
| The contents rises over the page, by name, and a long book is searched: a word, or a number ("88" finds Canon LXXXVIII) | One place to choose from, the same on the page and in the sheet | `components/saints/WorkContents.tsx`, `ChapterRows.tsx` |
| The leaf turns from one chapter to the next, and back | The motion of the thing itself: two flat pictures turned about the edge, `transform` and `opacity` alone. With motion off the next chapter is there at once | `lib/reading/turnLeaf.ts`, `turn.css` |
| At the head of a chapter: the book's name small, "Chapter 5" large. The edition's own "5." is left off the page, and the line that says where it is printed goes to About this book and with every copy | His yes of December 26 (`../../reading-room/README.md`) | `components/saints/WorkHead.tsx`, `MarkedText.tsx`, `lib/reading/citedAs.ts` |
| Back returns to the line that was tapped: a canon in the contents, the foot of the chapter before, the paragraph that was being read | The step was heard a task late, so on a working phone the page stood 300 to 1,100px off, in every book and every council's document; and Back from a second chapter stood at the top of the first. The app's own Back is pictured there, as it is between pages | `lib/nav/partStep.ts`, `lib/ui/returnPlace.ts`, `useWorkPlace.ts` |
| A chapter's end: the cross, "Chapter read", and the next chapter by name | It was a name over most of an empty screen | `PartEnd.tsx` |
| A book's end: the cross, the book's name, "You have read this to the end.", then more like it, and where its words are from | His yes of December 26 | `PartEnd.tsx`, `MoreLikeThis.tsx` |
| About this book says the title once, with what the book is, whole | His photo: the title stood on the cover and again under it, and the description ended in dots | `AboutBook.tsx` |
| Nothing counts as begun until the first words are read, and a book that was begun opens where it was left | A look at a title page is not a book on the reader's desk | `components/saints/useWorkPlace.ts` |
| A feeling's page is the same open book, then its passages, each on a card of its own, and the other feelings with their pictures | One shape for what is opened from the Library | `CollectionView.tsx`, `Passage.tsx` |

The pictures are the books' own. On a tablet and a computer the title page stands beside its contents.

Reading is the Library in every language, wherever this section is named (N87). Its address stays `/reading/`, so every old
link opens as it did.

**Waits for a priest:** which passage answers each feeling (`lib/reading/voices.ts`). Each is a Father's own words, from
the collections that stand in the app already; what is new is that one of them speaks first.

**Wanted:** an Orthodox icon with clear rights for Theophany (from January 6), Great Lent and the Transfiguration. Until
then those seasons show their readings with no picture.

**Mended after Android 127,** from the checker's list and the Overseer's: Back lands where the reader was, the book that
was opened stays whole behind the page that goes, and a long name in a row is never cut (`a031961c`). After 130: no list
changes its order while the reader is away. What was read moves down on another day, or the next time the app is opened
(`lib/reading/visit.ts`).

## The pages that were lost from a book

St. John Chrysostom's Homilies on St. Matthew said "the complete ninety homilies" and showed 86. Four had lost their
beginning and ran on inside the one before, and 28 places had lost up to three pages of the print. They are back, word for
word from the scan of the printed page, all ninety homilies, each in its own place; a reader's place, highlight and note
stand on the words they stood on. What was lost, where it was read and how a place is held: `restored/README.md`. The other
volumes of the same series are laid against their scans now; nothing of theirs is changed before the order is settled.

## Page 3: Ambience (over the Bible, a book, and the full player)

| What | Why | Where |
|---|---|---|
| The sound is a place: its painting stands large, whole, with nothing written on it | Six small photographs with a word on each were a list of files. One great picture is somewhere to sit and read | `components/player/AmbienceStage.tsx`, `ambience.module.css` |
| Ten sounds, each a small painting, in two rows of five. The one that is tapped grows up into the large one | All of them are seen at once, and the one movement of the page is the choice itself | `components/player/AmbienceSheet.tsx`, `lib/ambience/stage.ts` |
| A second sound comes in beside the first, which makes room. Each has its name and its own volume. A third takes the place of the one that began first | What his own picture shows, two sounds together, kept, and seen as two places side by side | the same |
| One round button plays what was heard last, and stops everything | In 123 a sound was stopped by finding its tile again | the same |
| Volume, balance and the timer are there from the first. Nothing opens, grows or goes | In 123 they came in at the first tap and threw the tiles 377 points down under the finger, then back. Now a tap moves the picture and nothing else | the same |
| Six new pictures for the six sounds: old paintings, one quiet palette, of one century | His tap of January 1: new pictures. Bright photographs stood next to a dark app | `public/audio/ambience/art/`, `docs/licensing/AMBIENCE_PICTURES.md` |
| Four new sounds: a fire, a night with crickets, a stream, and the wooden board that calls to prayer on Mount Athos | His "more ambience should be added" | `public/audio/ambience/web/`, `docs/licensing/audio-provenance.md` |
| A line under each name says what is heard and where it was recorded | They are real places, and it is short | `lib/ambience/ambience.ts` |
| On a computer, and on a phone on its side, the painting stands beside the sounds | One tall column was a phone's shape on a wide screen | `ambience.module.css` |

**The four new sounds stand in his test build alone until he has heard them** (`waits` in `lib/ambience/ambience.ts`). Any
other build shows the six, in one row, and it is the same sheet. They are fetched when they are played, so the apps do not
grow by them. His Yes to a sound takes its `waits` away; a No takes the sound out.

**What moves** is a picture that is drawn already, moved by a transform alone, so an old Android moves it without
drawing it again. With motion off each picture is simply there.

**Measured** on a processor four times slower, the same walk over Android 123 and over this
(`scripts/ambience-open-walk.mjs`), four times each, the middle of the four. In a second and a half an even motion draws
90 pictures: this is how many were lost, the longest stand still, and how often something jumped.

| | 123 | This |
|---|---|---|
| The sheet opens over the Bible | 22 lost, 242 ms | 18 lost, 150 ms |
| It closes | 25 lost, 125 ms | 23 lost, 125 ms |
| A first sound | 28 lost, 133 ms, **30 jumps** | 29 lost, 133 ms, none |
| A second with it | 43 lost, 217 ms, **24 jumps** | 29 lost, 125 ms, none |
| One of the two stops | 23 lost, 142 ms, **29 jumps** | 20 lost, 117 ms, none |
| The volume | 20 lost, 100 ms | 5 lost, 59 ms |
| The timer | 30 lost, 167 ms | 17 lost, 142 ms |
| The last one stops | 31 lost, 192 ms, **34 jumps** | 8 lost, 83 ms, none |

From the touch to the first sight of the sheet both take about a fifth of a second: it opens as fast as 123 did, not
faster, with ten sounds in it where there were six. Over the full player's picture and over Prayers they are level too.

**Found on the way.** Five rules of the stylesheets said "what comes after anything". When a small sheet left the page,
the browser read the whole page again for them, in the middle of the next sheet's rise: every sheet over every page paid
for it. All five are written otherwise, they choose the same things as before, and a test refuses a new one
(`scripts/lib/dear-selectors.mjs`, `lib/ui/__tests__/cheapHas.test.ts`).

**With care:** the wooden board's picture was made on Mount Athos, and the sea's painter is Greek. Both are on the
heritage list (`lib/marketing/heritagePictures.ts`): they stay in the app, and no store picture, post or advert shows
them, nor this sheet with them in it.

**Left the page:** the six photographs, Simonopetra over the sea among them, which was his own pick of November 13. They
are kept in `kept/ambience-photos/`, with their rights, and have a row for the Vault.

## His notes, line by line

| Note | His words, or what stands under them | |
|---|---|---|
| N24 | "better reading room system" | Done: pages 1 and 2 |
| N24 | "with reviews. ratings." | Not yet. In their place a reader says "This helped me" with a few words (his tap of January 1). Next, at a book's end. What others read of it needs a table and his yes, and waits for report and block (N58) |
| N24 | "cleaner UI" | Done for the front page, a book, a feeling, the themes and the traditions. Left: the councils' shelves, Your books, the reading paths |
| N24 | "new implementations" | Done: the book lies open where it was left, how long do you have, the day's book, a Father's answer to a feeling, the contents that is searched. Left: the cards for names and hard words |
| N24 | The chapters have no heading and no names | Done: every chapter of every book has a name |
| N24 | The title stands twice on the About sheet | Done: once |
| N24 | The description is cut off with dots | Done: whole |
| N24 | A thin line crosses the cover | Done: no title and no shade on a picture, so no line |
| N24 | Open: who may say it, and which new features come first | To be asked with its first drawing |
| N87 | "call it the library" | Done: everywhere in the app, in all 21 languages |
| N87 | Old links still work | Done: the address stays |
| N36 | "anbience design could be revamped" | Done |
| N36 | "more ambience should be added" | Done in his test build: four. He hears each before any reader does |
| N36 | "old ambience redesigned": the pictures, the sounds, or both | The pictures, his tap. The six recordings are true and free, and stay |
| N36 | Bright photographs next to the app's dark look | Done: paintings in quiet color |
| N37 | "slow and buggy and android" | Done: nothing is thrown about any more, and after the first sound every tap is smoother than in 123. It opens as fast as 123 did, not faster |
| N37 | "just ensure its smooth" | Measured, above, on a slowed processor. Not yet on an older phone in the hand: his own shows it first |
