# A Hebrew word tapped shows its meaning (2.1, built)

His word, 2026-12-18, relayed by the overseer: "make the Hebrew work like the Greek, each word tapped shows its meaning (the same word sheet). Public-domain lexicon only, as always."

## What there is now

- The Hebrew (`data/bible/hebrew/`, the Westminster Leningrad Codex) is plain text: each verse is one line, with no number on any word, so a tapped word cannot be found in a dictionary.
- The Greek's word sheet reads Strong's 1890 Greek dictionary (public domain), as Open Scriptures marked it up (`scripts/build-strongs-greek.mjs`), and each Greek word carries its Strong's number.

## The plan

1. **The dictionary: Strong's 1890 Hebrew dictionary**, public domain, from the same Open Scriptures repository as the Greek (`openscriptures/strongs`, `hebrew/StrongsHebrewDictionary.xml`), built the way the Greek one is, with the same checks on misplaced tags.
2. **Which word is which: the Open Scriptures Hebrew Bible** (`openscriptures/morphhb`). It is the same Westminster Leningrad Codex, with every word marked with its Strong's number. The text is public domain; the marking is CC BY 4.0, which asks for a line of credit and nothing else, as the Copenhagen Alliance's verse maps already have (theirs is CC BY-SA). The dictionary itself stays public domain. **Needs his yes**, because the marking is not public domain.
3. **The sheet: the Greek's own** (`WordStudySheet`), opened from a Hebrew word the way it opens from a Greek one, reading right to left.
4. **Size:** the numbers for about 305,000 words and the dictionary's 8,674 entries, measured before it goes in (`docs/plans/v2.1/size.md`); a first guess of about 1 MB packed, to be measured.

Medium · medium · some risk: a word whose marking does not match our text would open the wrong meaning, so every verse's words are checked against our own before a number is kept, and a verse that does not match keeps its words plain.

## His answer, and what was built (2026-12-19)

**His yes to the word list's licence:** "Yes use it".

- `scripts/bibles/hebrew-strongs.mjs` writes each verse's numbers (`data/bible/hebrew-strongs/`) and the dictionary (`lib/bible/strongs-hebrew.json`, 8,674 entries, Strong's definition alone, as the Greek's card shows it). **23,199 of 23,213 verses (99.94%)** match the marking word for word and carry their numbers; the 14 that do not (the two editions divide a word differently there, as Kedorlaomer in Genesis 14:17) keep their words plain.
- In the reader, with the Hebrew chosen, each marked word is a button that opens the Greek's own word card, right to left, with its badge "Strong's H430". The card is free, as the Greek's is; the Plus word study stays the Greek's.
- The credit the licence asks for stands at the foot of every chapter the Hebrew stands beside, after the verse maps' credit, in all 21 languages.
- Size: the numbers ride in each chapter's interlinear file (about 0.5 MB packed in all) and the dictionary is one file fetched the first time a Hebrew word is tapped (about 0.23 MB packed).
- `4-hebrew-word.jpg`: Genesis 1:1, "God" tapped. checkMock passes on the card.
- Held by `lib/bible/__tests__/hebrewWords.test.ts` (every marked verse counts the same words as the reader shows; Genesis 1:1 word by word; the dictionary holds Strong's words alone).
