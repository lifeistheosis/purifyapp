# The prayer rope, Up close, for Plus (2026-12-19)

A second look at the prayer rope for Plus readers: the rope seen from your own hand, tilted, its near knots filling the foot of the screen. The free side view (`rope-3d-2.md`) stays as it is, for every reader.

**His pick:** `rope-up-close/his-pick.jpg`, his own copy of the still. `rope-up-close/up-close.jpg` is the same design drawn again at full size from `rope-up-close/scene.html`. Its random is now fixed (mulberry32, seed 20261219, for the wool's fibres) and each knot keeps a twist of its own, so every render, and the build's, draws the same rope. The knots' small twists and one bead differ from his copy (see "The film").

## His words (2026-12-19)

- After his yes to the side view: "a vertical up close pov for premium users", and yes to one picture of it.
- "I want the rope to be in this position tilted. so the bottom of the rope is bigger then the top. creating a up close moving feel and look", with a skyline photo warped into a trapezoid, then: "the image is only supposed to reference the tilt. the bottom of the image is suppose to be bigger and really close zoomed up close to the bottom".
- On the first tilted render, which ran straight up: "remember the rope isnt just a straight line. the top is dropping down".
- "not leaning right or left. but straight vertical."
- Shown the screen with the rope turning over to the right: "use this design".
- Then: "also premium users have different backgrounds (desert, winter, woods, etc)", "we will work on that later though. let's see a small video of the prayer rope being used".
- On the film: "make the video recorded on a 9:16 phone".
- Then: "I'd say everything looks good. push live". When he said it, the rope's side view was built on the branch (1803f916, 3d1c5a0f) but not on main, and Up close was not yet built. The website push is the Updates chat's, at his "put it live" there (CLAUDE.md, "One website push per round"), so his word went to the overseer for the round's list, with Up close to the Updates chat to build.

After his fourth note a straight take was drawn too (`rope-up-close/vertical-take.jpg`: the rope straight up the middle, its top rolling over away from the reader, with the turn behind the prayer's words). He chose the turn to the right before that take was shown, so it is kept for the record only.

## Each choice, and why

1. **The tilt.** The camera sits close to the near end of the rope and looks up along it at about 47 degrees. The knots at the foot of the screen fill its width and narrow to about a third of it at the top, as in his reference. For the reader, the rope is in your hand and coming toward you: the "moving feel" he asked for.
2. **The top drops away.** Near the top the rope turns over and falls out past the right edge. It turns right because the prayer stands on the left, so the turn stays in clear view and never sits under the words.
3. **One lit knot, at the foot.** The knot in hand is the one bright thing on the screen. It sits where the thumb rests, below Pray with and Your rope and above the tab bar, so no word stands on it. It has the same narrow light as the side view.
4. **Black wool, our own render.** No photograph (his word on rope-2: "no photo in the app"). It is the same 3D rope as the side view, so Up close is a second camera on one rope, and a skin added later changes both views.
5. **The words over the wool.** The prayer, the count and the controls keep their places from the side view. They stand on the dark wool with the app's own text halo (`doctrine-shadow`). The screen is a dark island, dark on every palette including Light. The small grey lines are raised to 88% ink over the wool, one line of CSS, and pass.
6. **Each thing once.** The prayer, the count and the knot in hand each appear once. The two views are alternatives and never share a screen.

checkMock passes on the drawn screen: contrast on all five palettes, 44px targets, glyph icons, palette tokens, no stripes, rays or sparkle, no em dashes, and mirroring.

## Size, how hard, risk

- **Size:** a major change: a second view of the rope, with its own frames.
- **How hard:** hard. The frames for the motion are rendered from the side view's scene with another camera, and the view needs its own place in Your rope.
- **Risk:** some risk. The frames add weight to the app (a second strip, and another for each skin later). The picture must also keep the knot in hand above the tab bar on every phone height.

## For the build (the Updates chat, which builds the rope)

- **The design:** `rope-up-close/up-close.jpg`, and `his-pick.jpg` for his own copy. The rope is rendered by `rope-up-close/scene.html` with `render.mjs` (three.js 0.170, `?layout=pov`). The page is in `rope-up-close/held.patch`, take `e` of the mock: `dark-island rope-up-close`, the words' `doctrine-shadow`, and the one line in `app/globals.css`. To draw it: `mock-rope.mjs`, after `npm run build:android`.
- **Chosen in Your rope:** a new choice, Look, with two options: Side or Up close. Up close carries the Plus mark. A reader without Plus sees it with the padlock, never hidden, as Ambience is shown in Pray with (`PlusLock`, `usePlusFeatures`). The new strings are added at the build.
- **The picture anchored to the foot** of the screen, filling it below the bar. On a tall phone (390 by 844) the knot in hand sits just above the tab bar. On a short 9:16 phone (414 by 736), Pray with and Your rope end only 63 points above the tab bar. With the view widened to 43 degrees to fit and the tall phone's tilt of 47, the lit knot fell under them and they failed contrast (Your rope down to 2.6:1 on Candlelight, Ambience to 2.4:1). There the camera also tilts up to 51.3, so the knot in hand sits at the bar's top edge, its light showing through the bar, and every word passes. The build frames each phone height the same way and holds each to checkMock.
- **The motion, as in the film (`rope-up-close/in-use.mp4`):**
  - Frames are rendered once. The pov layout places the rope by its slots (`window.__frame(t)` in `scene.html`): each knot keeps its own twist as it travels, and the wooden bead after every tenth knot rides with them, as on the side view.
  - Each tap slides the rope on one knot over half a second on the house curve (`--ease-house`, no overshoot), and the next knot comes down into the light.
  - No bounce, and a haptic tick on every tap.
  - With reduced motion, the knot changes with no movement.
  - The end of a full rope is the side view's.
- **Skins:** a skin is another wool, bead or cross in the same scene, rendered for both views.

## The film (2026-12-19)

`rope-up-close/in-use.mp4`: five taps, 12 to 17 of 33, about eight seconds. The app's own screen is drawn over each rope frame. The faint dot where the thumb touches belongs to the film, as a phone's own "show taps" setting would draw it; it is not part of the app. The haptic tick cannot be shown on film. It was made with `film.mjs` (the plan and the screen) and `render-frames.mjs` (the rope), and its last frame is held to checkMock like the still (`rope-up-close/in-use-last.jpg`).

`rope-up-close/in-use-9x16.mp4` (his ask: "make the video recorded on a 9:16 phone"): the same five taps on a 9:16 phone, 414 by 736 points, filmed at 1080 by 1920 (`film.mjs plan <plan.json> 9x16`). The page is shorter there, so the rope is framed for it (see the build notes), and its last frame passes checkMock too (`rope-up-close/in-use-9x16-last.jpg`).

The still was drawn again from the same scene, so the still and the film agree. The one change from his copy: the wooden bead after knot 20 now shows at its real place, at the top right edge, and rides down the rope as the count rises.

## Later: backgrounds for Plus

His word: Plus readers get backgrounds for the rope (desert, winter, woods, and others), "we will work on that later though". Not drawn yet. When they are:

- Each is our own render, as the rope is, never a photograph (his word on rope-2: "no photo in the app").
- The prayer, the count and the controls are held to checkMock over each background.
- Each one is drawn at his word.
