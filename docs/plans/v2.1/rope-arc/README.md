# The side look as a "(" (2026-12-19, for his yes)

## His words

In the Updates chat, on the free side look of the prayer rope: "on the standard close up can you move it a little more to the left?", then, answering which look, "Side look (free)", then: "can you make it ( type of design rather than virtical", on the first still: "do a bigger curve", and on the second: "move the whole rope a little bit to the left".

The move to the left was made and checked (the rope 40 px past the screen's edge in place of 64, the lampada with it: `-end-10` and `w-[130px]` in `components/prayers/PrayerRope.tsx`), then stopped by him before it was saved to the branch, with the "(" asked in its place. The "(" brings the rope further in at the hand, so it answers both.

## The still

`still.jpg`: the rope page at 12 of 33 on a 390 by 844 phone, from the production build (the first still was drawn on the dev server, whose round "N" badge sat at the foot; the overseer's note), its own parts, with the rope drawn by `scene.html` (the side look's own black wool, bead, lights and hand light, from `scripts/rope/strip.html`) laid on an arc. Rendered by `render.mjs` (three.js, `--r 280 --ax 92 --hy 352`).

- **The shape:** a "(" down the right side. Its deepest point is the knot in hand, level with the count, 92 px in from the edge (24 px further left than the second still, at his word; the knot in hand now shows whole); above and below, the rope curves away and leaves past the right edge, from the top bar down to Your rope, a bracket beside the prayer (an arc of 280 px radius: the bigger curve he asked for; the first still's 700 px read nearly straight, and is in the history at fe1c1cbae).
- **Why:** the rope reads as a rope held and drawn through the fingers toward the reader, not a column; the knot in hand comes nearest to the words, where the eye rests.
- **The light:** as now, the knot in hand in the hand's light, the knots before and after in shade; the bead after every tenth knot.
- **The words:** clear of the rope, with room to spare. On the first, 700 px arc, at 84 px in, the arc touched the ends of the prayer's lines, and on Light their ink read 1.15:1 on the wool; at 68 px the first still passed, but the rope still nearly touched "on" at the end of its second line (the overseer's note). So the prayer's words wrap 48 px sooner on this look (the count and the controls keep their places): measured with the rope moved left, the rope stands at least 55 px from the end of every line of the page (the prayer's second line; the hint under the count 82, the controls 99), and every rule passes on every palette (`checkMock`, pixels read). A longer prayer runs further down and moves the count, and the hand's line, down with it. In the build the words' column follows the curve, so a longer prayer or a larger text size wraps beside the rope rather than reaching toward it (in the still the column's edge is straight, and no line of the Jesus Prayer reaches it; a line that did would come within 29 px).

## To build it, at his yes

The side look today slides one straight picture of the rope up the screen; a rope on a curve cannot be moved that way, since every knot turns as it travels round the arc. The build draws the rope knot by knot on a canvas: each knot and the bead rendered once at each angle the arc asks (and in the hand's light), set along the arc and moved round it at one steady speed. On this tighter arc each knot turns about 24 degrees from one place to the next, and on the arc's inner side, beyond the screen's edge, the knots press together as a bent rope's do. In Arabic the page mirrors and the rope with it, a ")" down the left side. The motion stays smooth at any count, the bead keeps its place after every tenth knot, a skin is still its own pictures, and the whole stays light (well under a megabyte).

- Size: a medium change (the side look's drawing, its pictures and their render). How hard: medium. Risk: some (a new way of drawing the free look; held to the same checks on phones and every palette before it goes anywhere).
