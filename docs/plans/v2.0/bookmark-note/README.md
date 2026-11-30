# A note when a chapter is saved

His word, 2026-11-30, with a screenshot of the Bible's Save on a computer: "make a small
notification pop up when you click bookmark and then within that small notification that appears
you can click where that bookmark actually goes too".

## The design (built on this branch, for his yes)

Tap Save on a chapter (the computer's reader toolbar): the app's one bar at the foot (the bar that
already says "Removed, Undo" on Saved and the journal) says **Saved to bookmarks**, with **View**.
View opens Saved, where the chapter now is. The bar goes by itself after five seconds.

Why:

- **The app's own bar**: the same place, look and motion as every other note in the app, so it
  reads as Purify and moves nothing under the pointer.
- **Existing words**: "Saved to bookmarks" (Today's verse already says it) and "View", already in
  every language the app speaks.
- **Removing is a removal**: tapping Saved again says "Removed" with Undo, the house's rule for
  every removal since 1.7.
- **Phones**: they save from the reader's ••• sheet, where the row itself turns to Saved. The same
  note can follow there at his word.

Checked: `checkMock` passes on the bar; View goes to /saved and Romans 8 is listed there; Saved
again shows Removed with Undo. `drawing.jpg` is made by `draw.mjs` from the app's own page.
`lib/ui/__tests__/savedNote.test.ts` holds it.

His answer: yes, 2026-11-30 ("Yes, push now", and each design ticked to go out in the same silent update).
