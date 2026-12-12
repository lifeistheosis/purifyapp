# Traditional or Modern English, in Settings' Prayers (2.1)

His word of 2026-12-12: "add it in the settings of the prayers". Built on the branch (`59eda6a2c`) and photographed from
the Android export at phone width: `sheet.jpg` (on the left, Settings as a new reader finds it and after one tap on
Modern; on the right, the Morning prayers then), and each still on its own. On the website from `81ca2d50`, at his yes ("yes push it to the web"); in the apps from the next store build.

## Each choice, and why

1. **Where: a Prayers group in Settings, right after Reading.** His word put it in the prayers' settings. It sits beside
   the other choices of how things read (the font, the size), since it changes how the prayers read.
2. **The control: the two-way track the Calendar's New or Old already uses** (`Track`, components/settings/LitPanel.tsx).
   Both choices in sight, one tap, nothing new to learn and nothing drawn by hand.
3. **The icon: the tab bar's praying hands**, the mark that already means Prayers in the app.
4. **The words: "English", "Traditional", "Modern"**, short nouns by the text standard, and one quiet line, "Modern
   English is in the Morning and Evening prayers.", so no reader looks for it in the Hours yet.
5. **Traditional until a reader picks.** Nothing changes for anyone who does not choose it.
6. **What it changes:** the Morning and Evening pages and Your rule, over English words alone (a German reader keeps
   the German). Under Sources the page says "Modern English by Purify, only the old forms changed" and names the
   traditional text's own source. The text is marked awaiting clergy review (`docs/editorial-standards.md`, item 37).

## Checked

On the export, with real touch at 390px: Traditional chosen at first; one tap on Modern chosen and kept; the Morning
prayers then say "who are everywhere present and fill all things", "Our Father in heaven, hallowed be Your Name",
"who proceeds from the Father;" and "Holy One, visit and heal", and no "who art"; back to Traditional, "who art" again.
checkMock passed on Settings and on the Morning prayers, every palette. The whole unit suite passed (17,326), with
`lib/prayers/__tests__/modernEnglish.test.ts`.
