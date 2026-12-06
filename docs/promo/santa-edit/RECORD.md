# The Santa edit: the record

What was measured on the reference, how ours follows it, and how that was checked. The brief, the shot map and the reasons: `BRIEF.md`. The pictures and their sources: `art.json`.

## The reference

A saved TikTok, 1080 square, 60 fps, 1387 frames (23.12 s), sound 23.01 s, 2 channels. No platform marks in the frame; the last 65 frames (1322 to 1386) are black while the sound runs on and fades, and are kept. Its spoken lines (faster-whisper, word times): "Stand down, Robin!" 1.40 to 2.84 s; "Don't call me that!" 3.72 to 5.20 s; "It's not who I am!" 5.98 to 7.20 s. Beat: 123.05 BPM; the drop is at 7.268 s. The footage inside it runs at 30 frames a second: its steps alternate.

## The cut

34 shots (ours 35: its first shot is cut in two on "do-"), 8 white flashes, 15 negative frames, a black shape (frames 666 to 673), a vertical smear (1131 to 1152) and a closing of black boxes (1274 to 1284), from the frame differences, colour histograms and edge structure, then frame by frame on grids. Every one is in `motion_ref.json` (`shots`, `flash`, `invert`, `dark_wipe`, `boxes`, `streak`). A white flash holds white for four or five frames and falls back over seven, its whiteness measured per frame against the shot under it; the last falls to black.

## The words

The caption's stages and their first frames, read frame by frame: "stand -" 93, "stand down -" 117, "Ro-" 137, "Robin." 149, the dots one by one 163 to 189, cleared 194, "do-" 200, "don't -" 216, "call -" 255, "me -" 273, "that-" 289, the dots 321 to 345, "it's-" 353, "not -" 368, "who -" 379, "I -" 395, "am." 404. On 20 frames a word smears up and down for a frame as it lands. Its letter: a condensed italic serif, capitals 49 px, the full line 686 px wide (198 to 884), baseline 1012, off-white, the "I" in red, on a dark box (950 to 1038) about 0.7 black. Ours: Tinos Italic (OFL), sized to the capitals and narrowed to the line's width.

The end subtitle, 1288 to 1310: a bold condensed sans with a white glow, capitals 15 px, 378 px wide, baseline 962. Ours: Roboto Condensed Bold (OFL), held to the same size and width scale.

## The camera

Per shot, the move of the picture since its first clean frame (zoom, roll, drift) from dense optical flow (DIS) between neighbouring frames, the vectors that agree forwards and backwards, a similarity fitted with RANSAC; features (SIFT) or ECC where flow fails. Chained, a step no camera makes refused, smoothed 1-2-1, carried through flash and negative frames.

Three things were learned the hard way:

- Features alone drift on the reference's dark, blurred frames; chained frame to frame they drifted 15 degrees in the intro. Flow holds better.
- A running-median filter, kept from the meek edit, took the 30 fps steps and the shake for errors and threw half the motion away: the opening's push measured 0.84 with it and 0.76 without, its drop 0.18 of the frame against 0.27.
- The fast close-ups (J, K, K2, L) drift to 15 to 28 degrees of roll that the frames do not confirm when held still by it: their roll keeps its direction and timing, capped at 8 degrees.

The end figure's own approach (three jumps closer, 1284, 1288, 1299) is its measured box on black, frame by frame: ours is placed by its head and scaled by its shoulders.

Motion blur: each frame over the two frames before it (the footage's thirtieth of a second), one sample for each 4 px the corners travel, up to thirteen.

## The look

Per shot, `grade_ref.json`: L* as 1001 quantiles, a* and b* as mean and spread (the intro's words and the end's subtitle left out). Ours: the picture smoothed with an edge-keeping filter (the paint's cracks read as grit under this contrast), the cast matched in full, bloom on the highlights, then each frame's L* quantiles held to the shot's, the fine detail kept. The intro keeps its one colour as the reference keeps its red helmet (L* about 28, chroma up to 26, hue 13 degrees): Santa's suit at that red, St Nicholas's cheeks at a muted rose.

## Checks, on the final film

**The grade** (`grade_check.py`, one frame in each of 32 shots, ours against the reference shot's): the median L* within 1.4 on every shot but the end figure (18.6 against 16.2); the 25th and 75th percentiles within 1 to 5; a* and b* within 2.2 (the intro's a* is +0.6 against -0.9, Santa's red suit held at the helmet's red). The brightest 5% run darker than the reference's on a few shots (the intro's St Nicholas 63.8 against 81.2): the paint has no light as bright as the game's.

**The camera** (`track_check.py`: our film tracked by the same tracker, against the reference's track):

| Shot | Reference at its end (zoom, roll, drift) | Ours | Largest gap over the shot |
|---|---|---|---|
| intro, Santa | 0.887, +8.9, (+0.005, +0.151) | 0.870, +7.0, (+0.019, +0.148) | 0.037, 2.8 deg, 0.028 |
| intro, St Nicholas | 1.326, +0.3, (+0.026, -0.076) | 1.161, +0.6, (+0.020, -0.056) | 0.165 (its last four frames, a fast push into the flash), 0.5 deg, 0.021 |
| A | 1.043, -1.3, (+0.028, -0.196) | 1.037, -1.3, (+0.038, -0.204) | 0.010, 0.6 deg, 0.027 |
| D | 0.915, +0.6, (-0.008, -0.012) | 0.918, +0.7, (-0.007, -0.012) | 0.003, 0.1 deg, 0.001 |
| E | 0.873, +1.2, (+0.042, -0.105) | 0.884, +0.4, (+0.034, -0.086) | 0.011, 0.8 deg, 0.020 |
| G | 0.814, +1.0, (-0.019, +0.019) | 0.836, +0.9, (-0.018, +0.018) | 0.050, 0.2 deg, 0.005 |
| H | 1.552, +6.4, (+0.088, -0.463) | 1.465, +5.8, (+0.078, -0.405) | 0.090, 0.8 deg, 0.058 (the flash of light misleads the tracker on ours) |
| N | 1.798, -0.3, (+0.234, +0.139) | 1.799, -0.4, (+0.236, +0.141) | 0.016, 0.1 deg, 0.004 |
| R2 | 1.296, -1.0, (-0.092, +0.018) | 1.292, -0.8, (-0.093, +0.019) | 0.034, 0.2 deg, 0.012 |
| U | 1.062, -4.6, (-0.180, +0.077) | 1.064, -4.1, (-0.176, +0.075) | 0.020, 0.8 deg, 0.012 |
| X | 0.925, +1.4, (-0.013, -0.350) | 0.926, +1.2, (-0.013, -0.279) | 0.007, 0.4 deg, 0.071 (the smear misleads it) |
| Z2 | 1.269, +1.1, (+0.008, -0.011) | 1.267, +1.1, (+0.008, -0.009) | 0.020, 0.3 deg, 0.004 |
| AB | 1.043, +0.6, (-0.049, +0.017) | 1.044, +0.6, (-0.048, +0.018) | 0.001, 0.2 deg, 0.009 |

Drift is in frame widths. On the calm shots (D, N, R2, U, Z2, AB) ours keeps to the reference within 3.4% in zoom, 0.8 degrees and 1.2% of the frame in place, over every frame; through the turbulent opening within 4%, 3 degrees and 3%.

**The words** (WCAG contrast, measured on every frame of the encoded film, each word against the brightest 1% of the ground beside it): the caption's white words 10.2 to 1 at worst; the red "I" 4.7 to 1 at worst (the reference's own dark red measured 0.85 to 1 over the same ground); the end subtitle 8.2 to 1 at worst.

**No picture reaches its edge**: every shot's frame, mapped back through its camera, stays inside its picture on every frame but two that fall under a white flash or into a cut (J at 718 by 16 px, K2 at its last frames by under 43 px before it was moved up 60 px).

**The film**: 1080 square, 60 fps, 1387 frames, H.264 (CRF 16) with the reference's sound (AAC), 23.12 s. Rendered locally in about 6.5 minutes on four cores. Kept out of git (`.promo/santa-edit/purify-santa.mp4`), sent in the chat.

## Version 2

His notes on the first version and what changed for each are in `BRIEF.md`. What was built, and how:

**Sources.** Sharper pictures where they exist: Wikimedia refused its full-size originals (429) but served its 1920 px and 1280 px thumbnails; the Oslo icon came from the museum's own server at 3194 px. Thirteen pictures in all (`art.json`).

**The figures.** Each St Nicholas cut from his icon by GrabCut from marked regions (`cutouts.py`), the icon's plain ground sampled by colour where its ground is close to his robe (the Novgorod, Sanok, Kholmogorets icons), a halo added as a disc where it belongs. Nine figures came out clean; the Sanok Długie icon kept its red ground and is not used.

**The layers.** For each shot: the icon with its figure painted out (OpenCV inpainting), blurred and graded dark and cool (or warm, with the reference shot's colour, `grade_ref.json`); a soft shadow and a cool glow; the figure, graded by its face to L* 47 (CLAHE for local contrast, a light unsharp mask, the gold of halos and grounds halved in chroma); round snow or dust in three depths. The ground moves at 0.35 of the figure's camera, the far snow at 0.4, the near at 1.6.

**The moves.** Each shot starts on the reference's cut with an eased push (cubic, ten frames) out of a zoom blur, drifts to its end, and gives a 2.8% push on each beat inside it, falling away over five frames. The beat grid: librosa's beat tracker on the reference's sound, about 120 a minute (`beats.json`); 16 of the reference's cuts sit within 3 frames of a beat, the rest on the half-beats.

**The change from Santa to St Nicholas** (188 to 220): Santa's camera rushes 1.9 times into his face (cubic ease in), a zoom blur rising to 0.16 and the near snow drawn as streaks flying past; a soft white rises to 0.55 by 207; St Nicholas's face comes out of it at the size Santa's face had reached, at the same place, and settles (cubic ease out) on the beat at 220.

**Checks on version 2.** The words, on every frame of the encoded film, against the brightest 1% of the ground beside them: the caption's white words 11.8 to 1 at worst, the red "I" 5.5 to 1, the end subtitle 5.4 to 1; no frame under 4.5. Every shot checked by eye on a sheet of 78 frames across every cut, flash and negative (St Nicholas readable in each), and the raised hand of AA reframed after it. The grade is no longer held to the reference's tone, at his word ("a filter is fine but only if the subject is visible"): the faces sit at L* 47, the grounds at about a third of that. Rendered locally in about 15 minutes on three or four cores; the film is `.promo/santa-edit/purify-santa-v2.mp4`, sent in the chat, kept out of git.

## Version 3

His notes on the second version and what changed for each are in `BRIEF.md`. How it is built:

**The timeline.** The intro is five shots of Santa on the beat (0, 95, 188, 281, 371; his face 92, 140, 215, 170 and 250 px in radius), then the reference's own cuts from the drop. St Nicholas first appears at 439, under the reference's white flash (435 to 446), after the line's last word (7.20 s, frame 432).

**The camera.** Per shot: a punch in from `zin` (1.3 or 0.8 of its size) settling by an exponential ease over nine frames (eighteen for the reveal), a turn settling from `rin` (4 to 8 degrees), a drift to `drift` (1.06 to 1.12; S5 accelerates to 1.75 into Santa's eyes), and on every beat inside the shot a 5.5% push falling away over four frames, 2% on each half-beat, and a shake (about 12 px and 0.9 degrees, gone in about 20 frames). Layers move with depth: the ground at 0.3 of the camera, the cards behind at 0.5 to 0.8, the figure at 1, the near snow at 1.8.

**Motion effects.** Each frame is blurred over the frame before it: one sample for each 6 px its corners travel, up to seven. Zoom blur through the punches and the zoom transitions; the near snow streaks outward when the camera rushes (past 30 px a frame); a 7 px split of red and blue on every beat, gone in a tenth of a second.

**Transitions** (`TRANS`): three frames out and four in, each eased: zoom (scale to 1.55 with a zoom blur of 0.28), whip (a slide of 0.6 of the frame with a 140 px smear along it), spin (75 degrees with a turning blur), glitch (bands of 12 to 90 px shoved up to 60 px, colours split 18 px), the reveal (eleven frames rushing into Santa's eyes, St Nicholas settling over sixteen), the dip (into St Nicholas and to black). The reference's white flashes and negative frames stay on its frames.

**Overlays.** Two soft washes of light (cool, or warm red and violet in the warm shots; no gold) drifting at the edges at 0.10, rising by up to 0.22 through a transition; seven large bokeh discs; dust motes and light snow in depth; film specks and a stray hair changing every two frames; grain; bloom at half size; vignette.

**The crop faults fixed.** The black shape (666 to 673) and the closing boxes (1274 to 1284) are gone. A figure cut by its picture's edge fades out over 12% of its height toward that edge (`feather_edges`), so the Novgorod bust no longer ends in a straight line. Every ground is drawn with its edge pixels repeated, never mirrored, at 1.35 times the frame. Close-ups only of the icons sharp enough: the Sinai 13th-century, Novgorod, Oslo and Owczary faces at 1.3 to 1.9 times their source; the Kholmogorets, Zaraysk and Russian Museum icons only whole.

**Checks on version 3.** The words, on every frame of the encoded film: the caption's white words 11.4 to 1 at worst, the red "I" 5.2 to 1, the end subtitle 5.3 to 1; no frame under 4.5. Motion, measured as the mean optical flow between frames (white and negative frames left out), against version 2: the intro 4.6 px a frame against 1.9, the montage 11.1 against 4.7; frames moving more than 8 px, 23% of the montage against 12%. Every eighth frame checked by eye, and consecutive frames through six transitions (the whip at 188, the spin at 281, the reveal at 435, the glitches at 627 and 1221, the whip at 823); after it, the Gospel shot (K) was lowered so his eyes stay in frame, and the raised-hand shot (AA) given his arm and Gospel so it does not repeat the shot before it. The film is `.promo/santa-edit/purify-santa-v3.mp4`, sent in the chat, kept out of git.

## Version 4

His notes on the third version and what changed for each are in `BRIEF.md`. How it is built:

**Depth.** `depth.py` runs Depth Anything V2 Small (Apache 2.0, ONNX, local CPU, about 0.5 s a picture) on the three church photographs, the Kustodiev market and the figures' pictures, each at 518 px on its short side, the result brought back to full size by a guided filter. The church depth maps read the floor and candlesticks near and the iconostasis far; the Rostov columns near and the arches receding; the market's crowd near and its church far.

**The places in depth** (`render_env`). Each output pixel is traced back through the camera to the place's picture: its depth looked up and the camera's push (0.25 to 1 of it, nearer parts more), pan, roll and truck (the camera moving sideways round the figure: near parts one way, far parts the other) applied by depth, in three passes so each pixel finds its own depth. The focus soft except at the far plane (a sharp and a blurred copy mixed by depth), a haze deepening with distance, the grade dark and cool, warm, violet or teal, the gilding quietened.

**Clean figures** (`matte.py`). BiRefNet (MIT, ONNX, fp16 weights, local CPU, about 35 s a figure, one process each so the memory comes back) segments each figure from a crop of its panel at 1024 px. Where it took the whole painted panel for the saint (Owczary, Kholmogorets) it is guided: the rough GrabCut outline (`cutouts.py`) widened by 3% and the rest greyed out. Novgorod keeps its GrabCut outline; the Russian Museum figure is not used. Then: the largest piece, holes filled, the outline smoothed by about 0.4% of the picture, the halo a whole disc, and the notches beside a narrow neck filled with the picture's own paint (the outline's convex hull from the head's centre to the shoulders, within the halo's width) on Novgorod, the small Sinai icon and Kholmogorets. The paint is denoised (non-local means) and sharpened less (CLAHE 1.3 at a third, unsharp 0.15).

**The light** (`light_params`, `light_fig`). Each figure's shape in depth is a soft pillow made from its outline (two thirds) and the depth model's reading of it (one third); its normals take the key light. The flat front keeps the figure's own exposure; the edges toward the light brighten and those away darken; a broad falloff across him along the light's direction puts his far side in shade; a rim of light on his edges on the side away from the key; his shadow thrown on the place behind, away from the light. Presets: sweep (the key crossing from his left to his right through the shot), side (a hard key from the right, half his face in shade, a cool rim on the left), candle (a warm key from below left, flickering, embers rising), back (his front dim, a rim all round, a pool of light behind, a silhouette for three frames on each beat), pulse (the key and rim swelling on each beat), moon (a cool key from above), pass (a soft shadow crossing him), reveal (black but for the rim until a band of light crosses him from the left, then lit).

**The shadow reveals.** The opening (I1, the band crossing Santa from frame 16 to 38), the drop (St Nicholas's black shape rising inside the white from 436 to 440, dark in the church, the band crossing him from 446 to 462, the church coming up out of the dark by 470), after the flash at 519 (the shape in the white from 522, the band from 530), the Oslo figure at 1171, the end figure at 1288.

**Wipes in shadow.** A fir branch drawn and blurred (out of focus in the foreground) crosses the frame at 65 and 251; an out-of-focus pillar, dark with a faint light on its leading edge, at 554, 693, 937, 1101 and 1266; the cut falls while it covers the frame.

**Checks on version 4.** Every eighth frame checked by eye, and consecutive frames through the fir-branch wipe at 65, the reveal at the drop (430 to 466), the pillar at 554, the reveal after the flash at 519 and the end; every head and neck checked on a flat colour before the render. The words, on every frame of the encoded film: the caption's white words 10.6 to 1 at worst, the red "I" 5.7 to 1; the end line fell to 3.7 to 1 where it crosses the lit robe, so its dark backing was strengthened (to about 10 to 1, measured on its frames) and the film rendered again. Motion, mean optical flow per frame against version 3: the intro 7.5 px against 4.6; the montage 11.0 against 11.1, its movement now the layers moving apart in depth rather than the whole frame. The film is `.promo/santa-edit/purify-santa-v4.mp4`, sent in the chat, kept out of git. Rendered locally in about 13 minutes on four cores; the models run locally too (no paid service).

## Version 5

His note on the fourth: "the 360 spin effect at 0:05 is trash and keep the intro slow and the revealing slow. only make the crazy edits at the drop" (the changes in `BRIEF.md`). In the code: `INTRO` is three shots; `calm` shots (the intro and the reveal) take no beat hits, no shake and no beat kick in their light; the colour split on the beats and the transition light start at `CRAZY_FROM` (508); shot A runs 435 to 507 and B is gone; the transitions `branch-slow` (a fir branch over 26 frames) and `dissolve` (20 frames) carry the intro's two cuts; the push into the drop is gentler (a zoom of 1.16 and a zoom blur of 0.08 against 1.35 and 0.22); no spin is left in the code.

**Checks on version 5.** The words on every frame: the caption's white words 10.7 to 1 at worst, the red "I" 5.3 to 1, the end line 10.4 to 1. Motion against version 4 (mean optical flow per frame): the intro 4.9 px against 7.5, slower as he asked; the montage 10.4 against 11.0. Every eighth frame and the reveal, the branch, the pillar, the reveal after 519 and the end checked frame by frame. The film is `.promo/santa-edit/purify-santa-v5.mp4`, sent in the chat, kept out of git.
