# Pages put back into the books

A page lost from a book reads on as if nothing were wrong: a sentence stops, another begins, and a reader takes the two for one. Here is what was found, where it was read, and how a reader's own things in the book stay with their words.

## St. John Chrysostom, Homilies on the Gospel of St. Matthew

- **The printed book:** Nicene and Post-Nicene Fathers, First Series, volume X (New York, 1888). The scan: archive.org, `selectlibraryofn10auguuoft`; printed page p is image n(p + 27). Public domain.
- **What was lost:** 28 places, 16,141 words: sixteen of them a column or more of the print, four of 170 to 290 words, eight of one to six printed lines. Four homilies had lost their beginning and stood inside the one before: **53, 54, 58 and 79**. The book had 86 homilies; it has its ninety.
- **How it was read:** every line twice, the second time from the picture of the page without looking at the first, and the two laid beside each other by a program: 2,105 lines, 6 differences, each settled on the page. The same plates printed again in 1908 (archive.org, `aselectlibrary10unknuoft`, image n(p + 25)) were looked at where the type is worn. The Oxford edition told two readings apart; no word is taken from it.
- **What the print has wrong is kept**, and noted in the record ("thou will both see", p. 27; "deceivers", p. 203; "trangressed", p. 299).
- **Not read:** one mark after "be clean" (p. 325, left column, line 40), perhaps a full stop. It is left out.
- **Mended with it:** 47 words that stood broken in two where a printed line ended, seven that were dropped there, five places that stood twice, one wrong word, one lost mark, and the titles of homilies 27, 37, 74, 77 and 78, by the head each has in the print.

`john-chrysostom-homilies-on-matthew.json` is the record: each place with its words, its page and its image. Laid on the text as it was, it gives the text as it is:

```
node scripts/restore-pages.mjs docs/plans/update-notes/library/restored/john-chrysostom-homilies-on-matthew.json --root <a copy of the repository before the change>
```

### What a reader has in the book

A highlight, a note, a kept place and a link know a paragraph by its homily and its number. So a number that meant some words goes on meaning them, or is never used again:

- a paragraph before the first page put back keeps its number;
- from there to the homily's end each paragraph stands on a number the homily never had, and the old numbers stay behind, empty;
- what had stood in homily 52, 57 or 78 and belongs to 53, 54, 58 or 79 is there now.

`lib/saints/restoredPlaces.ts` says where each old number went. What is kept on a device is moved once (`lib/saints/carryMoves.ts`), a kept place as it is read (`lib/reader/position.ts`), and an old link as it is opened (`components/saints/useWorkPlace.ts`). A mark in a paragraph the cut ran through is laid where its own words are.

### The Bible's notes

The notes on St. Matthew's Gospel had the same gaps, since they are this text. 52 of them have their words again, and four have come that had no beginning to stand on: Homily 53 at 15:32, 54 at 16:13, 58 at 17:22 and 79 at 25:31.

## The other volumes

Every book of the library from the same series is laid against its scan in the same way. The list comes first; nothing is mended before the order is settled.
