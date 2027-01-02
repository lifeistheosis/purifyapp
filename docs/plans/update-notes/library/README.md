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

Reading is the Library in every language, wherever this section is named (N87). Its address stays `/reading/`, so every old
link opens as it did.

**Waits for a priest:** which passage answers each feeling (`lib/reading/voices.ts`). Each is a Father's own words, from
the collections that stand in the app already; what is new is that one of them speaks first.

**Wanted:** an Orthodox icon with clear rights for Theophany (from January 6), Great Lent and the Transfiguration. Until
then those seasons show their readings with no picture.
