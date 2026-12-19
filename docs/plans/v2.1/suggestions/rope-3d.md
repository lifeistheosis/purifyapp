# The prayer rope, our own 3D render (2026-12-19)

His word, relayed by the overseer and then his own "yes" in this chat: "it still looks heavily vibe coded" (the three takes), then "show photos of the new version". Route 1: a real-looking prayer rope rendered in 3D, our own render: black wool knots woven as on a real komboskini, real light and shadow, in his layout (the rope down the side, the prayer and the count). No glow, no dots, no thin line, no ticks, no capitals. A tap slides the rope on one knot. Two stills, the screen and the rope up close, for his yes.

## How it is made

- **Modelled, not drawn:** `rope-3d/scene.html` builds the rope in three.js: each knot a tight woven knot of the cord round itself (a three-by-four braid, the shape of a komboskini knot) over a solid core, set along the rope's curve, turned each a little differently as real knots sit; between them the cord, two strands twisted. One wooden bead every ten knots.
- **The wool:** near-black, fully matte, with a fibre texture for its surface and a soft sheen at the edges, the way wool catches light.
- **The light:** one main light from the upper left, a cool light behind for the rim, a low fill; real shade between the knots.
- **Rendered by us:** `rope-3d/render.mjs` renders it in the browser to a still with a clear ground (`rope-3d/assets/rope-side.png`), which the screen lays on the app's own ground. No photo and no outside picture.

## The stills

- `rope-3d/screen.jpg`: the prayer screen, drawn on the native export with the held change (`rope-3d/held.patch`, the app untouched): the rope down the right side, the prayer, "12 of 33", a tap anywhere for the next knot, Pray with, Your rope. `checkMock` passes every rule on every palette.
- `rope-3d/close-up.jpg`: the rope up close, its woven knots and the light on the wool.

**The motion, in one line:** on a tap the rope slides up one knot at a steady speed, the knot in hand passing on as through the fingers (in the build, the same render drawn live, or a strip of frames rendered once).

For the build, at his yes: whether the rope is drawn live in 3D on the phone (more alive, heavier on older phones) or as frames rendered once (light, the same look); the knot in hand at the count's height; a soft tick under the thumb on each knot; the end of a full rope as a quiet moment.

Size: medium to major (a 3D rope on the phone). Hard: hard. Risk: some (a live 3D view costs battery and memory on older phones; frames rendered once avoid it).

## His answers

**2026-12-19, relayed by the overseer:** "not bad but I'd say make it zoomed in more"; drawn again in `rope-3d-2.md`.
