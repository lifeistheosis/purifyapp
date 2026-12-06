# The editing style: a trend edit, copied 1:1

When he sends an edit and asks for a Purify version "1:1", this is how it is made. Learned on the meek edit (`docs/promo/meek-edit/`), 2026-11-26, in four rounds of his corrections; logged at his word of 2026-12-06: "log everything you learned from this edit into the SSM board and editing style". The board carries the same lessons (Training, Styles: `EDIT-TREND`, In the works, the Vault).

## What 1:1 means

Four things, all from the reference: **the cut, the look, the moves and the sound.** Only the pictures and the words are ours. Each time one of the four was changed, he sent it back:

| What we changed | His word (2026-11-26) | So |
|---|---|---|
| The house's type, a neutral grade, a calmer black and white | "ensure the effects, visuals, and design is 1:1" | Its grade, its ink, its glow, its lettering, its end card |
| The app's narration over a cleared bed, in place of its sound | "😭 bro what is this put the original audio" | Its own sound |
| Zooms and transitions placed by eye | "the tracking and movement and transition animation could definitely be better" | Every move measured on it, frame by frame |

Make the first version with all four. A version with our own look or sound is a different piece; offer it in one line, never in place of the copy.

## The order of work

1. **Take the reference apart.** Every frame out; a contact sheet at 10 frames a second; the cuts by frame difference; the beat grid and the onsets from the sound; its spoken lines with word times. A saved TikTok carries about 4 seconds of TikTok's own outro (its logo, the handle, a jingle) after the edit: find where the edit ends (the picture goes to black, the sound jumps to the jingle) and stop there. The meek edit's reference is 22.6 seconds; the edit is its first 18.6.
2. **Write the shot list** with frame numbers: what each shot shows, how it moves, how it leaves.
3. **Choose the pictures and the words** for each shot (below).
4. **Measure** the look, the camera and every transition (below), and keep them as numbers in the piece's folder. No picture of the reference is kept in git.
5. **Stills first**, at the reference's own frame numbers, side by side with it, on every shot and through every transition. Correct them before any render.
6. **Render once**, at the reference's frame rate and frame (square stays square). Track ours with the same tools and set the numbers against the reference's.
7. **Deliver**: the film, one comparison sheet (the reference above, ours below, the same frames), how to post it, and the reason for each choice.

One version, stills before video, no paid generation (CLAUDE.md, "Spend only what was asked"). The meek edit's renders were local: about 80 to 95 seconds for 558 frames at 1080 on four cores.

## Measuring

All in `docs/promo/meek-edit/`. Run Python on downloaded files with `-I`.

| What | How | Where |
|---|---|---|
| Cuts | mean difference between frames at 144 px grey, threshold 9 to 14, bursts grouped | `cutlist.py` |
| Beat and onsets | librosa: beat track and onset strength; cuts sit on onsets | (the reference's 103 BPM grid is in the record) |
| Spoken lines | faster-whisper, medium model, word timestamps | (in the record) |
| The grade | per shot, Lab: L* as 1001 quantiles, a* and b* as mean and spread, the platform's marks masked out | `grade_ref.json`, `look.py` |
| The camera | SIFT matches to an anchor frame, a robust similarity fit, re-anchored when shared content runs low | `track_features.py` |
| Small moves (panels, the end card) | ECC alignment, affine | `track_ecc.py` |
| Words that move on their own | template matching with a scale search (repeated letters fool feature matching) | (the method in `RECORD.md`) |
| A panel flying in | the background shot's own motion carried on, the difference against it, the panel's edges read per row | `motion_ref.json`, `transitions.panel` |
| A whip | the incoming subject's dark mass, its centre per frame | `transitions.whip_in`, `whip_out` |
| Flash, wipe, fall to black, the name's reveal | the frame's whiteness, the band's place, the page's lightness, the name's extent, per frame | `transitions` |

Then clean the tracks: replace frames that leave a running median (7 frames); smooth over three frames; carry a track's last frame on from the two before it, or the shot jumps just before its cut (it did, at frame 40).

**Check by tracking ours.** The meek edit, tracked with the same tool: the opening, close-up and lake within 0.6% in zoom and 0.1% of the frame in position; the first card within 3.1% and 0.9%; through the whip and the zoom, our figure 1.2% of the frame from the reference's on average.

## The look

- **Grade per shot**: match the reference shot's tone (quantiles of L*, keeping the picture's own detail) and cast (a* and b*), then finish it the way the reference is finished. On the meek edit: warm, hard contrast with peach and orange bokeh discs and a soft glow (the opening); a cream haze lifted behind a dark figure, with falling flakes (the close-up); a dark golden hour with an Orton glow (the lake). Hold the numbers to the reference's: the lake ended at L* 36.4 against 32.4, b* 21.6 against 18.6.
- **Manga panels are ink**: calm the picture (mean shift), draw its contours (an extended difference of Gaussians), fill the deepest shadows black, screen the middle tones (icons) or hatch them (paintings), remove stray specks, lay it on white paper with grey corners. Each flashed panel throws a white halo over the shot behind.
- **Lettering**: the reference's kind of letter from an open-licence face. Manga capitals: Comic Relief Bold, narrowed to 93%. Brush capitals: Permanent Marker, spaced. Its places and sizes, measured by the ink of its words.
- **Words on white** are held at 4.5 to 1 against the lightest the page gets (the meek edit's worst was 12.15 to 1).

## The motion

- **The camera of every shot is the reference's**: its zoom, roll and drift, applied to our picture frame by frame, carried on behind overlays (the opening's camera keeps moving behind the panels; the close-up keeps moving behind the panel that flies in).
- **Layers move apart where the reference's do.** On the meek edit's second card the words grew 1.38 times while the picture behind them grew 1.56; each has its own track. A layer that starts partly off the frame is drawn on a canvas wider than the frame.
- **Transitions keep their shape**: flashed panels change over two frames, the first carrying 25 to 45% of the next; the whip's outgoing card keeps leaving for ten frames after the new card lands, and the new card's words arrive with its picture; the flying panel follows its measured growth (0.54 of the frame wide on arrival, 0.71 five frames later, the full frame 54 frames later) with its corners flaring; the name arrives 1.3 times larger and settles as it is written on, left to right.
- **Motion blur only where the camera moves fast**: one sample for each 4 pixels the frame's corners travel within a frame, up to nine.

## The sound

- **Keep the trend's own sound**, cut at the edit's end, before TikTok's outro (on the meek edit, 18.52 seconds; its fade ends there and the jingle starts at 18.54). It lines up to the sample, since every cut is on the reference's frames.
- **Borrowed sound stays on TikTok** (the board's Guardrail 2): post it on TikTok only, and best without its sound in the file, adding the reference's sound in TikTok with "Use this sound". Never promote a post with a borrowed sound, and never post it beyond TikTok.
- **For an ad or another platform**, the same picture takes a cleared sound: the meek edit's `sound.py` builds one from the app's own narration of Scripture, a synthesised held note and the app's cleared ambience. Made only on his word.

## Pictures and words

- **Christ for an anime hero**, on the meek edit: the hero portrait, the Sinai Pantocrator (the app's own icon); the manga panels, icons drawn as ink (Ushakov, the Vysotsky Deesis, Novgorod, Vasnetsov); the cinematic colour shots, the Russian realists (Kramskoi's Christ in the Wilderness, Polenov's Gospel cycle). Public domain, each file's source and checksum in the piece's `art.json`.
- **Choose what survives the look.** Tried and left out: Rublev's worn Zvenigorod Saviour (noise as ink), the Saviour of the Golden Hair (its darkened face read as a skull), Vasnetsov's Christ Almighty as the colour hero (its night sky went grey under the bright grade), Rublev's Baptism for the lake (flat under the golden hour).
- **Sources**: a museum's own photograph beats an aggregator's (the Russian Museum's pages give 1200 px and the inventory number). WikiArt's JSON (the artist's list, then `ImageJson/<id>` for the holder) answered when Wikimedia refused the shared connection (429).
- **Never from the heritage list** (Greece and Italy, `lib/marketing/heritagePictures.ts`). At least six of the meek edit's nine are held in Russia, whose museum law (54-FZ, article 36) is not assessed by a lawyer; it is flagged in the piece's record, not settled.
- **Words**: Scripture verbatim (KJV, the app's own text) answers the reference's quote cards. The citations and the art's credits go in the caption, since the reference has no line for them on screen.

## What a copy sets aside, and what never moves

Set aside for a 1:1 copy, at his word: the house's type (Lora, DM Sans, DM Serif Display) and the citation on screen.

Never moves: light is a soft pool or discs, never rays; no four-point sparkle (flakes and dust are round); no stripe down an edge; no parchment (white pages are neutral white); no em dash in any word; Plus never promised to everyone; nothing from the heritage list. A grade that adds gold or yellow light (the meek edit's golden-hour lake) is said to him in the delivery, against his rule of no gold.

## Gotchas

- OpenCV's ECC returns the warp from this frame to the next; chain it forward, not inverted.
- A convex hull hides concave edges; read a shape's edges per row instead.
- The platform's marks (the TikTok logo and handle) are masked out of every measurement.
- A track loses features at the end of a fast zoom: its last frames go wild (scale 0.59 at one frame of the meek edit). Take a keyframe by hand and carry the rest from it.
- A motion-blurred subject's centre drifts toward its blur; compare positions on sharp frames.
- The reference is often small (576 px here): measure at its size, render at 1080, compare at its size.
- `.promo/` and the scratchpad belong to one container. The film is sent in the chat; the repository keeps the scripts, the measurements and the record, never the reference or a borrowed sound.

## Learned on the Santa edit (2026-12-06)

A game edit, dark and cold, 60 fps, with icons and a Nast Santa in its place (`docs/promo/santa-edit/`).

- **Game footage often runs at 30 frames a second inside 60.** Its camera steps alternate (a step, then almost none) and its shake jumps are real. A running-median filter takes them for errors and throws half the motion away (the opening's push measured 0.84 with it, 0.76 without). Smooth 1-2-1 only, refuse only a step no camera makes, and blur each frame over the two frames before it.
- **Dense optical flow tracks blurred, dark frames where features fail** (DIS, forward and backward agreeing, a similarity fitted with RANSAC). Hold each track still on its own frames before trusting it: fast close-ups drifted to 15 to 28 degrees of roll that the frames did not confirm, and were capped at 8.
- **Flat pictures under a dark grade:** match the cast in full (`sab=1.0`): keeping even 15% of an icon's gold turned the whole edit sepia. Then hold each frame's L* quantiles to the reference shot's (`tone_match`), or bloom and blur lift the middle tones: before it the intro's median ran 30.8 against 12.7, after it every shot's median is within 1.4 but the end figure's (2.4).
- **A picture on paper loses its paper.** Graded to a dark reference, Nast's cream ground became a mottled grey: cut the figure out and stand it on a dark ground with a soft light.
- **One colour, where the reference keeps one.** The reference's red helmet is Santa's red suit, held at the helmet's own red; on a saint's face the same red read as blood, so his cheeks keep only a muted rose.
- **The reference's words can fail the contrast rule.** Its dark red "I" measured 0.85 to 1 over our bright omophorion: the "I" is lifted and the box darkened until every word holds 4.5 to 1, and the delivery says so. A subtitle that crosses a bright picture gets a soft dark backing under its glow.
- **Sources:** Wikimedia refuses full-size files after a burst (429); a museum's own image server gives the full file with its licence (Oslo's Nasjonalmuseet, by IIIF). Read each photograph's licence: Oslo's is CC BY 4.0, a credit in the caption.
- **The order held:** measure, stills, the grade numbers against the reference's, one full render, track and check, then the sheet.

## His taste, from his notes on the Santa edit (2026-12-06)

The first Santa edit copied the reference's look one to one (its dark game grade, its shaking camera) and he rated it 5 out of 10: "the icons of saint Nicholas are kinda low quality and invisible. a filter is fine but only if the subject is visible. and I like edits with depth map and layer of images that form kind of like a layer by layer effects (we create a layer of visual edit) rather than just one image. and the movement and transition is quick and smooth and accordance to the beat also". So, unless he asks for a strict copy:

- **The subject is always visible.** A dark or coloured filter goes on the ground, never over the face. Grade each figure by its face to a readable level.
- **Layers, not one flat picture.** Cut the figure from its picture; put its own ground behind it, blurred and darker; a soft glow and shadow between; snow, dust or cards in front and behind at different depths; each layer moving at its own speed.
- **Moves are quick, eased and on the beat**, never a borrowed shake: a quick push into each shot as it lands on its cut, a drift, a small push on each beat inside it.
- **A transition carries meaning when it can**: Santa's face became St Nicholas's, matched in place and size.
- **The scene sets the story**: Santa got a winter Christmas market and falling snow, not a plain dark ground.
- **Sharp sources first**: the largest file there is; a museum's own server; Wikimedia's 1920 px thumbnails when its originals are refused.

The reference still gives the cut (its beats), the sound and the words' timing.

His notes on the second Santa edit, the same day: "movement is too static. there isn't motion effects. there isn't good transitions. images are cropped are bugged in certain frames. there should be more overlay effects. and saint Nicholas should be revealed AFTER the "that's not who I am" line is finished". So also:

- **Motion everywhere**: each shot punches in on its cut (fast, with a turn) and is hit on every beat (a push, a shake, a split of its colours); real motion blur on every fast move; a long still shot becomes several cuts on the beat, closer each time.
- **A transition on every cut**: zoom through, whip with its smear, spin, glitch, flash, negative; three frames out, four in, eased.
- **Overlays**: soft light leaks that brighten through transitions, large bokeh, particles in depth, film dust, grain.
- **No visible fault**: never an edge of a picture, never a mirrored edge, never a hard line where a figure's picture ends (fade it), never a shape that reads as a glitch over art, never a face blown up past about twice its source.
- **A reveal waits for its line**: the line plays to its end over what it denies; the truth arrives on the drop.

His notes on the third Santa edit, the same day: "the intro is still too static. we need shadow revealing. and the background for the clips after the beat drop need a background with depth and we need unique shadowing and effects", and on the figures, "he must have a clean figure ... for example his neck". So also:

- **Shadow reveals**: the subject first as a black silhouette (against bright snow, inside a white flash), then a band of light crossing him. On the opening, on the drop, after a flash, at the end.
- **A place with depth behind every figure**: a real photograph or painting of a place (Prokudin-Gorskii's church interiors, Library of Congress, public domain), its depth map from a local depth model (Depth Anything V2 Small, Apache 2.0), and the camera moving through it: near parts faster than far, haze deepening with distance. Not the figure's own blurred ground.
- **Each shot its own light**: a sweep, a side light with half the face in shade and a lit edge, candlelight with embers, a backlight that strobes to silhouette on the beat, a pulse, moonlight, a passing shadow; the figure's shadow thrown on the place behind; incense in front and behind. The light keeps the face's exposure and works on the edges and the far side, or the face goes murky.
- **Clean figures**: cut by a segmentation model (BiRefNet, MIT), guided where it takes a whole panel; the halo a whole disc; where an icon's neck is narrower than its beard and halo, the notches beside it filled with the picture's own paint, or the head looks pasted on; denoised, sharpened lightly. Check every head and neck on a flat colour before rendering.
- **Shadow wipes**: something dark and out of focus passing close before the camera (a fir branch, a pillar), the cut under it.
- **Slow before the drop, fast after it** (his word on the fourth Santa edit: "keep the intro slow and the revealing slow. only make the crazy edits at the drop"): the intro is a few long shots with slow eased pushes in depth, soft dissolves or a slow foreground wipe, no beat hits or shake; the reveal takes its time; the punches, shakes, splits and fast transitions start after the reveal. No spin transitions ("the 360 spin effect ... is trash").
- **Models run locally and their licences are checked**: the Depth Anything V2 Small and BiRefNet weights are open for this use; the larger Depth Anything models and the RMBG background removers are not.

## The examples

The meek edit: `docs/promo/meek-edit/` (`BRIEF.md`, `RECORD.md`, `render.py`, `look.py`, `motion_ref.json`, `grade_ref.json`, `art.json`, the trackers and the checks). Its earlier versions are in the Vault on the SSM board.

The Santa edit: `docs/promo/santa-edit/` (`BRIEF.md`, `RECORD.md`, `measure.py`, `render.py`, `cutouts.py`, `matte.py`, `depth.py`, `compare.py`, `grade_check.py`, `track_check.py`, `motion_ref.json`, `grade_ref.json`, `beats.json`, `art.json`).
