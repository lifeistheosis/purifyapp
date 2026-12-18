# A Hebrew word tapped shows its meaning (2.1, planned)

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
