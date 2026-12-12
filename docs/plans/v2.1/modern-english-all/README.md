# Every prayer in modern English (2.1)

His word of 2026-12-12: "yes do the rest of the prayers". Built on the branch (`414c132c3`) and on the website from `7ccdfbd0`, at his yes ("yes push it and fix the errors too"); the words are
`docs/editorial/modern-english/review.md`, prayer by prayer. Photographed from the Android export at phone width:
`sheet.jpg` (Settings' line beside the Third Hour), and `3-akathist.jpg`.

Nothing is drawn new: the choice is the one in Settings, Prayers that is live since `81ca2d50`; its line now reads
"Modern English is in every prayer, the Hours and the Akathist."

## Checked

On the export with real touch at 390px, Modern chosen in Settings: the Third Hour reads its Psalms and its borrowed
prayers in modern English with no "thou", "thy" or "thee" left; the Akathist's first kontakion, the prayers before
Communion (none of the import's slips: no "Amen. II.", no "Partakinig"), and Learn to pray's quoted prayer read in
modern English; under Sources, the prayers before Communion name "Modern English by Purify" and Hapgood, and on
Traditional Hapgood alone. checkMock passed on Settings, the Third Hour, the Akathist, the prayers before Communion and
the lesson, every palette. The whole unit suite passed (17,326), with `lib/prayers/__tests__/modernEnglish.test.ts`.
