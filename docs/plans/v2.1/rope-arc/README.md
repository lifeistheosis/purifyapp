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

## On a computer (2026-12-19, for his yes)

His word, after the "(" went live: "let's work on the desktop version".

`desktop-now.jpg` is the page on a computer today (1280 by 800, at 12 of 33, from the live website): the words at the window's far left, the rope small at its far right edge, the middle empty, the rope's top cut flat under the menu bar. `desktop.jpg` is the proposal, drawn on the live page with its own parts, the rope rendered by `scene.html` (`--w 1280 --h 800 --hy 405 --ax 566 --r 420 --zoom 1.5 --maxdeg 62`):

- **Together, in the middle:** the words and the rope stand as one group in the middle of the window, the count at its middle, so the eye goes from the prayer to the knot in hand without crossing an empty screen.
- **Bigger:** the rope half as large again as on a phone, on a curve half as large again (420px), the knot in hand lit and level with the count, close beside the words; a computer's screen carries it.
- **No hard edge:** the rope stops before its curve would turn back, and its ends fade into the dark above and below, where on a phone they leave past the screen's edge; nothing is cut flat by the window or the menu bar.
- **The page's name:** "Prayer rope" stays the page's heading for screen readers but is not shown: the menu bar already marks Prayers, and the prayer's name stands over its words.
- **Unchanged:** the "(" and its direction, the hand's light, the words on the halo on the dark island, every control in its place and order. The phone stays as it is.
- **Checked:** `checkMock`, pixels read, on every palette: nothing failed.

To build it, at his yes: on a computer only, the rope's section fills the window under the menu bar with its group centred and the count at the middle; the rope drawn half as large again on the 420px curve, stopped at 62 degrees either way and faded over its last 170px at the top and the foot. To keep it sharp on a sharp (2x) screen, its pictures rendered once more at the larger size, loaded only on a computer (about 0.7 MB). Size: medium. Risk: some (a second size of the drawing; held to the same checks on three computer sizes and every palette).

## On a computer, built (2026-12-19)

His word, relayed by the overseer and read in its chat (19:11, from his phone): "yes", to `desktop.jpg` as drawn; the overseer's one note: on a computer the rope never passes under the words, so the words there stand without the halo, which showed as faint boxes on the plain dark ground.

- Built as drawn (`components/prayers/PrayerRope.tsx`, `app/globals.css` "The rope's page on a computer", `lib/prayers/rope.ts` ARC_COMPUTER): on a computer (48rem and wider) the section fills the window under the menu bar with the count at its middle; the column of words starts so that the words and the rope together sit in the middle; the rope stands 480px past the column's start, half as large again on a curve half as large again, drawn only 62 degrees round either way, its ends fading over 170px at the window's top and foot, and a place of the cord only between two knots that are drawn, so it ends on a knot; the page's name is for screen readers only; no halo. A phone is as it was.
- Sharp on a sharp screen: the arc rendered once more at three times the CSS size (`public/art/rope/black-wool/arc/dark@3x.webp` and `lit@3x.webp`, 291 KB and 354 KB, mapped under `skins3x`), loaded only on a computer.
- Checked on the production build: `checkMock`, pixels read, on every palette, nothing failed, at 1280 by 800, 1440 by 900 at twice the pixels, 1920 by 1080, at the end, in Arabic (a ")" to the left of the words), and on a 390 phone (unchanged); the count's middle at the window's middle on each; the rope's tests, the SEO tests and the interface rules (1,992 passed); typecheck. Still: `desktop-built.jpg`. On the website at the round's push.
