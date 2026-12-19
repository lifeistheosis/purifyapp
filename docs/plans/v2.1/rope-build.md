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

## Up close, for Plus (built the same morning)

His pick in the Suggestions chat, 07:47: "use this design" (`docs/plans/v2.1/suggestions/rope-up-close.md`), then "I'd say everything looks good. push live" (the rope, both looks).

- **The look:** the same black wool rope seen from the hand, tilted: the near knots fill the foot of the screen and narrow as they climb, the rope turns over and drops away past the right edge, the knot in hand lit at the foot (`components/prayers/RopeUpClose.tsx`).
- **One short loop of a single knot's travel** (`scripts/rope/upclose.html`, rendered by `scripts/rope/render.mjs`): every knot keeps one twist and the cord's twist moves with them, so the loop's last picture is its first (measured: identical, pixel for pixel) and one loop serves any count and any skin. 16 pictures for a tall phone and 16 for a 9:16 one (tipped up further, as the design's note asks), 1.1 MB in all, on a clear ground so a background can stand behind them later.
- **Two differences from his still, both for weight:** every knot has the same twist, and there is no wooden bead in Up close. A bead after every tenth knot would make the picture repeat only every eleven knots: eleven loops, about 12 MB more in the app.
- **The motion:** a tap plays the loop once, over half a second on the house curve; quick taps carry on from where the rope is; between two pictures the next is laid over the last, so the slow end stays smooth. Still with motion off. A tick on every tap, as on the side.
- **Look, in Your rope:** Side for everyone; Up close for Plus, with the Plus mark's padlock for the rest (a tap opens Plus and changes nothing). Offered only where the page is upright (a phone, a tablet held so). Changing the look never moves the count.
- **Readable over the wool:** the page is a dark island on every palette, the words and the controls on the app's halo, the grey lines at 88% and the controls at the whole ink, the island's ink the dark palette's. Before that, `checkMock` found "Your rope" at 4.11:1 on a 9:16 phone (2.92 on Candlelight); after, nothing failed on any palette, on a tall phone and a 9:16 one, at 12, at the end and in Your rope.
- **The end** is the side view's: the rope fades and the lampada is lit on the knot in hand (kept above the tab bar on a 9:16 phone).
- Stills: `rope-build/up-close.jpg` (a tall phone) and `rope-build/up-close-9x16.jpg`.

## The end's mark (2026-12-19)

His word in the Updates chat, on a picture of the rope's end: "replace the candle with our logo". The rope's end shows Purify's own mark, the three-bar cross (`components/ui/PurifyMark.tsx`, at 30 px), in the rule's soft pool where the candle stood, down the side and Up close alike (`components/prayers/RopeEndLamp.tsx`; held by `ropeBack.test.ts`). The same moves as before: it answers once as it comes, and nothing moves after it. A prayer rule's own end (`components/prayers/service/RuleEnd.tsx`) keeps its candle until he says. Still, drawn on the production build with checkMock clean: `rope-build/end-logo.jpg`. On the website at the next round's push.

## The side look as a "(" (2026-12-19)

His words in the Updates chat, on the side look: "can you make it ( type of design rather than virtical", "do a bigger curve", "move left", "don't move and UI. allow the rope to go under the UI it gives the UI more depth", and to the still: "build and push live". The stills and the reason for each choice: `docs/plans/v2.1/rope-arc/` (on the branch).

- **What:** the rope down the side bends round an arc of 280px, its deepest point the knot in hand, level with the count, 116px in from the screen's edge; above and below it leaves past the edge. It passes under the ends of the prayer's lines. The page keeps its layout; its words stand on the app's halo on a dark island, as Up close's do (`rope-island` and `doctrine-shadow`, now on both looks).
- **How:** drawn on two canvases (`RopeView`, `components/prayers/PrayerRope.tsx`), knot by knot, from sprites rendered once (`scripts/rope/arc.html`, by `scripts/rope/render.mjs --only arc`): each of four knots, the bead and a place of the cord at each resting angle of the arc, seven in the standing light and five in the hand's, one picture a pass (`public/art/rope/black-wool/arc/`, 148 KB and 172 KB), mapped in `data/prayers/rope-arc.json`. At rest each piece is its own render; between two places it is the nearer angle whole and the next over it as far as it has come, the same outline turned the rest of the way, so nothing doubles (the lesson of Up close's two ropes). The cord lies under every knot and shows only between them. The hand's light is the same soft band. In Arabic the whole is mirrored, a ")" down the left. The end's cross stands where the knot in hand was. The straight strip's pictures stay in `public/art/rope/black-wool/`, the way back.
- **Checked** on the production build: `checkMock`, pixels read, on every palette, nothing failed, on phones 360, 390 and 412 wide at 12 and at 15 of 33 (past the bead), at the end, in Arabic and on a computer; one glide stepped frame by frame on a stopped clock, past the bead (no doubled rope, no gap); the rope's tests and the whole suite (17,856 passed); typecheck; lint; the Android export.

## The door

His word to the overseer, 08:52: "yes put the rope on the prayers tab", the overseer's pick: "Prayer rope" beside "Learn how to pray it" in "The prayer of the heart", on a phone and on a computer (`components/mobile/PrayersMobile.tsx`, `components/prayers/PrayersDesktop.tsx`).

## Live

On the website from 2026-12-19 10:03 UTC (main `baa96313b`, at his "put it live" in the Updates chat), in one push with the Saints page's two keys and the Shop's payment-step migration (his "Yes to the changed stock SQL"; the Supabase check green). Checked before the push: typecheck, the whole suite on main with the round (17,854 passed), the web build, every guardrail on both looks and three phones, the guard with apps-compat (every store build still served). Checked live: no raw key on 15 pages, the rope's pages and pictures 200, `/prayers/rope` 308 to `/prayers/prayer-rope`, the door on Prayers, and for a reader without Plus the side view with Up close shown locked. The apps take the rope in the 2.1 store builds. The way back is `e236621a3`.

## Open, for his word

1. **The end.** Built as the build notes asked (the lampada and "Glory to God."); its still went to him for a yes or no like any design.
2. **Up close's two differences** (one twist for every knot, no bead): named to him with the stills.
