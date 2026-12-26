# Suggestions, round 5: the Commentaries (2026-12-18)

His ask, relayed by the overseer: "Commentaries: way more." Read from the branch (`data/bible/commentary/`, `lib/bible/commentaryWorks.ts`, `lib/bible/commentaryVoices.ts`) and on purifyapp.net.

## What is there now

The Fathers' commentary stands beside 33 books: every chapter of the four Gospels, Acts (27 of 28), all of St Paul and Hebrews, 1 John, Revelation, Job, the Psalms (150 of 151) and Ecclesiastes; part of Genesis (30 of 50 chapters), Proverbs (12 of 31), Isaiah (4 of 66), Exodus, Numbers, Ezekiel and the Song (1 chapter each). Its voices are the Church's saints only (`commentaryVoices.ts`, his rule of 2026-11-17). Its main sources: St John Chrysostom's homilies, the Catena Aurea on the Gospels, St Cyril on Luke and John, St Gregory on Job, St Basil's Hexaemeron.

**With none at all:** James, 1 and 2 Peter, 2 and 3 John, Jude; Leviticus, Deuteronomy, Joshua, Judges, Ruth, 2 Samuel, the Kings, the Chronicles, Ezra, Nehemiah, Esther, Jeremiah, Lamentations and the twelve minor prophets; and the deuterocanon (Tobit, Judith, Wisdom, Sirach, Baruch, the Maccabees). A reader who opens James 1 is told nothing by the Fathers.

The honest limit: the Fathers' own commentaries on most of these books exist in English only in modern translations still under copyright (Chrysostom on Genesis, Cyril on Isaiah, Theodoret on the prophets, Bede on the Catholic Epistles). Purify uses public domain only (`docs/editorial-standards.md`), so "way more" has to come from what is free. Ranked by how much each adds:

## 1. St Augustine on all 150 Psalms

- **What:** his Expositions on the Psalms (NPNF I 8, public domain), the whole Psalter psalm by psalm, placed verse by verse as Chrysostom's homilies are. The Psalms today carry about a dozen notes a psalm, from three voices.
- **Why:** the Psalms are the book Orthodox readers pray most; this is the largest single gain open to us.
- Medium (a large text) · medium · some risk: the app's size, as the commentary ships inside the apps (`AGENTS.md`, "A page carries what it shows"); it is measured before it is added, and if it does not fit it can stream from the website as the chants do.

## 2. "Where the Fathers quote this verse," for the books with nothing

- **What:** for every verse, the places in Purify's own library (345 works of the Fathers) where a Father quotes it: a short verbatim line, the work, and a tap to the place. Found by the Scripture references the NPNF editors printed beside each quotation, never by guessing. Shown under its own name, so a quotation is never passed off as a commentary.
- **Why:** it reaches the books no free commentary covers (James, Peter, Jude, the prophets, the Kings) at once, from texts already in the app, and it grows by itself with every work added to the library.
- Medium · hard (matching the editors' references to our verses across old numberings) · some risk (a wrong match shows a Father on the wrong verse, so a sample is checked by hand before it ships).

## 3. St Augustine's Tractates on John, whole

- **What:** his 124 Tractates on John (NPNF I 7). The library holds two selections from them today (`data/saints/augustine-of-hippo/tractates-on-john.json`); this adds the whole work to the library and places it by verse in John.
- **Why:** St John's Gospel is the most read after Matthew; this gives it the Church's greatest Latin commentary beside Chrysostom and Cyril.
- Medium · medium · some risk (size, as item 1).

## 4. Genesis whole, from the Fathers we can use

- **What:** St Gregory of Nyssa, On the Making of Man (NPNF II 5), for Genesis 1 to 3; St Augustine, The City of God books 15 and 16 (NPNF I 2), which walk through Genesis from Cain to Abraham. Genesis goes from 30 chapters to near all 50.
- **Why:** Genesis is where new readers start, and its second half is bare.
- Small to medium · medium · safe.

## 5. The Kings and the prophets, from the same works

- **What:** The City of God book 17 (NPNF I 2) on Samuel, Kings and the prophets; St Cyril of Jerusalem's Catechetical Lectures (NPNF II 7), which read the prophets verse by verse in places.
- **Why:** a first voice where there is none.
- Small · medium · safe.

Left out on purpose: Origen's commentaries (public domain in ANF 9, but he is not among the Church's saints, so his rule keeps him out), and any modern translation under copyright.

## His answers

**2026-12-18, relayed by the overseer:** yes to all of round 5. Which chat builds it waits on his pick.

## Read on the branch (2026-12-18, the Commentaries chat)

The round was written from purifyapp.net; the branch already holds more than it says. Counted in `data/bible/commentary/`:

- **Item 1, St Augustine on all 150 Psalms: already in, whole.** Every psalm carries his Expositions (NPNF I 8), 3.5 million characters, on 1,898 of the Psalter's 1,901 verses. Nothing to add.
- **Item 3, the Tractates on John: already in the commentary, whole.** All 124 Tractates stand by verse in John (2.1 million characters). Only the library's copy is two selections (`data/saints/augustine-of-hippo/tractates-on-john.json`). Making the library's copy whole would carry the same 2.1 million characters a second time (about 0.8 MB packed of the app's room); better that the library opens the commentary's copy. Waits for his yes.
- **Item 4, Genesis: St Gregory of Nyssa and The City of God are already in** (On the Making of Man on Genesis 1 to 5; The City of God in 64 notes). 30 of 50 chapters stand. What is bare is mostly Joseph (Genesis 29 to 45, 47, 50), and no public-domain English commentary of a saint reads those chapters (Chrysostom's and Ambrose's are in modern, copyrighted translations). The City of God book 16 can add a few chapters of Jacob; "near all 50" is not honestly open.
- **Item 2, "Where the Fathers quote this verse": the real gain, and new.** The library's 263 works keep no Scripture references (the editors' footnotes were taken out when they were added), so the matches have to come from the NPNF volumes' own Scripture indexes (ccel.org prints one per volume, each reference tied to a page of the work). A design for the verse sheet comes first, for his yes.
- **Item 5, the Kings and the prophets:** The City of God book 17 and St Cyril of Jerusalem's Lectures, as planned. Not started.

## Correction (2026-12-18, found by the Commentaries chat)

Items 1 and 3 were already done before this round was written: the commentary holds St Augustine's Expositions on all 150 Psalms (1,898 notes) and his Tractates on John (124 notes). This round checked the list of works the rail can open in the library (`lib/bible/commentaryWorks.ts`) and the library's own file of the Tractates, not the notes themselves (`data/bible/commentary/`), so it read both as missing. Items 1 and 3 need no work; items 2, 4 and 5 stand. From here each suggestion is checked against the app's own content files before it goes to him.
