# The flame, moving

Ven, January 1, 22:02 UTC: "make a high retention animation on the flame for when it's completed, going to die out, and static". Drawn January 1 and 2, 2027, **and in the app since January 2**, with Today whole (`../today/`).

**To see it move:** https://claude.ai/artifact/2hqVfVX6ypBSkq2gd2XDh6 (his alone). The app's own sheet and top bar, with a button for each movement, three looks and the seven flames. **Standing still:** `three.webp` (1962 by 849).

## The three

| | What it does | Why |
|---|---|---|
| **Completed** | The small fire gathers, leaps over its shape, the count turns, today's mark fills, and it settles. Once, in two seconds. On a day that brings a new flame the old one sinks and the new one leaps in its place; two and three candles catch one after another | The prayer is answered at once by something that only the prayer can do. Once, so that it stays worth coming back for |
| **Going to die out** | In the evening, not kept yet: a small fire low in the empty shape sinks, sinks again, and reaches up for it | It shows what is missing and that it can still be had. It asks; no word of blame, no clock, no number running down |
| **Static** | Kept: it leans and breathes, no two rounds alike, and now and then its tip reaches up | Alive, and quiet enough to stand over a prayer |

**Where each plays.** Completed, once in each place: in the small flame at the top as the reader comes back from the prayer, and in the sheet the first time it is opened after it. Going to die out, from 6 PM: in the sheet while it is open, and in the small flame on Today three times, then it stands low and still. Static moves in the sheet alone. The line by Begin stays words ("keeps your flame lit"): the flame already stands above it.

**One thing more than he asked:** by day, before the prayer, a small quiet fire now waits in the empty shape. The shape was empty, and then the evening would have burned more than noon.

## How it is made

- `components/streak/LivingFlame.tsx` and `flame.css`. The flame is cut in bands from foot to tip, each leaning a little on the one under it, so every one of the seven flames bends with the same few lines.
- Place, size, lean and opacity alone change, each on an element of its own: nothing is painted again while it moves. No glow, no rays, no sparkle; the glow that stood behind a kept flame is gone.
- It stands still with less motion, and nothing runs while the sheet is closed.
- **For whoever builds on it: nothing that moves is ever `transform: none`, not even at rest.** An iPhone then forgets where the thing turns and stretches it from its middle; the tip tore off the flame until this was mended (`flame.css`, seen in the iPhone's engine with `page/wk-film.mjs`).
- The sheet stands on the page's own color in Dark, True black and Candlelight, as he asked; the count and its bar keep the flame's own red there.

## What was checked

| | |
|---|---|
| An older phone, its processor slowed six times | At rest and going out: no frame lost, nothing painted again. Completed: 2 frames lost, 5 to 6 on a day that brings a new flame, as it is put in and before it leaps |
| `checkMock` with pixels, all 22 looks, eleven states | No fault |
| The iPhone's engine, as Ubuntu builds it | The three movements, filmed from its screen |
| The page he opens | 360 to 1032 wide, the phone on its side, less motion; beside the app itself the same but for the window's round corners |

**Not seen:** his own phones; iOS 15.

`flame.patch` is the drawing as he saw it, on `../today/today.patch`. The page is made by `page/make.mjs` from the drawing's tree and its export.
