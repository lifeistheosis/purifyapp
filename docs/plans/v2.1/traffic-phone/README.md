# Traffic on a phone (a drawing, for his yes)

Asked by the Overseer on 2026-12-25: draw it, do not build it. Being drawn now.

## Broken today, on the live site

**The seven names at the top run into each other** on every phone width ("Overview" over "Map", "Onboarding" over "Screens"). The buttons were given a least width of 44 px so a thumb can hit "7d" and "All" (`../overseer-ui-10/phone/`), and that let the long names shrink to it too. No other admin page has enough names for it to show.

The fix is two rules and a test that fails without them: `tab-names.patch` here, to land by itself, whatever he says to the drawing. Measured at 360, 390 and 412 on the six pages that have such a row: every name stands inside its button.

## Files

- `tab-names.patch`: that fix.
- `sample.mjs`: the made-up answers the page is drawn on. Nothing in it was ever counted.
