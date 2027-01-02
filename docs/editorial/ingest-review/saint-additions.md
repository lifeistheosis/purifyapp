# Saint Additions' works: ingest review

Old texts that Saint Additions laid into the library for N52 (`docs/plans/update-notes/saints/`), and how each was held to its printed book. What is ours around a text is named with it.

## The Acts of St. Polyeuctus (`data/saints/polyeuctus-of-melitene/acts-of-polyeuctus.json`)

- **The book:** F. C. Conybeare, *The Armenian Apology and Acts of Apollonius, and Other Monuments of Early Christianity*, second edition (London and New York, 1896), pages 126 to 146, public domain. Scans: archive.org `thearmenianapolo00conyuoft` and `armenianapologya0000cony` (leaf = printed page + 12).
- **First reading:** the text of the two scans compared word for word, and each difference settled on the page image.
- **Second reading, January 2, 2027,** by one who did not lay it in: all 21 pages on their images against the file. No difference in words, spelling, capitals, punctuation, quotation marks or paragraphs. Two full stops (section 3, paragraph 4; section 4, paragraph 4, counted from 0) are commas in both machine texts and full stops on the page.
- **Printed so, and left so:** "are we to be parted from one another?" (133); "Thy" and "Thou" with capitals, said to Nearchus (135); "(For He spoke" (136); "what did He say to the thief" (138); "he commanded" (139); "dumb-foundered" (141).
- **Left out:** the introduction, the footnotes, the page numbers, and the italics of "i.e." (140).
- **Ours:** the titles of the five parts, and the notes above parts 1, 3 and 5.
- **What the translator tells of the text,** and where a reader learns it:
  - He made it from the Armenian, and filled it from the Greek where the Armenian breaks off ("in the church", 146, note 2) or lacks a name (128). In the source line.
  - The sermon was read about 363 to 365, with the older record inside it (123 and 124). In the note above part 1.
  - The lines that count the first three martyrs are an addition of the fourth century (145, note 4). In the note above part 5.
  - Its teaching on baptism is, he says, "of a gently heretical type" (125), and he prints the other words that an old Latin version has in this place. They are told whole to the priest. St. Basil stands beside it in the note above part 3, and **the whole work waits for a priest** (`docs/editorial-standards.md`, clergy item 44; `lib/saints/waitingWorks.ts`).
  - The Greek of the martyr's last words is another sentence (145, note 1): he asks Nearchus to remember their secret covenants. Told here alone.
  - "The fourth day before the ides of January" is January 10, and one Greek copy has January 9 (145 and 146). In the note above part 5.
- **Not read on images:** the introduction's first two pages (123 and 124), which were read in the two machine texts alone. Page 125 was read on its image.

## St. Athanasius in the Witnesses' Words (`data/saints/athanasius-the-great/athanasius-in-the-witnesses.json`)

- **The books:** Socrates, *Church History*, in the English of A. C. Zenos (*Nicene and Post-Nicene Fathers*, second series, volume 2, 1890): I.15 (page 20), III.14 (86) and IV.13 (103). Theodoret, *Church History*, in the English of Blomfield Jackson (volume 3, 1892): II.10 (74 and 75), III.5 (97 and 98) and IV.17 (120). Public domain.
- **First reading, January 2, 2027:** the text is the one of ccel.org, each word held to the machine texts of two scans of each volume (archive.org: `selectlibraryofn02schauoft` and `cu31924087124909`; `selectlibraryofn03scha` and `selectlibraryofn03schauoft`), and then read on the page images.
- **Second reading, January 2, 2027,** by one who did not lay it in: all six passages, typed from their page images, against the file. No difference in words, spelling, capitals, punctuation, quotation marks or paragraphs.
- **Printed so, and left so:** "[Athanasius]" in square brackets (I.15), which are the edition's own; "sent hither" (IV.13), where the sense asks for "thither"; "Sebastianus" (II.10), where the editor's note says "Probably Syrianus", and St. Athanasius himself names Syrianus (*Apology for his Flight* 24). The line above part 2 says so.
- **Left out:** the chapter headings, the footnotes and their marks. In III.14 what follows "subjected from Christians.", and in IV.13 what stands before and after the lines on him. Each place is shown by "[…]".
- **Ours:** the titles of the six parts, and the line above each.
- **Where the two differ, a reader sees both:** the words about the cloud (III.14 and III.5), and who said "Not far" (the same two). Where Socrates stands alone, the line above part 5 says what the older records have: a country house near the New River (Robertson, *NPNF* II 4, Prolegomena, section 9, note 85).

## Facts of the lives that no source gives

- **St. Domnica of Constantinople, "About 474"** (`lib/saints/saints.ts`): the year is the calendar's. The page that her life is read from (the OCA, January 8) gives none.

## Sayings of Abba Macarius (`data/saints/macarius-the-great/sayings-of-abba-macarius.json`)

- **The book:** E. A. Wallis Budge, *The Paradise or Garden of the Holy Fathers*, volume 2 (London: Chatto & Windus, 1907), translated from the Syriac, public domain. Scans: archive.org `paradiseorgarden02anan` (leaf = printed page + 9) and `paradiseorgarde02budggoog`. The volume has two books, and each numbers its sayings from one, so each citation names the book.
- **First reading, January 2, 2027:** seventeen sayings typed from the printed pages and compared with the machine texts of both scans. They differ in the accent of "Abbâ" and where a page's head falls into a saying, and in nothing else.
- **Second reading, January 2, 2027,** by one who did not lay it in: all seventeen typed anew from the pictures of the printed pages (`paradiseorgarden02anan`) and compared with the file by machine: 2,301 words, no difference but “Abba” for “Abbâ”. Every page number below was read on its page.
- **Two of one name.** St. Macarius of Alexandria lived in the same desert, and old collections sometimes take the one for the other. So each saying was looked up under Macarius of Egypt in the Greek collection (Migne, *Patrologia Graeca* 65, columns 257 to 282, through its Latin):

| In Budge | Pages | In the Greek |
|---|---|---|
| Book I, 30 | 11 | 16 |
| Book I, 156 | 34 | 27 (Abba Isaiah asks), and 41 (Abba Aio asks) |
| Book I, 186 | 41 and 42 | 39, without “as it is written” |
| Book I, 188 | 42 | 18, in other words |
| Book I, 189 | 42 and 43 | 40 |
| Book I, 232 | 51 | 20 |
| Book I, 402 | 92 | 8 |
| Book I, 446 | 104 and 105 | 23 |
| Book I, 451 | 107 | 11, without the prayer at its end |
| Book I, 452 | 107 | 35 |
| Book II, 4 | 150 and 151 | Not there. The Orthodox Church in America tells it of him (January 19) |
| Book II, 48 | 166 | 14 |
| Book II, 110 | 177 | 28 |
| Book II, 221 | 201 | 4 |
| Book II, 244 | 204 | 32 |
| Book II, 262 | 211 | 24, in other words |
| Book II, 353 | 224 | 12 |

- **Left out:** sayings that Budge gives to a Macarius and that were not found under this one (Book II, 172 to 174), or that belong to the other (Book II, 356); one whose end is obscure (Book I, 455); and others that say less.
- **Ours:** the titles of the parts, their order, the note of part 1, and "Abba" for Budge's "Abbâ". The running quotation marks at the head of each line are not printed.
