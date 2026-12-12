# The Bible's Brenton, cleaned by the printed page (2026-12-12)

His word, 2026-12-12: "yes clean up the bible errors too", to the question after the prayers' cleanup: should the scan
slips across the Bible's Old Testament be cleaned up? ("thou has" stood 78 times in 56 chapters; misread words beside it.)

## What changed

1,279 corrections in 1,146 verses of the Old Testament (`data/bible/`), each put back to Brenton's English as Bagster
printed it in 1900, with each verse's word tags (`data/bible/english-tagged/`) and the places that copy those verses.

| Kind | Entries | For example |
|---|---|---|
| "thou has" for "thou hast" | 74 | 2 Samuel 15:19 "thou hast come forth", Job 39:2 "if thou hast numbered"; none is left |
| "an" and "and" confused | 51 | Judges 9:11 "my sweetness and my good fruits" |
| a small word dropped or doubled | 178 | Joshua 1:3 "I will give it you"; 2 Samuel 7:19 "time to come" |
| Brenton's own spellings | 81 | fulness, recompence, befel, skilful, grey, public, music |
| names | 178 | Juda, Joppe, Gazara, Amnon, Pharao, Sodoma; the lists of 1 Esdras |
| other words | 717 | "tine" thine, "statues" statutes, "seal" zeal, "steams" streams, "raise" praise, "breasts" beasts, "barely" barley |

Most by book: 1 Esdras 141, 1 Maccabees 110, Psalms 94, Sirach 91, Ezekiel 71, 1 Samuel 61, Isaiah 53, 2 Maccabees 53.
In the Apocrypha many are the King James Apocrypha's wording where Brenton's own stands on the page (Sirach 24:14 "on
the sea shore" for "in En-gaddi"; 1 Esdras 5:14 "Adonikan, six hundred thirty" for "Adonikam, six hundred sixty"; Tobit
11:17 "Tobit" for "Tobias"): the source mixed the two, and the app says the text is Brenton's.

Copies mended with them: the prophets' pages that carry their books "as the app's Bible carries it" (22 verses: Moses,
Zechariah, Jeremiah, Ezekiel, Haggai, Obadiah, Habakkuk, Zephaniah, Malachi), the Ninth Hour's Psalm 84:4 (its modern
English unchanged: "your anger" either way), the reading plans' guide quoting Proverbs 14:12 ("the depth of hell"),
and the reading collection quoting Wisdom 2:24 ("they that are of his side"). The World English Bible's books and a
Father's own quotation that share old wording were left alone: they are other texts.

Word tags: in the 387 chapters touched, a word that is only spelled differently or moved keeps its Greek link (78); a
word that changed loses it (24), since a link may be missing but never wrong; new words are plain (683).

## How each was found and checked

1. **Compared.** Every chapter of the app's Brenton (from bolls.life) against ebible.org's eng-Brenton, typed from
   the same 1851 text, word by word (a whole chapter at a time, so verse numbers that differ, as in the Psalms' titles,
   hide nothing; verse by verse for the 34 chapters numbered differently).
2. **Read on the page's text.** Each difference was looked up in the text layer of archive.org's scan of the 1900
   printing (`septuagintversio1900bren`, its OCR with each word's place on the leaf): the page's words between the two
   neighbours both texts share, with at least three words of the page agreeing on either side. Where they are ebible's
   and not the app's, the page has spoken. Where the page sides with the app (25 places), nothing changed.
3. **Made one change to one verse** each, and written as an entry in `scripts/lib/brenton-corrections.json`, wrong
   words and printed words with enough around them to stand once in the verse, and the leaf and crop where the page
   shows them (`pageUrl()` opens the lines). The ingest applies the list after it fetches, so a re-run of
   `scripts/ingest-bible.mjs` cannot quietly bring a slip back.
4. **Proved on the source.** The 546 chapters were fetched again from bolls.life and put through the ingest's own
   steps with the list: every touched verse comes out as `data/bible/` now has it, but for seven whose dashes
   `data/bible/` already held as hyphens.
5. **Read by eye on the page**, the same day: 13 places, one of each common kind; the 27 dropped words that fall at a
   line's end, where the scan could have lost one; 24 more, chosen for being unusual or at random; and the 46 entries
   written by hand (the verses one substring could not mend, the Psalms of the Hours mended earlier that day, the
   last eight "thou has", which the scan's text misreads, "thou past" in 2 Samuel 12:10, and Ruth 2:17's "barley"). One reading the page did not
   support was caught that way, Sirach 19:20, where both electronic texts carry a line the printing lacks; the check
   that let it through was tightened (three agreeing words on each side, and nothing judged beside a long divergence)
   before the list was written. One capital was caught too: Tobit 11:2 "Dost thou not know", not "Thou".
6. **Held by tests.** `lib/bible/__tests__/brentonCorrections.test.ts`: every entry applied and no wrong words left,
   a pin for each entry (`lib/bible/__tests__/brenton-printed.json`, written apart from the list), each chapter rebuilt
   from the source's text by the list, the October entries first, and the edge rule below.

An entry where the printed words hold the wrong ones at the verse's edge ("And" put back before the first word;
Psalm 36:8 "ease" to "Cease") carries `at: "start"` or `at: "end"`: eight do.

Psalm 115:7 ("thou hast burst my bonds asunder") is mended in its chapter file alone: the source's Psalm 115 is the
Septuagint's 114 and 115 together, so no entry could fit it.

## What is left, for later and for his word

- **Long differences** (326): whole verses or phrases one text has and the other does not. Most are the Psalms' titles
  (129) and Sirach (51), where the source carries lines of the King James Apocrypha that Brenton's printing does not
  have (Sirach 19:18, 19 and 21 are three whole verses). Taking them out changes the verses a reader sees, so it is his
  call, and a job of its own.
- **Sirach 30 to 36**: the source and ebible order these chapters differently (the Greek and the Latin order). The app
  follows the source.
- **Places the page could not settle** (about 230): smudged or split words, a footnote between, or no three agreeing
  words around them. Each can still be read by eye from its leaf.
- **Punctuation alone, and dashes**, were not touched.
- `data/bible/` holds the source's dashes as hyphens in places (chosen before this work); a re-run of the ingest would
  bring the dashes back there.
