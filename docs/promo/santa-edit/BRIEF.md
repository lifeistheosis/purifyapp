# The Santa edit: "Stand down, Santa"

His word, 2026-12-06: "great! now start working on our next edit. reference is: https://www.tiktok.com/t/ZPNG4Dovr/ the intro will show Santa (western art) and then "stand down robin" the caption will say "stand down Santa" and then when he says "don't call me that" it's gonna show Saint Nicholas. I want the edit style to have a lot of cuts and quick paced zoom ins and transitions".

The reference is a 23.1 second TikTok edit (1080 square, 60 fps, 1387 frames): a game scene in which one figure tells another "Stand down, Robin!" and he answers "Don't call me that! It's not who I am!", then a montage of 33 shots on white flashes, negative frames, a black shape, a vertical smear and a closing of black boxes, ending on the figure on black with a subtitle. It is kept out of git. Its cuts fall on the beats and half-beats of its sound (about 120 a minute, `beats.json`).

## Version 5 (his notes on the fourth)

His word on the fourth version, the same day: "the 360 spin effect at 0:05 is trash and keep the intro slow and the revealing slow. only make the crazy edits at the drop".

| His note | What changed |
|---|---|
| The spin is trash | Gone: the one at 0:05 and the two in the montage (913, 1121), now a whip and a zoom; its code removed |
| The intro slow | Three long shots of Santa instead of seven, cut on the beats at 188 and 311: a snowy fir branch drifting slowly across, then a slow dissolve. No beat hits, no shake, no colour split; long eased pushes through the market's depth; the film opens out of black over half a second; the push into his eyes before the drop gentle |
| The reveal slow | Santa's opening reveal: the band of light takes about two seconds to cross him (30 to 140). St Nicholas's on the drop: his black shape rises in the white over ten frames and holds, he stands dark while the church comes up out of the dark (444 to 500), and the band crosses him from 456 to 504; his shot runs on to 507 (the reference's next cut but one) |
| The fast edits only at the drop | From 508 on: the punches, beat hits, shakes, colour splits, whips, zooms, glitches and pillar wipes, as in version 4 |

## Version 4 (his notes on the third)

His word on the third version, the same day: "the intro is still too static. we need shadow revealing. and the background for the clips after the beat drop need a background with depth and we need unique shadowing and effects". Then, while it was being made: "also he is cropped weirdly (he must have a clean figure", and "don't get me wrong the crop is good just small issues for example his neck here".

| His note | What changed |
|---|---|
| The intro too static | Seven shots of Santa on the beat (wide, medium, a low crane from the doll to his face, closer and closer, the rush into his eyes). The market behind him moves through its own depth map as the camera trucks and pushes, so near and far slide past each other; Santa turns a little in depth; fir branches pass close before the camera as wipes |
| Shadow revealing | The film opens on Santa as a black silhouette against the bright snow; a band of light crosses him on the first beat. On the drop St Nicholas rises as a black silhouette inside the white flash, stands dark in the church, and the band of light crosses his face. The same reveal returns after the flash at 523, on the whole Oslo figure at 1171, and on the last figure |
| Backgrounds with depth after the drop | Three real Orthodox church interiors, colour photographs by Prokudin-Gorskii (Yaroslavl 1911, Yalutorovsk 1912, Rostov 1911, Library of Congress), each with a depth map from Depth Anything V2: the camera moves through them, near parts faster than far, the far haze deeper, the focus soft |
| Unique shadowing and effects | Each shot has its own light: a sweep across him, a hard side light with a cool lit edge and half his face in shade, candlelight from below with embers rising, a backlight that strobes him to silhouette on the beat, a pulse with the beat, moonlight, a shadow passing over. The key light falls on his figure's shape and throws his shadow on the church behind him; incense drifts in front and behind; out-of-focus pillars pass before the camera as wipes |
| A clean figure, his neck | Every figure re-cut by a segmentation model (BiRefNet), guided where it took a whole painted panel for the saint; the halo a whole disc; where the icon's neck is narrower than its beard and halo (Novgorod, the small Sinai icon, Kholmogorets), the notches beside it filled with the picture's own paint, so head, neck and shoulders read as one; the paint denoised and sharpened less, so it is clean rather than sandy; the Russian Museum's figure, which could not be cut cleanly, replaced by Kholmogorets |

## Version 3 (his notes on the second)

His word on the second version, the same day: "getting better but still a lot of issues with the edit itself. movement is too static. there isn't motion effects. there isn't good transitions. images are cropped are bugged in certain frames. there should be more overlay effects. and saint Nicholas should be revealed AFTER the "that's not who I am" line is finished".

| His note | What changed |
|---|---|
| St Nicholas revealed after the line | The whole of "stand down Santa" and "don't call me that it's not who I am" plays over Santa. On the drop, the camera rushes into Santa's eyes, the reference's white flash takes the frame, and St Nicholas (Sinai, 13th century) comes out of the white at the same place, snow bursting outward from him |
| Movement too static | Santa's intro is now five cuts on the beat (0, 95, 188, 281, 371), each closer; every shot punches in on its cut (an exponential ease over nine frames, from 1.3 times or 0.8 times its size, turning from up to 8 degrees), drifts, and is hit on every beat: a 5.5% push, a shake of about 12 px and a degree, falling away over a quarter of a second |
| No motion effects | Real motion blur on every fast move (up to seven samples a frame), zoom blur through the punches and transitions, the near snow streaking past when the camera rushes, a 7 px split of the colours on every beat |
| No good transitions | Every cut is a transition, three frames out and four in: a zoom through, a whip (left, right, up, down, with its smear), a spin, a glitch (bands shoved sideways, colours split), the reference's white flashes and negatives on their frames, a rush into St Nicholas and a dip to black for the end |
| Crops bugged in certain frames | The black shape and the closing boxes, which read as faults over icons, are gone; a figure cut by its picture's edge (the Novgorod bust) fades out toward that edge; no ground's mirrored edge is ever seen; no face is enlarged past about twice its source (the Kholmogorets, Zaraysk and Russian Museum icons are shown whole, never as close-ups) |
| More overlays | Two soft washes of light drift at the edges and brighten through each transition (pools, not rays); large soft bokeh; dust motes and light snow in depth; film's own specks; grain; bloom |

## Version 2 (his notes on the first)

His word on the first version, the same day: "its ok but 5/10. make the background of the intro a winter Christmas background and snow particles falling. and then the "don't call me that that's not who I AM" part should be a quick transition from Santa to St Nicholas. also the icons of saint Nicholas are kinda low quality and invisible. a filter is fine but only if the subject is visible. and I like edits with depth map and layer of images that form kind of like a layer by layer effects (we create a layer of visual edit) rather than just one image. and the movement and transition is quick and smooth and accordance to the beat also".

| His note | What changed |
|---|---|
| A winter Christmas background, snow falling | Santa stands before Kustodiev's *Christmas Tree Bargain* (1918), fir trees sold in the snow before an Orthodox church, softened and turned to evening; snow falls in three depths, the far behind him, the near before him, large and out of focus |
| A quick transition from Santa to St Nicholas | From the beat at 188: the camera rushes into Santa's face (zoom blur, the snow streaking past), a soft white, and St Nicholas's face comes out of it at the same place and the same size, landing on the beat at 220, just after "don't" |
| The icons low quality and invisible | Larger sources (the Oslo icon at 3194 px, three Sanok and other icons at 1280 to 1920 px); the dark filter now only on the ground; each figure graded by its own face to a readable level, with local contrast and a little sharpening |
| Depth, layer upon layer | Every shot is layers: the icon's own ground (the figure painted out, blurred, dark), St Nicholas cut from it with a soft glow and shadow, snow or dust in depth; the ground moves at a third of the figure's speed. Some shots float the icon's scenes behind him as cards at three depths; the narrative scenes float as tilted cards over their own blur |
| Quick, smooth, on the beat | The reference's cuts are kept (on its beats and half-beats). Each shot arrives with a quick eased push (ten frames) out of a zoom blur, drifts, and gives a small push on every beat inside it; the shake of the game footage is gone |

What stays from the reference: the cut, the sound, the captions and their timing, the white flashes, the negative frames, the black shape, the smear, the closing boxes, the end figure's approach and the subtitle.

## The shots (version 5)

| Frames | Ours |
|---|---|
| 0 to 187 | Nast's Santa (1881) in Kustodiev's snowy Christmas tree market (1918), wide, a slow push: a black silhouette, the light crossing him slowly; "stand down Santa." |
| 188 to 310 | closer, a soft shadow passing over him, after a fir branch drifts across; "do-", "don't call me that" |
| 311 to 434 | closer still, after a slow dissolve, the push slowly gathering into his eyes; "it's not who I am." |
| A (435 to 507) | the reveal, slow: St Nicholas (Sinai, 13th century) as a silhouette in the white, dark in the Yaroslavl church, the light crossing his face |
| C to END | the fast edits, as in version 4 (C Sinai 11th century; D, R, R2, X, Z, Z2, AA Oslo; E, J, Q Owczary; F, O, T Kholmogorets; G, S Zaraysk; K, V, W Novgorod; the cards H, I, L, M, N, P, U, Y; K2, AB Sinai; AC the two-shot; END the troparion) |

## The words

- The intro's caption is the reference's own, stage by stage and frame by frame (25 stages, a smear for a frame as a word lands), with "Santa" for "Robin". Its hyphens are the reference's; there is no em dash.
- The end subtitle is a phrase of the troparion of St Nicholas, verbatim: "thou didst by humility acquire greatness, and by poverty, riches." (The Divine Liturgy of St John Chrysostom, Greek and English, London 1914, pp. 124 to 125, the Dismissal Hymn for December 6; the app's own text, `data/saints/nicholas-the-wonderworker/stories-and-prayers.json`). It is labelled "Troparion:" where the reference names its speaker.
- The sound is the reference's own, whole: it says "Robin". The caption says "Santa", as he asked.

## Rules checked

No rays (the flash of light, the glows and the light pools are soft; the sweeps are bands of light crossing the figure, not beams); no sparkle (snow, dust and embers are round); no stripe down an edge; no parchment (the grounds are dark and cool, Santa's paper is gone); no em dash; nothing from the heritage list (Greece, Italy): the pictures are held in Egypt, Norway, Poland, Russia and the United States, the church photographs by the Library of Congress. No gold is added; the halos', grounds' and iconostases' gold is tempered in the grade to a muted metal. Every word holds 4.5 to 1 (`RECORD.md`): the caption box is darker than the reference's and the red "I" lighter, and the end subtitle has a soft dark backing.

## Posting

The sound is the reference's (a borrowed TikTok sound): TikTok only, never promoted, never posted beyond TikTok (the board's Guardrail 2). Best posted without its sound in the file, with the reference's sound added in TikTok by "Use this sound". The caption carries the credits, the Oslo photograph's licence among them ("Photo: Frode Larsen / Nasjonalmuseet, CC BY 4.0").

## Open

- Several of the pictures are held in Russia (the Tretyakov's Novgorod icon, the Russian Museum's, Zaraysk, the Yaroslavl Art Museum's Kholmogorets, the executioner scene). Russia's museum law (54-FZ, article 36) is not assessed by a lawyer, as for the meek edit.
- The Oslo photograph is CC BY 4.0: its credit must be in the caption wherever the film is posted.

## Version 1 (in the Vault)

The first version (commit `c296f60a`) followed the reference one to one: its game camera measured frame by frame, its dark grade held to the reference's tone shot by shot, the icons flat under it, a hard cut from Santa (on a dark ground) to St Nicholas. Its record is that commit's `RECORD.md`. He rated it 5 out of 10 for the reasons above.
