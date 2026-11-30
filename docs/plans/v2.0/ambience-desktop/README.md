# The ambience sheet on a computer

His word, 2026-11-30, with a screenshot of the sheet on the website at his desk: "make the music
player have its own unique design on website pc (it doesnt look optimized for pc in terms of
formatting and sizing. its too veritical and less horizontal)". The same day: "the animation from
this turning into this is low fps" (the card drawing in to its pill), fixed on its own: commit
4b078beb, `lib/player/__tests__/miniPlayer.test.ts`.

## What was wrong

The phone's sheet in a 440px panel: the controls in one column, then the six sounds three by two,
each tile tall. On a computer it stood about 700px high in a narrow strip, with most of the screen
either side of it empty.

## The design (built on this branch, for his yes)

From 1024px up, the sheet is a deck 880px wide, still at the foot of the screen:

- **The six sounds in one row**, each tile with its photograph, as on the phone.
- **Above them, the controls side by side**: the volume and the sleep timer in one row, and when two
  sounds play, their own volumes side by side under it; the balance (while a reading plays) last.

Why, for each choice:

- **One row of sounds**: every sound is seen at once, at a glance, the way a computer screen is
  read: across. The deck is about 330px high with nothing playing and under 500px with two, instead
  of about 700px.
- **Controls side by side**: what goes together stands together (how loud, and for how long), and
  the deck grows only a little when a sound starts.
- **Same pieces**: the same tiles, photographs, sliders and timer buttons, the same words. Nothing
  new is drawn.
- **Still at the foot of the screen**: it grows upward from there, so a tile never moves under the
  pointer when a sound starts (the phone's own rule, build 95).
- **A phone is unchanged**: three by two, one column of controls.

Found on the way and fixed (a fault, not a design): a slider's knob at the far right (100%, which is
where each of two sounds starts) was cut in half by the edge of its box, on the phone too. The box's
clip now reaches 8px past each side.

Checked: `checkMock` passes with one and two sounds playing at 1440 and with one at 1024
(contrast, 44px targets, mirroring, stripes, sparkle, rays, em dashes, cut words); no sideways
scroll. `drawing.jpg` is made by `draw.mjs` from the app's own sheet, the sounds playing for real.
The tests: `lib/ambience/__tests__/sheetDesign.test.ts`, "on a computer, a wide deck".

His answer: yes, 2026-11-30 ("Yes, push now", and each design ticked to go out in the same silent update).
