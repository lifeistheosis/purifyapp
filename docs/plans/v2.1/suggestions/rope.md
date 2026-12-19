# The prayer rope, two variants for his yes (2026-12-19)

His ask, relayed by the overseer: bring the prayer rope back, drawn first in 2 variants. He sent a competitor's screen (dark, "JESUS PRAYER" over the prayer's words, a big "2 OF 12", a braided grey rope curving down the right edge with tick marks and an amber glow at the current knot) and read it as "vibe coded", so ours must not be. Variant 1: that layout, a rope arc at the side with the count, in the house style. Variant 2: the whole rope (the loop, its knots, the cross and the tassel). The reader customizes the rope; while praying, ambience (Plus) or chant, through the existing Pray with.

Drawn on the native export from the branch at `bf839949`, the change held in `rope/held.patch` (the app untouched: two mock pages, `/prayers/rope` and `/prayers/rope-whole`, and `components/prayers/RopeMock.tsx`), photographed by `rope/mock-rope.mjs` at 390 px, 12 knots into 33. `checkMock` passes every rule on both variants and on the Your rope sheet, the words' contrast measured on the pixels. One version of each.

The old rope came down on 2026-10-10 (`docs/audit/continuation-ledger.md`): `purify.rope.sessions` and `purify.rope.settings` are still on readers' phones, unread. The build can read the old settings (knots, the prayer) so a returning reader finds their rope as they left it.

## What both share, and why

- **The prayer's words in the reader's serif,** at the reading size the prayers use, with its short name above in the quiet sans. Why: the rope is for saying the prayer; its words are the largest thing after the count, never a caption.
- **The count, large and plain:** "12 of 33". Why: the one figure a reader glances at between prayers. No ring, no progress bar, no percent.
- **A tap anywhere is the next knot.** The whole field under the words is the rope (one 44 px rule kept: the field is the screen). "Tap anywhere for the next knot" says so once. Why: eyes closed, phone in hand, the thumb finds the screen, not a small button.
- **The knots as beads, not a drawn braid.** The knot in hand is the one full, bright bead; the knots prayed are lit; the knots ahead are faint; every tenth is a little larger, as a rope's marker beads are. In the reader's own ink, no amber glow, no tick marks, no light: the competitor's glow and ticks are what read as made by a machine, and a soft bright bead says "this one" without them.
- **Pray with: Chant · Ambience,** the app's own control (`components/player/PrayWith.tsx`), as on every prayer: chant for everyone, ambience with Plus, as today, never promised to every reader.
- **Your rope** (the house sheet): knots (33, 50, 100), the prayer (the Jesus Prayer, To the Theotokos, the Trisagion), and the colour of the wool (black, red, blue). Why: these are what a real rope differs by; nothing else to set.

Not drawn yet, for the build: the end of a full rope as its own quiet moment (his rule, "A finish is a moment of its own": the candle and "Glory to God", as a prayer's end already has), a soft tick under the thumb on each knot where the phone has one, and the old settings read back.

## Variant 1: the rope down the side

`rope/variant-1-arc.jpg`

- **What:** the rope runs down the right edge as an arc, the knot in hand at the middle of the screen beside the count; the knots ahead wait faint above, the knots prayed fall lit below, as a rope passes through the fingers.
- **Why:** his reference's layout, which keeps the words wide and the rope out of their way, done with the house's beads and ink in place of the braid and glow.
- **The look:** the words and the count on the left, the arc a quiet column at the right.

## Variant 2: the whole rope

`rope/variant-2-whole.jpg`

- **What:** the whole rope as a loop of its knots, the cross and the tassel hanging at its foot, the count in the middle of the loop; the words of the prayer under it, centred.
- **Why:** the reader sees where they are on the whole rope at once (a third of the way round), as on the rope in their hand, and the cross at the foot makes it a prayer rope, not a counter.
- **The look:** one centred figure, the rope, then the words; calm and symmetric.

`rope/your-rope.jpg` shows the sheet, the same for both.

Size: small to medium (one page, its sheet, and the reading back of the old settings). Hard: easy. Risk: safe; `lib/prayers/__tests__/rules.test.ts` holds the rope's absence today and is changed with it at his yes.

## His answers

**2026-12-19, relayed by the overseer:** he does not like the dots, in either variant; find a unique way, from a real prayer rope's photo (the shop's own). Drawn again in `rope-2.md`.

**2026-12-19, later, relayed by the overseer:** after `rope-2.md` and `rope-3.md` (and a 3D render he then stopped), he came back to this first drawing: variant 1, the arc of knots down the side (`rope/variant-1-arc.jpg`): "how about let's go back to this". That is the design to build. Before the build: his answer on what in Your rope is free and what is Plus (the overseer is asking him). Then the build goes to the Updates chat, for 2.1 and the website.
