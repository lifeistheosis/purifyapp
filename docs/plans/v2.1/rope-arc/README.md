# The side look as a "(" (2026-12-19, for his yes)

## His words

In the Updates chat, on the free side look of the prayer rope: "on the standard close up can you move it a little more to the left?", then, answering which look, "Side look (free)", then: "can you make it ( type of design rather than virtical", on the first still: "do a bigger curve", on the second: "move the whole rope a little bit to the left", on the third: "move left", and on the fourth (which had wrapped the words narrower to keep them clear of the rope): "don't move and UI. allow the rope to go under the UI it gives the UI more depth".

The first move to the left, on the straight rope, was made and checked (the rope 40 px past the screen's edge in place of 64, the lampada with it: `-end-10` and `w-[130px]` in `components/prayers/PrayerRope.tsx`), then stopped by him before it was saved to the branch, with the "(" asked in its place.

## The still

`still.jpg`: the rope page at 12 of 33 on a 390 by 844 phone, from the production build, the page exactly as it is today (no word, line or control moved), with the rope drawn by `scene.html` (the side look's own black wool, bead, lights and hand light, from `scripts/rope/strip.html`) laid on an arc. Rendered by `render.mjs` (three.js, `--r 280 --ax 116 --hy 321`).

- **The shape:** a "(" down the right side. Its deepest point is the knot in hand, level with the count (the hand's line, 321 px down this page), its middle 116 px in from the edge: the knot in hand shows whole, with ground to its right. Above and below, the rope curves away and leaves past the right edge, from the top bar down to Your rope (an arc of 280 px radius, the bigger curve he asked for; the first still's 700 px read nearly straight, and is in the history at fe1c1cbae).
- **Why:** the rope reads as a rope held and drawn through the fingers toward the reader, not a column; the knot in hand comes nearest to the words, where the eye rests.
- **Under the words:** the rope passes under the ends of the prayer's lines, behind them, for depth (his word); as it moves, by up to 34 px. It does not reach the count or the line under it, and it comes to the edge of the Chant and Ambience pill without crossing its words.
- **Readable over the wool:** as Up close, which he chose the same morning: over the wool the page is a dark island on every palette, its words on the app's own halo, the grey lines at 88% of the ink and the controls at the whole ink (the same classes, `dark-island rope-up-close` and `doctrine-shadow`). `checkMock`, pixels read, on every palette, at two points of the motion (the knot in hand at the count, and half a place along, `render.mjs --shift 58`): nothing failed.
- **The light:** as now, the knot in hand in the hand's light, the knots before and after in shade; the bead after every tenth knot.

The stills before this one kept the words clear instead: first by wrapping them 48 px sooner, then in five lines with the line under the count in two. He chose the rope under the words in their place. Measured then (`render.mjs --shift`, the ground the knots sweep between two places, five renders joined): a still shows only where the knots stand at one count, and as they move they come nearer to the words than one still shows.

## To build it, at his yes

The side look today slides one straight picture of the rope up the screen; a rope on a curve cannot be moved that way, since every knot turns as it travels round the arc. The build draws the rope knot by knot on a canvas: each knot and the bead rendered once at each angle the arc asks (and in the hand's light), set along the arc and moved round it at one steady speed. On this tighter arc each knot turns about 24 degrees from one place to the next, and on the arc's inner side, beyond the screen's edge, the knots press together as a bent rope's do. The page keeps its layout; the look adds the dark island and the halo, as Up close does. In Arabic the page mirrors and the rope with it, a ")" down the left side. The arc is placed from the screen's edge, as now: on a narrower phone (360 px) it passes a little further under the words, on the same halo, and the build is held to `checkMock` there and in motion, not on one still. At the end the rope fades and Purify's cross stands where the knot in hand was (his word the same day: "replace the candle with our logo"). The motion stays smooth at any count, the bead keeps its place after every tenth knot, a skin is still its own pictures, and the whole stays light (well under a megabyte).

- Size: a medium change (the side look's drawing, its pictures and their render). How hard: medium. Risk: some (a new way of drawing the free look; held to the same checks on phones and every palette before it goes anywhere).
