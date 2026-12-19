# The 3D prayer rope, zoomed in (2026-12-19)

His word on `rope-3d.md`, relayed by the overseer: "not bad but I'd say make it zoomed in more". The direction stands. With the overseer's three fixes: true black wool (it read grey, like clay); the knot in hand shown by the rope itself, catching the main light while those ahead stay in shade, no glow; the bead matte wood, not a glossy orange ball. The same two stills.

Rendered by `rope-3d-2/scene.html` (the model of `rope-3d.md`, changed as below) and laid on the prayer screen by the same held change (`rope-3d/held.patch`, the app untouched), drawn by `rope-3d-2/mock-rope.mjs`. `checkMock` passes every rule on every palette.

- **Zoomed in:** the camera at half the distance; the knots about twice the size, the rope running off the right edge.
- **True black wool:** the wool's own colour near black, its sheen lower and darker, the light round it fainter, so it reads as black wool with the light only on its edges and its fibres.
- **The knot in hand:** one narrow light falls on it alone, so it stands out by catching the light, the knots before and after it in shade; no glow, no ring, no colour.
- **The bead:** dark, matte wood with a fine grain, the shop's rope's beads in tone.

`rope-3d-2/screen.jpg`: the prayer screen. `rope-3d-2/close-up.jpg`: the rope up close, the knot in hand in the light.

The motion, in one line: on a tap the rope slides up one knot at a steady speed, and the next knot comes into the light.

Size, hard and risk as `rope-3d.md`: medium to major, hard, some risk (a live 3D view on older phones; frames rendered once avoid it).

## His answers

**2026-12-19, relayed by the overseer:** "beautiful. add haptic feedback every time the person clicks also". His yes. The overseer's two fixes, made and drawn again the same hour (the stills above are the fixed ones): the knot in hand clearly lit and level with the count (the camera lowered so the lit knot stands at the count's height; its light stronger), and the bead clear of the tab bar (one knot nearer the hand).

## For the build (the Updates chat)

- **The design:** `rope-3d-2/screen.jpg` and `rope-3d-2/close-up.jpg`; the page and its sheet as in `rope/held.patch` and `rope-3d/held.patch` (the prayer, the count, a tap anywhere, Pray with, Your rope), the rope as rendered by `rope-3d-2/scene.html` with `rope-3d-2/render.mjs` (three.js 0.170, `?layout=side&zoom=1`; `&close=1` for the close-up).
- **Frames rendered once, not live 3D:** a strip of the rope rendered at each step between two knots (`shift` 0 to 1 in the scene), shipped as the app's own pictures; a tap plays them at a steady speed so the rope slides up one knot and the next comes into the light. Light on older phones, the same look.
- **A haptic tick on every tap,** where the phone has one (the app's `haptic("light")`, `lib/ui/motion`, as the old rope had).
- **The end of a full rope** as a quiet moment (the candle and "Glory to God", as a prayer's end).
- **Free and Plus in Your rope:** still his word to give; nothing is built behind a lock until he says.
- `lib/prayers/__tests__/rules.test.ts` holds the rope's absence today and changes with the build; `/prayers/rope` redirects to `/prayers` on the web today (`next.config`), which the build lifts.

**2026-12-19, relayed by the overseer:** "yes free for everyone, ambience stays plus. and we will be introducing prayer rope skins/designs." So the rope and all of Your rope are free for every reader; Ambience under Pray with stays Plus, as everywhere. Skins (other ropes and designs) come later, each drawn at his word; the build makes the rope so a skin is a set of frames (the same scene, another wool, bead or cross, rendered once).
