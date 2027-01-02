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
