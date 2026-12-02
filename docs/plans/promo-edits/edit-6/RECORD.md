# Promo edit 6, "The eyes": the record

Made 2026-12-01 (about 22:45 to 23:50 UTC) in session_01VuYTwcFn3njx1g1smBg3yj, after edits 4 and 5.

## His words (verbatim, 2026-12-01)

"copy this edit 1:1 ensure ITS 1:1. effects, transition, etc. the theme here is the fall of Constantinople. use art that depics the fall. and at the end pug it in that you can read about it in purify", with the link tiktok.com/t/ZPNCYFpft/.

## The reference, measured

@v.f.x.007, "|| The Eyes Chico ||" (tiktok.com/@v.f.x.007/video/7714232767038426399), 15.0 s, 1920x1080 at 15 fps, 225 frames. Its sound is a voice ("The eyes, chico, they never lie", then "The gods favor you... wealth, power, conquest, all you desire. The wealth is yours!") over music. Read frame by frame (all 225 in one sheet), with the motion between every pair of frames measured (ORB features and a similarity fit) and its words, flashes and boxes measured on the full frames:

- f0 to f7 black. f8 to f25 a painting of two fallen faces fades in while it draws back and slides (0.62% smaller and 6.6 px right, 3.2 px down each frame, at one speed); "THE / EYES" shimmers on it from f13 and f15, glitches sideways at f24 and the picture breaks into blocks at f25. f26 black, f27 white.
- f28 to f41: eyes in a 656x272 window at the centre, a new pair every two frames, the last washed out. f42 white. f43 and f44 smoke clears.
- f45 to f69: a face in darkness on the right, falling to black on the left, closes in and turns at one speed from f50 (1.75% larger and 0.47 degrees a frame); a band of black-and-white eyes above it (756 to 1372, 84 to 264) and a blurred copy below; "NEVER" arrives at f49 after two frames of white bars, "LIE" at f51. f65, f67 and f69 flicker to a warmer, closer cut of the face, without the words.
- f70 to f102: dissolves through a fallen figure (still, grey, in smoke), a battle under arches (still), a gold-helmeted warrior (a slow push that eases, about 1%), whose picture starts to smear sideways.
- f103 to f116: a face in a sideways smear, with a figure laid over it; f117 a red battle, blurred, sharpening, with a push of about 7% that eases in and out, brightening to f129.
- f130 the battle greys under "T H A T"; f131 an orange burn; f132 a white radial flash; f133 to f163 the face again under "THAT", with two hard steps closer at f136 and f138, and "SCAR" (f138), "ON" (f143) and "YOUR" (f151) arriving word by word; the words flicker out over f164 to f168 as it dissolves to the fallen figure.
- f170 to f205: the fallen figure, the battle, the helmet again (the same slow push), fading to black by f205; black to f224.

## Ours

1920x1080 at 15 fps, 16.53 s (248 frames), H.264 with the reference's own sound (AAC; its last quarter second faded, then silence). Every effect sits on the reference's own frame numbers (`edit.py`); the pictures are art of the Fall and of its people (`art.json`):

- The fallen faces: the dead woman in Benjamin-Constant's "The Entry of Mahomet II into Constantinople" (1876).
- The eyes: Bellini's Mehmed II (1480); both sitters of the double portrait of Mehmed; the Veronese-workshop Mehmed; Cardinal Isidore of Kiev (inside the walls in 1453); an old defender dead and Mehmed crowned, both from Benjamin-Constant; the 1481 portrait medal of Mehmed, washed out.
- The face under NEVER LIE and THAT SCAR ON YOUR: Bellini's Mehmed II, the painted column and parapet of his arch taken to black (cropped, not redrawn) so he stands in darkness as the reference's face does. The band above: Isidore's eyes in black and white, the Christian side watching the conqueror.
- The fallen figure: a defender with his arm thrown out, from Benjamin-Constant. The battle under arches: an engraving of the storming of the breach. The gold helmet: Mehmed's crowned turban in Benjamin-Constant. The smear: the double portrait's Mehmed, under a rider of Theophilos's "Constantine Palaeologus" (1929). The red battle: Zonaro's "Conquest of Constantinople" (1903).
- The words are the reference's own ("THE EYES", "NEVER LIE", "THAT SCAR ON YOUR"), at its sizes and places, in DM Sans Light with its wide tracking.
- The end: where the reference shows black from 13.67 s, ours brings "READ ABOUT IT / IN / PURIFY" in the same type, word by word, after the same two frames of white bars "NEVER" arrived on, then "purifyapp.net", held 1.5 s past the reference's last frame so it can be read. True: Purify's page "The Fall of Constantinople" is live (`https://purifyapp.net/history/fall-of-constantinople` answered 200, 2026-12-01; `data/history/fall-of-constantinople.json`).

Measured on the master: white frames at 1.80, 2.80 and 8.80 s, the reference's own; hard cuts at 1.80, 2.87 and 8.87 s as in the reference, and the switch into the red battle at 7.80 s, where the reference switches under its blur.

## Where ours is not the reference's, and why

- Its two eased pushes (the helmets, about 1%; the red battle, about 7% over 0.8 s, quick in the middle and slow at each end) run at one steady speed with the same start, end and length: his rule, "no zoom that lands" (CLAUDE.md, "No bounce"). At these sizes the difference is hard to see.
- The type is DM Sans Light, not the reference's thin display face (his rule: designs are in the app's sans).
- 1.5 s longer, for the Purify line he asked for.
- Horizontal, as the reference is, because he asked for 1:1; his phone-first rule would make it vertical, and a vertical cut is a short change if he wants one.
- The faces are portraits of the Fall's people, not scenes of the Fall: the battle paintings' faces are 40 to 100 px across at the size that could be fetched, too small for the reference's close-ups. Bellini painted Mehmed in Constantinople in 1480.

## Sources tried and not used

- Wikimedia's original-file host answered 429 (Retry-After: 600) to this shared address; it was waited out once and asked again, refused again, and not worked around. Its standard 1920 px thumbnails were fetched instead, a few seconds apart. One label on Wikipedia was wrong: "The greatest of the Constantines... (Constantine) XII" is a 1913 photograph of King Constantine I of Greece, not the last emperor; it was not used.
- The Moldovita fresco shows the siege of 626 and was left out. Theophilos's faces and Zonaro's gate are too small for close crops.

## The rules, checked

No bounce (the test's patterns read `edit.py` and pass); no rays; no sparkle; no em dash (none on screen or in these files). Edits need not be public domain (his rule); every picture here is old art in any case. Photosensitivity as the reference: three white frames, at least a second apart, and one flicker of the face over 0.33 s.

## Caption, if he wants one (the reference's own grammar)

|| The Eyes Chico || the fall of Constantinople, 29 May 1453 ☦️ #history #byzantium #constantinople #orthodox #purifyapp

## Files and cost

- Master: `.promo/edit-6/out/edit-6-the-eyes.mp4`; the copy sent: `.promo/edit-6/out/send/` (CRF 22). Pictures: `.promo/edit-6/art/`. All outside git.
- No credits: no generated picture or film. Four local renders of the master.

## Constantine XI in Mehmed's place (2026-12-02)

His words, verbatim: "who is that guy when you put the "the eyes never lie"" (Mehmed II, in Bellini's portrait), then "yes our Orthodox emperor at the time would be fitting and show me different arts works that we can use (high quality)".

- Shown to him: a board of six works of Constantine XI, each rendered in the real "NEVER LIE" frame beside the whole work (`.promo/edit-6/out/constantine-options.jpg`): the Modena manuscript (the only portrait of his lifetime), Photios Kontoglou's icon, the Aigialeia fresco, the Athens War Museum painting, the Maritime Museum of Crete painting, the Château de Beauregard portrait (turbaned, so likely to be read as a Turk); and the War Museum's marble relief of the fallen emperor for the fallen-figure shot. Named to him with the icon: it is an icon of him as a saint, set to a Scarface line, and some may read that as disrespect.
- His choices: Kontoglou's icon for the face; the relief, yes; the eye strips half Constantine (yes).
- Then, on four screenshots of the first cut (the opening of the fallen under THE EYES, the fallen defender, the engraving of the breach, the gold-crowned rider): "the images are perfect btw keep these specific ones the rest can change". All four stay. The fallen figure plays twice; the defender keeps its first place (5 s, his screenshot) and the relief he said yes to takes the repeat (11 s).
- Made: the face under NEVER LIE and THAT SCAR ON YOUR, and the flicker, are Kontoglou's Constantine (the same steady close-in and turn, the gold eased a little into the film's dark); the eye strips run Constantine and Mehmed in turn (Kontoglou, Bellini, the Modena manuscript, the Veronese workshop, Crete, the double portrait, the War Museum, the medal). Isidore's eyes stay in the band. White frames still land at 1.80, 2.80 and 8.80 s. Copy sent: `.promo/edit-6/out/send/edit-6-the-eyes-constantine.mp4`.
- The works were fetched as Wikimedia's standard thumbnails (Kontoglou's at 960 px; its original file host refused, 429), into `.promo/edit-6/c11/` and `.promo/edit-6/art/`.

## A better transition, and a new picture at 11 s (2026-12-02)

His words, verbatim, on two screenshots (the engraving of the breach, then the gold-crowned rider smeared at 6 s): "add a better transition effect her"; then, on a screenshot of the relief at 11 s: "new image for this one".

- The breach to the rider (6.07 to 6.27 s, the reference's own frames for this change): smoke burns through the engraving, its brightest places (the cannon fire) first, along a soft warm edge, in place of a plain crossfade. The rider then holds clean from 6.33 to 6.67 s, where he had been smeared almost from his first frame.
- The smear (6.73 to 8.0 s): the box blur that turned the rider and the faces to mud is now a sideways ghost trail, sharp copies at even steps, each fainter, as the reference's own echo looks, growing and clearing on the same frames as before.
- 11 s: the relief gives way to a dead elder against the wall in Benjamin-Constant's foreground, grey and still in smoke, from the painting of the four images he kept. The defender keeps 5 s.
- Measured on the master: white frames still at 1.80, 2.80 and 8.80 s. Copy sent: `.promo/edit-6/out/send/edit-6-the-eyes-v3.mp4`.

## The trail out, light in, and the end card centred (2026-12-02)

His words, verbatim: on a screenshot of the end card, "keep the same text edit style just move it in the middle rather the. the left of the frame"; on a screenshot of the trail on Mehmed's face at 7 s, "make a better transition effect here (stop using that specific one from now on)".

- The ghost trail is gone from the edit, and is now a standing rule (CLAUDE.md, "No ghost trail"; `lib/marketing/__tests__/noBounce.test.ts` fails a renderer that defines one; all 16 promo renderers it reads pass).
- In its place, a dissolve through light, twice: the rider gives way to Mehmed's face (6.87 to 7.07 s), and the face under the Theophilos rider gives way to Zonaro's battle (7.73 to 7.93 s). The pictures' own highlights swell softly, the next picture arrives inside the light at its fullest, and the light is gone two frames later; both pictures stay sharp and nothing moves. Between them the face holds clean, then lies under the figure as in the reference. The smoke burn-through from the breach to the rider (6.07 s) stays.
- The end card keeps its type, its stagger and its two frames of white bars, moved whole to the centre (452 px right, 20 px up).
- White frames still at 1.80, 2.80 and 8.80 s. Copy sent: `.promo/edit-6/out/send/edit-6-the-eyes-v4.mp4`.

## His painting under THAT SCAR ON YOUR, the silhouettes, and sharp eyes (2026-12-02)

His words, verbatim: on a screenshot of THAT SCAR, with a painting (an Ottoman soldier standing over a fallen knight in plate, the emperor's regalia on the ground): "let's change the photo I the back actually to this one but crop or shadow the background of the guy on the ground and the guy standing and ensure his sword is in the frame and make a cool animation with a linear movement effect". On a screenshot of a strip at 1.9 s: "in this section very high quality art of the eyes in every frame you use for that part rather than low quality selections". On the cut-out's matte (seen in the session): "this effect looks so cool can you incorporate that?".

- THAT SCAR ON YOUR now stands on his painting. The two men were lifted off the wall with a cut-out (rembg, isnet-general-use; the matte is `.promo/edit-6/art/fallen-knight-mask.png`), the wall behind them filled in and shadowed to 28% and softly blurred, its left edge melted into the black under the words. One steady push toward the fallen knight's sword, the same ratio every frame: the men 7% and 1.0 px a frame, the wall 3% and 0.4 px, so they move against it with depth. Both men and his sword stay in frame from the first frame to the last; the soldier's head stays below the band.
- The matte, as he asked: the two men as white silhouettes on black, framed and moving exactly as the painting, at the cut in (8.73 s, where the orange burn was), on SCAR (9.20 s) and YOUR (10.07 s), and twice as the words flicker out (10.93 and 11.07 s); never more than three flashes in any second. The white flash at 8.80 s now opens on the two men. The band's blurred copy is left out of this shot so it does not hide the soldier's feet.
- The eye strips: every pair is now sharp, from art at its own size or larger (nothing enlarged beyond 1.6 times, most reduced), using Wikimedia's 3840 px copies where they exist: Constantine (Athens War Museum), Mehmed (Bellini), Constantine (Chateau de Beauregard), Mehmed (the double portrait), Constantine (the engraved portrait), the young man of the double portrait, Mehmed (Veronese workshop), and Constantine again, washed, before the white frame. Those frames skip the film's softening. The small sources (Kontoglou's icon at 960 px, the Modena manuscript, Crete) and Isidore's blocky scan are out of the strips; the medal too. The band of eyes over the face shots is now Bellini's Mehmed, sharp in black and white.
- White frames still at 1.80, 2.80 and 8.80 s. Copy sent: `.promo/edit-6/out/send/edit-6-the-eyes-v5.mp4`.

## The realistic Constantine, the burning walls, and the two men close (2026-12-02)

His words, verbatim: on THAT SCAR and a realistic painting of Constantine XI, "make it have a smooth unique effect that switches mid linear turn from that to this realistic photo of constantine"; on Zonaro's battle at 8 s and a panorama of the burning walls, "change this photo to this one"; on the two men at 10 s, "can you make it bigger they are top small on the bottom right. make it move too (zoomed in on the killer and then that flash effect to the guy down) (fyi the same flash effect you do on the text at the outro)".

- NEVER LIE (the shot where the icon still turns): the icon and the realistic portrait are lined up by their eyes and given the same turn, and mid-turn (3.60 to 3.93 s) the portrait opens out of the icon's eyes in a soft ring that widens at one steady speed, with a faint warm edge. The faces start 200 px further left so the turn lands the realistic face inside the frame, and a soft pool of light on it lets his pale ground fall into the dark. The flicker is now his face.
- The battle at 7.8 to 8.7 s is now the panorama of the burning walls, with the same steady push in, centred. Named to him before it was made: it reads as made with an image model, and its skyline shows minarets, which came after 1453; history viewers sometimes say so.
- THAT SCAR ON YOUR is now two close shots: the killer from helmet to thigh (8.73 to 9.80 s), his silhouette at the cut in and on SCAR; the outro's white bars across the picture for two frames (9.80 and 9.87 s, the cut under the second); then the man on the ground, large, his whole bloody sword in frame, the killer's legs beside him, his silhouette on YOUR and twice as the words go. Each shot is one steady push, the men faster than the shadowed wall.
- White frames still at 1.80, 2.80 and 8.80 s. Copy sent: `.promo/edit-6/out/send/edit-6-the-eyes-v6.mp4`.

## The same effect on Constantine (2026-12-02)

His words, verbatim: "add that same effect honestly to constantine".

- The realistic Constantine is cut out the same way as the two men (rembg, isnet-general-use; `.promo/edit-6/art/constantine-real-mask.png`): from the switch on he stands lit and his painted ground falls into shadow, as theirs does.
- The reference's flicker (4.33, 4.47 and 4.60 s) is now his white silhouette on black, framed and turning exactly as his face: the dome of the crown, the profile, the beard, the hanging chains. It takes the flicker's own three frames, so no flash is added.
- The faces now start 130 px further left (the eyes at x 1000), so the turn ends with his whole head in frame (worked out frame by frame: at 4.27 s the eyes stand at x 1241 and the crown's far edge at 1784).
- White frames still at 1.80, 2.80 and 8.80 s. Copy sent: `.promo/edit-6/out/send/edit-6-the-eyes-v7.mp4`.

## The white bars on the icon (2026-12-02)

His words, verbatim, on a screenshot of the icon under NEVER LIE: "add the flash effect here".

- Read as the flash he named before ("the same flash effect you do on the text at the outro"): the white bars cross the icon for two frames (3.53 and 3.60 s) as it gives way, and the realistic Constantine opens out of its eyes from the next frame. Set there, not later, so that with the silhouette flicker at 4.33 s no second holds more than three flashes. The words stay readable over the bars.
- White frames still at 1.80, 2.80 and 8.80 s. Copy sent: `.promo/edit-6/out/send/edit-6-the-eyes-v8.mp4`.

## The black and white switch (2026-12-02)

His words, verbatim, on a screenshot of the ring opening the realistic Constantine out of the icon at 3 s: "I don't like this specific transition remove it and stick to the black and white transition one".

- The ring is gone. "The black and white transition" read as the white silhouette on black he chose for the two men and then for Constantine: the icon now gives way in one black and white frame of Constantine's silhouette (3.60 s), and the realistic portrait comes out of it on the next frame (3.67 s), still on the same turn.
- The white bars he asked for on the icon stay, one frame earlier (3.47 and 3.53 s), on the song's strongest hit in that second (3.44 s); the black and white frame lands on the next hit (3.59 s). Any later and the flicker at 4.33 s would make four flashes in a second.
- Flashes are now measured on the master, not counted by hand (each pixel's luminance, WCAG's general flash: a change of 0.1 or more with the darker side under 0.8, two opposing changes a flash). The measure found v7 and v8 over the line: up to 14% of the frame made more than three flashes in the second from 3.80 s, because the half frame after the flicker (4.67 s) brought the colour face back between the last white silhouette and the defender. That half frame now dissolves the white silhouette into the defender, so the light only falls. Nothing in this edit's switch or flicker passes three flashes in a second now; what remains is the reference's own band of eyes (1.47 to 1.80 s, at most 2.9% of the frame) and its flickering THE EYES (0.03%), both small areas, which WCAG allows.
- The realistic portrait's file has a black top row, which the turn ran on past the edge as a dark wedge across the top of the frame (in v7 and v8 too). The row below now takes its place; nothing else in the picture changes.
- White frames still at 1.80 and 2.80 s, the white flash at 8.80 s. Copy sent: `.promo/edit-6/out/send/edit-6-the-eyes-v9.mp4`.

## No flash limit (2026-12-02)

His words, verbatim, on the flash measure above: "don't worry about seizures they shouldn't even be on tiktok".

- From now on no promo edit is held to WCAG's three flashes a second (CLAUDE.md, "No flash limit in edits"). The risk named to him: TikTok can put a photosensitivity warning on a strobing post, and viewers who chose to skip such posts will not see it.
- v9 stands as sent. The half frame at 4.67 s keeps the white silhouette dissolving into the defender for its look, smoother than the colour face coming back for one frame; the bars at 3.47 s and the black and white frame at 3.60 s sit on the song's hits.

## The woods and the fire behind Constantine (2026-12-02)

His words, verbatim, on a screenshot of the realistic Constantine under NEVER LIE at 3 s: "add an effect/filter to him and a better colored background and shadow effect (and maybe change that background to like the woods or something and then change it into a fire)".

- One photograph does both: the Lick Fire at night in the Umatilla National Forest (U.S. Forest Service, 2021; `art.json`), pines black against glowing smoke. From 3.67 s it stands behind him graded cold, woods at night in a blue mist, its glow and flames held down; on the song's hit at 3.97 s the woods burn through (3.93 to 4.07 s, the burn the edit already uses at the breach) into the same photograph in its own fire, full from 4.13 s. The same trees catch fire, so it reads as one place burning, not a swap: the city's end in one shot.
- He is cut out of his pale yellow painted ground with the mask made for the silhouettes, the colour at his edges carried out from just inside, so no yellow rim shows. The filter on him: more contrast, colour held, shadows cooled toward the woods, highlights warmed, his detail drawn up so the painting holds at phone size.
- The shadow: his shadow falls back and to the right on the mist, as the light on his face comes from the left. Once the fire is behind him his shadow softens, his face falls a little into shadow, and the fire's light wraps the edges of his crown, brow and beard, strongest where it burns brightest. In the woods his edges catch a faint cold light. Cold blue against his warm face, then the whole frame in fire.
- The ground moves slower than he does, closing in and drifting with his turn, so he stands in front of it. Nothing pops or settles; no rays: the light is the smoke's own glow and a soft edge on him.
- The black and white frames (3.60, 4.33, 4.47, 4.60 s) and the band of eyes are unchanged. White frames still at 1.80 and 2.80 s, the white flash at 8.80 s. Copy sent: `.promo/edit-6/out/send/edit-6-the-eyes-v10.mp4`.

## One steady move for the Constantine scene (2026-12-02)

His words, verbatim, on the woods and the fire: "I guess the way they move for those can you make it more linear and impactful rather than a slow pace for that scene".

- The shot (3.00 to 4.60 s) moved at three speeds: the reference's slow pan, then its turn, then nothing at all under the flicker. It is now one move: from a little wider, his eyes pushed in on at one rate (2.36% a frame, so he grows to 1.75 times his first size by the cut), turning at one rate (0.29 degrees a frame) and drifting right at one speed, straight through the black and white switch and the flicker into the cut. The icon and the realistic portrait share it.
- The woods and the fire close in at 1% a frame, slower than he does, and slide left at 18 px a frame against his drift, so they run past behind him.
- Nothing eases, pops or settles. White frames still at 1.80 and 2.80 s, the white flash at 8.80 s. Copy sent: `.promo/edit-6/out/send/edit-6-the-eyes-v11.mp4`.

## Depth at the breach and the rider (2026-12-02)

His words, verbatim, on a screenshot of the smoke burn into the gold-crowned rider at 6 s: "make the effects have more depth for this specific part rather than that."

- The burn's dark patches are gone. Both paintings now carry their depth: a depth model (Depth Anything V2 small, Apache-2.0, run once in the container on the part of each painting that shows; the maps are `.promo/edit-6/art/rider-depth.png` and `breach-depth.png`, outside git) tells near from far, so the camera moves through each picture as a scene. The near parts come forward faster than the far ones, each depth at its own steady rate, and the far parts sit a little out of focus and hazed.
- The breach (5.6 to 6.2 s): the camera pushes into it from its first frame, the storming crowd below coming on faster than the walls.
- The way through (5.93 to 6.4 s): the camera flies through three banks of battle smoke, one after another, each growing as it comes on, the nearer the larger and softer. At 6.13 and 6.2 s, where they are thickest (9 in 10 of the frame), the breach gives way to the rider, who comes out of the smoke from the middle of the frame.
- The rider (6.2 to 7.0 s): the push goes on, his horse and the men beside him coming on faster than the banners behind, which slide less and sit softer, and it runs on into the light that gives way to Mehmed's face.
- No rays, nothing pops or settles, no trail of copies. White frames still at 1.80 and 2.80 s, the white flash at 8.80 s. Copy sent: `.promo/edit-6/out/send/edit-6-the-eyes-v12.mp4`.

## The sounds on the effects (2026-12-02)

His words, verbatim: "and add a click or flicker sound that matches the effects (white switch transition or the glitches)".

- Made in `edit.py` from noise and tones, so nothing is borrowed and nothing needs clearing: a shutter's click (a sharp tick, a little metal, a short body and a breath of air) on each white frame (1.80, 2.80 and 8.80 s); a tube's flicker (buzz and crackle catching three times, about 70 ms) on each black and white frame (3.60, 4.33, 4.47, 4.60, 8.73, 9.20, 10.07, 10.93 and 11.07 s), with a click on top at 3.60 s, the switch to the realistic Constantine, where the song is at its loudest and a flicker alone was lost (measured); a digital glitch (a crushed burst that falls in pitch and cuts out and back) on each burst of white bars and on the opening's broken frame (1.60, 3.13, 3.47, 9.80 and 13.73 s); a softer tick on the grey THAT (8.67 s).
- Each lands on its frame. Each is as loud as its kind allows and no more than a set amount over the song around it, so a click is clear without jumping out of a quiet bar (the white frame at 2.80 s, where the song is quiet, takes its click 6 dB softer than the one at 1.80 s). Where the song and the sounds pass 0.9 of full scale they are bent softly under it, never clipped (the song's own loudest peaks, which went past full scale, are now held too).
- The mix is written as `.promo/edit-6/out/edit-6-sound.wav` and is the master's sound. Copy sent: `.promo/edit-6/out/send/edit-6-the-eyes-v13.mp4`.

## The page in Purify at the end (2026-12-02)

His words, verbatim: "make the read about it in purify show the desktop version of the 1054 history page". Asked which page, since Purify's 1054 page is the Great Schism and this edit is the fall of Constantinople, he chose "1453: the fall".

- The page is purifyapp.net/history/fall-of-constantinople, captured from the live site at desktop size (1440 by 900 at twice the pixels, its dark palette). The full-page capture dropped the site's header bar, so the bar is taken from the screen capture at the same scroll (the two match to within half a level below it). The real page: its own type, its picture of the siege (Jean Le Tavernier, public domain) and its title.
- Laid straight over the page, the centred words fell on the page's own centred text, white on white. So on PURIFY (14.47 s) the page comes in behind the words out of focus and in shadow, and the words read clean; from 15.33 s the focus pulls to it at one steady rate while the words fade, and the edit ends on the page itself, sharp, scrolled up at one speed to its top (Purify's bar, the siege and the title), coming on toward us at one rate. Over the page a soft dark halo hugs each letter instead of a box.
- White frames still at 1.80 and 2.80 s. Made as v14, which was not sent: his word on the type (below) came first, and it went to him as v15.

## Cleaner type at the end (2026-12-02)

His words, verbatim: "in the outro make the text font cleaner and the placing cleaner".

- The line about Purify leaves the reference's thin, glowing stagger (each line starting at a different point, the lightest weight with a blur around it) for a clean stack on one centre line, all in DM Sans, drawn at twice the size for clean edges, with no glow: READ ABOUT IT IN as a small spaced label (medium weight), PURIFY large (medium, 96 px caps), purifyapp.net small beneath (regular, a little dimmer), an even rhythm between them, the block centred in the frame.
- Each word still comes in on the reference's beat, already where it will stay, so nothing moves when the next arrives. The white bars at 13.73 s cross the area the words will fill.
- Copy sent: `.promo/edit-6/out/send/edit-6-the-eyes-v15.mp4`.

## The music to the last frame, and the storm over the wall (2026-12-02)

His words, verbatim: "there is a part where the audio ends and the edit is still playing. make sure the outro matches the audio ending." Then, while that was being made, on Mehmed's turbaned profile at 7 s and a painting of the Ottoman storm over the broken wall: "I don't like this image can you replace it with this image".

- The sound: the reference's own sound is cut off at 15.02 s with the song still playing near full strength (-13 dB at 15.0 s, against -10 dB at 13.0 s), and the old fade stopped it there while the end ran on to 16.53 s in silence. Now the song plays its last bar once more: just before the drum hit that starts at 14.872 s it goes back exactly one bar (2.0956 s, four beats at 114.65 bpm, measured from the song's own beat), to the same hit at 12.777 s, the join (8 ms) hidden under the hit. Every hit of the repeated bar lands one bar after its original (measured), so the beat never breaks; the music fades over the last half second and is silent on the last frame, as the page stands sharp.
- The storm: in the profile's place (6.87 to 7.87 s) the painting he sent, given its depth like the breach and the rider (Depth Anything V2 small): the camera pushes in, the broken wall and the fallen in front coming on faster than the banner and the city behind. It arrives from the rider through the same light and gives way to the burning walls through it. The Theophilos rider that was laid over the face for three frames went with it: over a crowded battle it would only blur it.
- Copy sent: `.promo/edit-6/out/send/edit-6-the-eyes-v16.mp4`.

## The ring at the end, and OUT ON (2026-12-02)

His words, verbatim, on v16: "the audio bugs and resets". Before it, on the end: "and say out on (android logo) and (iPhone logo)"; asked which marks, with Apple's rule on its logo named (only its own App Store badge is licensed to others), he chose "Android robot + Apple logo", then asked "wait what is the apple badges?" and was shown both stores' badges where they would stand; his choice stood.

- The sound: the bar played again was heard as a jump back. The reference's sound is the creator's own fifteen-second clip ("original sound", 15 s), so no longer copy of it exists to borrow from. Now the song stops on its last full hit (14.872 s), let go 0.12 s after it, and that last moment rings on in a hall made from noise, each frequency dying on its own and the highs fastest, so it darkens as it goes: about 20 dB under the music through the page, then out over the last third of a second, silent on the last frame. Nothing repeats. The address, purifyapp.net, now lands on that last hit (14.87 s, from 15.07 s).
- OUT ON: Purify is live on both stores (its Google Play and App Store pages answer, "Purify: Orthodox Hub App"). The line stands at the foot of the frame, centred: OUT ON in the label's type, then the Android robot's head and the Apple logo, white, one colour (Simple Icons). It comes in over three frames from 15.67 s as the last of the words leave the page, and holds to the end; the foot of the frame falls almost to black under it, so the page reads from its top (Purify's bar, the siege) while its title sinks into the dark behind the line. The risk named to him: Apple's rules allow its logo to others only in its own badge, so Apple could ask for the post to come down.
- Copy sent: `.promo/edit-6/out/send/edit-6-the-eyes-v17.mp4`.

## A smoother end (2026-12-02)

His words, verbatim: "make the outro smoother it seems laggy".

- The edit ran at the reference's fifteen frames a second throughout. That suits its cuts, but a page scrolling at one steady speed steps visibly at that rate. The file is now thirty frames a second: up to the line about Purify every frame is the reference's, shown twice, so nothing there changes; from 13.73 s every thirtieth of a second is its own frame, so the page's scroll and push, the focus pull and the fades of the words and of OUT ON move twice as finely. The white bars at 13.73 s hold their whole fifteenth, the same bars in both halves.
- Copy sent: `.promo/edit-6/out/send/edit-6-the-eyes-v18.mp4`.
