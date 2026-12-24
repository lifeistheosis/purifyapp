# January's verses of the day

His word, 2026-12-23, to the list that named it: "fix those issues and mark them as done". The hand-picked verses of the day end on 31 December 2026; after that the card shows the first verse of the day's Gospel, chosen by nobody. These are the 31 for January 2027.

**In the data since 2026-12-24**, on the branch and in the website's package, after his "Yep, these are all good" to them, the chants' titles and the six fixes; a reader sees them only at his "put it live". With them came the 31 lines in Turkish, which the tests ask for and these steps had not named (`data/today/machine-verse/tr.json`, shown with their label). If they were ever late, the card shows the first verse of the day's Gospel instead, chosen by nobody.

- `verses.json`: the 31, in the shape the app reads.
- `part-times.json`: where each shortened verse is in its recording, for Listen.
- `january-1.png`, `january-2.png`, `january-3.png`: the page he reads them on.

## How they were chosen

His rule of 2026-10-10, held by the same test as the approved ones (`lib/today/__tests__/versePicks.test.ts`):

1. One line from the day's own reading: 17 from the Gospel, 14 from the Epistle, where the Gospel that day is a story, or its best line was shown in November or December.
2. Short, and able to stand alone. 13 of them show part of a long verse, an exact piece of it.
3. Word for word from Purify's own Bible.
4. None of the 31 has been shown before.

## At his yes

1. Move the picks into `data/today/verse-picks.json` and run `scripts/verse-part-times.py`.
2. They reach the website, and the apps with it, at the next push (`docs/PACKS.md`): no store build. In the apps on phones now, Listen plays a shortened verse whole, since their times travel only with a build: more of Scripture than was shown, never less.

## Found on the way: Listen lost a first word

Checking these by ear showed that the measuring script sometimes began a shortened verse inside its first word: "Repent" goes silent for its "p", and the script took that for the pause between two words. Eight verses of October to December lost their first word or part of it ("Suffer the little children", 23 December; "Well, thou good servant", 27 November). The script now looks only for the pause between the two words, and all 52 shortened verses were measured again and heard again.
