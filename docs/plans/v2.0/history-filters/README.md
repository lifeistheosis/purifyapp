# The history filters without the pills

His word, 2026-11-30, with a screenshot of the computer's left column on History (the century
scrubber, then Era and Category as walls of outlined pills): "maybe a redesign on this part
specifically. i dont really like that pill design".

## The design (built on this branch, for his yes)

Each choice is a row in a list instead of an outlined pill:

- **Off**: just its name, in the list's ink.
- **On**: a fine fill behind the row, its name in full ink and weight, and a check at its end.
- **On a phone and a tablet** (the Filter sheet): two columns of rows.
- **On a computer** (the left column): one column, under its group's name.

Why, for each choice:

- **Rows, not pills**: a list reads top to bottom like the Eras list right above it in the same
  column, instead of a wall of shapes that wrap in uneven lines. The pills' outlines were most of
  the visual noise.
- **A check, not colour alone**: a chosen row says so with the check and the weight of its words,
  so it reads on every palette and to someone who cannot tell fills apart.
- **The eras once on a computer**: the column already lists every era right above (the list that
  takes the reader to each). The Era filter repeated the same eleven names a few rows lower, so on a
  computer it goes (his rule: each thing once on a screen). A filter already chosen still shows at
  the top of the timeline with its own remove button. The phone keeps the Era group in its Filter
  sheet, where the eras' list is a different sheet.
- **Same words, same behaviour**: nothing new is said and every choice works as before.

Checked: `checkMock` passes on the computer's column and on the phone's sheet (contrast on the five
palettes, 44px targets, mirroring, stripes, sparkle, rays, em dashes, cut words). `drawing.jpg` is
made by `draw.mjs` from the app's own page.

His answer: yes, 2026-11-30 ("Yes, push now", and each design ticked to go out in the same silent update).
