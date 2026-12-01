# St Bede's Explanation of the Apocalypse (1878): how the text was read

The text in `scripts/sources/bede-apocalypse-1878.json` is Edward Marshall's
translation, *The Explanation of the Apocalypse by Venerable Beda* (Oxford and
London: James Parker, 1878), public domain. No clean transcription exists: the
only copy online is a Google scan (archive.org `explanationapoc00bedegoog`,
Google Books `r6UCAAAAQAAJ`), and its own text is uncorrected OCR. So it was
read here, 2026-12-01, at the owner's word ("Do all of it").

## How

1. Three readings of every page of the Explanation (scan pages 24 to 179,
   printed pages 11 to 172): the archive's OCR (`_djvu.xml`), Tesseract 5 on
   the page as scanned, and Tesseract on the page with its specks taken off
   (ImageMagick `-morphology Open Disk:1 -morphology Close Disk:1`). Seven
   pages scanned at a third of the size (88, 94, 102, 106, 140, 150, 156) were
   enlarged first.
2. `vote.py`: each word takes the letters two readings agree on, or the one
   reading that is an English word (a list of the words in the Fathers'
   volumes of the CCEL); a footnote's mark is dropped; the running heads and
   the footnotes are left out.
3. `items.py`, `quotes.py`, `sheets.py`: every word still in doubt, every
   closing quote that might be a footnote's mark, and every quote that does not
   pair, cut from the page image and read by eye (about 750). What the page
   shows is in `fixes.tsv` (`<scan page>:<line>:<word>`, the word as printed).
4. Seven pages printed badly (160, 168, 171, 172, 175, 176, 179) were read whole
   from the image: `pages/<scan page>.txt` (`<` a verse's line, `>` a lemma's,
   `#` a heading).
5. `assemble.py`: lines into paragraphs and verses, words broken at a line's
   end joined, each verse placed by its printed number (or, where the scan
   misread it, by the words of the verse it quotes).

Checked at the end: every paragraph ends with a stop, no dash and no digit is
left from a footnote, and every comment's quotes pair but five, where the
print itself does not (14:4, 19:21, 20:2, 20:8, 20:14).

## What is not here

The scan lacks printed pages 28-29, 56-57 and 124-125, and the foot of page 93
is folded over. So there is no comment on Revelation 3:16 to 3:22, 4:1 to 4:2,
part of chapter 8, 13:18, and 18:10 to 18:20; the paragraphs cut by those gaps
are left out whole, never ended by us. Another copy of the 1878 printing
(HathiTrust, Google Books) would fill them: the same tools read new pages.

A second pass, 2026-12-01, at his yes: 31 slips found in the notes as
published, each read off its page image and kept in `fixes.tsv` under the
second comment, the source corrected to match. A stop that was a fleck of the
paper (25), a word broken at a line's end whose hyphen was read as a stop
(three: "num-ber", "Be-ware", "Incar-nation"), "TI" for an opening mark and
"I" (two), and a fleck read as a colon in "but they lie". One mark is left as
it stands: "city:" in 21:17, which the page does not show plainly.

To run again: download the scan's `_tif.zip` and `_djvu.xml` into a folder,
run Tesseract as above into `tsv/` and `tsv2/`, build the word list, then
`python3 -I vote.py <folder> <words.json> 24 179` and
`python3 -I assemble.py <folder> <words.json>` with `fixes.tsv`, `pages/` and
`kjv-rev.json` (the app's Revelation, by chapter and verse) in the folder.
