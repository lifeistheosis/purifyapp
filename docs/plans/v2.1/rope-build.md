# The prayer rope, built (2.1)

The 3D prayer rope, built for 2.1 and the website from the approved design (`docs/plans/v2.1/suggestions/rope-3d-2.md`, its stills `rope-3d-2/screen.jpg` and `rope-3d-2/close-up.jpg`, with the two fixes of 4679dc5be). On the branch; it reaches the website at his "put it live" and the apps in the 2.1 store builds.

## His words

All of them his own, checked in the overseer's chat (`list_events`, client android):

- 2026-12-19 07:23: "beautiful. add haptic feedback every time the person clicks also". His yes to the zoomed-in rope.
- 07:24: "yes free for everyone, ambience stays plus. and we will be introducing prayer rope skins/designs."
- 07:28 to 07:30: "should that prayer rope be the main UI design ? or should be add 2 variants", then "hear me out. a vertical op close pov for premium users", then "yea" to one still of it. The Up close view is drawn first by the Suggestions chat, for his yes; it is not in this build.

## What it is

`/prayers/prayer-rope` (`app/(app)/prayers/prayer-rope/page.tsx`, `components/prayers/PrayerRope.tsx`):

- The prayer's name and words, the count ("12 of 33"), "Tap anywhere for the next knot", Pray with (Chant, Ambience), and Your rope.
- Down the right side, our own 3D rope of black wool. The knot in hand is lit and level with the count, the knots ahead and behind are in shade, and a wooden bead comes after every ten knots.
- A tap anywhere on the screen is the next knot. The rope slides up one knot at a steady speed and the next knot comes into the light. The phone gives a small tick on every tap (`haptic("light")`, `lib/ui/motion.ts`): the phone's own haptics in the apps, a short vibration where a browser has one.
- Your rope (a sheet): 33, 50 or 100 knots, and the prayer (the Jesus Prayer, the short Jesus Prayer, to the Theotokos, the Trisagion). A new choice starts the rope at its first knot.
- The end of a rope is a prayer's end (his rule, "A finish is a moment of its own"). The last knot stays in the light as the rope fades. The lampada is lit where it was, its soft pool growing to rest, and "Glory to God." comes under the count with "The rope is prayed. Tap to begin again." It is the rule's own end (`components/prayers/service/RuleEnd.tsx`): the same lamp, the same pool, the same moves, no pool on Light or on a look, and still with motion off. The next tap begins again.
- Free for every reader, the rope and all of Your rope. Ambience under Pray with stays Plus, as everywhere (`PrayWith`).

## How it is made

- **Frames rendered once, not live 3D.** `scripts/rope/render.mjs` draws `scripts/rope/strip.html` (the approved scene's knots, cord and bead, laid straight down and seen square on) with three.js in the machine's browser (SwiftShader), twice: in the standing light and again with the hand's light. One turn of the rope (ten knots and the bead, 420 by 2552, 232 pixels a knot at twice the CSS size) is cut from each, so the turn tiles down the screen without a seam. `public/art/rope/black-wool/dark.webp` is 43 KB, `lit.webp` 76 KB. Light on older phones, and the same look.
- **The hand's light.** The lit turn shows only in a soft band on the hand's line (a mask, `.rope-hand-light`, `app/globals.css`), so a knot catches the light as it slides in and leaves it in shade. No glow and no rays: the light is the render's own. The hand's light is as strong as the fixed still's spot at the knot (260 at 10.8 units with a decay of 1.6, about 5.9): measured on a knot, 62.4 on the still and 62.4 in the app.
- **Level with the count.** The screen measures the count's middle and stands the knot in hand there; it measures again when the words around the count change size (another prayer, another language, the face arriving). On a 390 by 844 phone: 271 px from the top of the page, the count's middle.
- **The slide.** One steady speed, a knot's place in 380 ms, frame by frame; a long run of quick taps moves faster, still steadily, so the rope keeps up. With motion off the rope stands on the next knot at once.
- **Nothing moves under the close.** The place under the count holds the close's height from the first knot, so Pray with and Your rope stand where they were when the rope ends (measured: 575 px at the start, at 12 and at the end). It puts them about 30 px lower than the approved still.
- **Skins are files, not code** (his word, 2026-12-19). A skin is an entry in `data/prayers/rope-skins.json` (its wool, sheen, bead and the hand's light) and the two pictures `render.mjs --skin <name>` makes from it into `public/art/rope/<name>/`. The app reads the same list (`lib/prayers/rope.ts`, `ropeArt`), and a test holds every listed skin to its two pictures. Black wool is the rope until skins are drawn, each at his word; no picker is built.
- **A reader's old rope, read back.** What a reader chose before the rope came down in 1.6 is still on the device (`purify.rope.settings`); it is read back as it was kept, its other fields left alone. Each rope prayed is added once to `purify.rope.sessions`, in the old shape the prayer sync already carries, and nothing adds them up or shows a total (the old rope's own reason: a number that only goes up is a score).
- **The address.** `/prayers/rope` was sent to `/prayers` with a permanent redirect when the rope came down, and browsers keep a permanent redirect, so the rope lives at `/prayers/prayer-rope` and the old address now sends there (`next.config.ts`).
- **21 languages.** The old rope's translations brought back where they were; the new lines translated, and "Glory to God." taken from each language's own rule's end.

## Held by tests

`lib/prayers/__tests__/ropeBack.test.ts`: the old lines as ids (from git), the old settings read back, no totals, every word in all 21 languages, a bead after every ten knots and never in the hand, one record a rope from the tap itself, the tick on every tap, the steady slide and still with motion off, every skin's two pictures, the band a soft mask with no rays, the knot level with the count and the light of the fixed still, no lock, the end as a prayer's end with nothing moving under it, and the address. `lib/prayers/__tests__/rules.test.ts` keeps the rope out of the rules, at its own address; `lib/prayers/__tests__/prayerPages.test.ts` and `lib/release/__tests__/live.test.ts` follow the page and the redirect.

## Proved on the export

The Android export of f974f26bb (`scripts/gate/export.mjs`, the store workflow's own switches), walked as a new reader with no Plus (the Android shell), on a phone, 390 by 844:

- **Every guardrail** (`scripts/guardrail-walk.mjs --only /prayers/prayer-rope`): nothing failed, in English and in Arabic (contrast on every palette, 44 px, icons, palette colours, no gold, no stripe, mirrored, no em dash, no rays, no sparkle).
- **The end too:** `checkMock` on the screen after the 33rd knot, every palette, pixels read: no failure, in English and in Arabic.
- **Every control** (`scripts/tap-walk.mjs`): 11 tapped, none failed, and the 4 sheets they open each held to `checkMock`: none failed, in English and in Arabic.
- **Motion** (`scripts/motion-walk.mjs`): 11 controls, no finding (motion, transitions, layers, edge); with motion off, 6 controls, no finding.
- **Measured:** the hand's line 271 px down the page, the count's middle (239 px in Arabic); Your rope at 575 px at the start, at 12 and at the end; 33 ticks for 33 taps; one rope kept; the next tap begins at 1.
- **Unit tests:** the full suite found one fault: a scan read a line of code as English words (a hook's typed arguments). The line was rewritten, and the whole suite run again on 86fb8c1d8: 17,966 passed, none failed.

The stills, from the export itself: `rope-build/mid.jpg` (12 of 33), `rope-build/end.jpg` (the end), and the same in Arabic (`mid-ar.jpg`, `end-ar.jpg`).

## Open, for his word

1. **The door.** Nothing leads to the rope yet. A reader reaches it only by its address. Where it opens from is his to choose (for example a row in "The prayer of the heart" on Prayers, beside "Learn how to pray it", or a tile in Practices).
2. **The end.** Built as the build notes asked (the lampada and "Glory to God."); its still goes to him for a yes or no like any design.
3. **Up close for Plus.** Drawn first by the Suggestions chat (one still for his yes); built after it.
