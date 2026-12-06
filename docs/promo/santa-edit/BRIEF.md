# The Santa edit: "Stand down, Santa"

His word, 2026-12-06: "great! now start working on our next edit. reference is: https://www.tiktok.com/t/ZPNG4Dovr/ the intro will show Santa (western art) and then "stand down robin" the caption will say "stand down Santa" and then when he says "don't call me that" it's gonna show Saint Nicholas. I want the edit style to have a lot of cuts and quick paced zoom ins and transitions".

The reference is a 23.1 second TikTok edit (1080 square, 60 fps, 1387 frames): a game scene in which one figure tells another "Stand down, Robin!" and he answers "Don't call me that! It's not who I am!", then a montage of 33 shots on white flashes, negative frames, a black shape, a vertical smear and a closing of black boxes, ending on the figure on black with a subtitle. It is kept out of git. Its cuts fall on the beats and half-beats of its sound (about 120 a minute, `beats.json`).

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

## The shots (version 2)

| Frames | Ours |
|---|---|
| 0 to 187 | Nast's Santa (1881) in the snowy Christmas market; "stand down Santa." |
| 188 to 219 | the change: into Santa's face, out of St Nicholas's |
| 220 to 434 | St Nicholas, Sinai, 13th century, over his icon's ground, the snow thinner; "don't call me that it's not who I am."; into his eyes on the drop |
| A, T, J | the Russian Museum's St Nicholas (14th century), whole and close |
| B, K, V, W | Novgorod, about 1200: the face, the blessing hand and the Gospel |
| C | Sinai, 11th century |
| D, Z, Z2, AA, R, R2, X | the Oslo St Nicholas (16th century): whole, close, his hand raised; with his life's scenes floating behind (R, X) |
| E, Q | Sanok, from Owczary (15th century) |
| F, O | Kholmogorets (1685) |
| G, S | Zaraysk (1513) |
| H, U | he stops the executioner's sword (16th century), with the reference's flash as a soft swell of light |
| I, L | he saves the ship in the storm (16th century) |
| M, N, P | Kholmogorets: the ship brought to Myra, the sail, the dark water |
| Y | Christ gives him the Gospel (the Oslo icon) |
| AB | the Sinai face again: "it's not who I am"; this is who he is |
| AC | St Nicholas, and behind him, out of focus, Santa; the black boxes close over it |
| END | the Oslo St Nicholas on black, coming closer; "Troparion: thou didst by humility acquire greatness, and by poverty, riches." |

## The words

- The intro's caption is the reference's own, stage by stage and frame by frame (25 stages, a smear for a frame as a word lands), with "Santa" for "Robin". Its hyphens are the reference's; there is no em dash.
- The end subtitle is a phrase of the troparion of St Nicholas, verbatim: "thou didst by humility acquire greatness, and by poverty, riches." (The Divine Liturgy of St John Chrysostom, Greek and English, London 1914, pp. 124 to 125, the Dismissal Hymn for December 6; the app's own text, `data/saints/nicholas-the-wonderworker/stories-and-prayers.json`). It is labelled "Troparion:" where the reference names its speaker.
- The sound is the reference's own, whole: it says "Robin". The caption says "Santa", as he asked.

## Rules checked

No rays (the flash of light and the glows are soft pools); no sparkle (snow and dust are round); no stripe down an edge; no parchment (the grounds are dark and cool, Santa's paper is gone); no em dash; nothing from the heritage list (Greece, Italy): the pictures are held in Egypt, Norway, Poland, Russia and the United States. No gold is added; the halos' and grounds' gold is tempered in the grade. Every word holds 4.5 to 1 (`RECORD.md`): the caption box is darker than the reference's and the red "I" lighter, and the end subtitle has a soft dark backing.

## Posting

The sound is the reference's (a borrowed TikTok sound): TikTok only, never promoted, never posted beyond TikTok (the board's Guardrail 2). Best posted without its sound in the file, with the reference's sound added in TikTok by "Use this sound". The caption carries the credits, the Oslo photograph's licence among them ("Photo: Frode Larsen / Nasjonalmuseet, CC BY 4.0").

## Open

- Several of the pictures are held in Russia (the Tretyakov's Novgorod icon, the Russian Museum's, Zaraysk, the Yaroslavl Art Museum's Kholmogorets, the executioner scene). Russia's museum law (54-FZ, article 36) is not assessed by a lawyer, as for the meek edit.
- The Oslo photograph is CC BY 4.0: its credit must be in the caption wherever the film is posted.

## Version 1 (in the Vault)

The first version (commit `c296f60a`) followed the reference one to one: its game camera measured frame by frame, its dark grade held to the reference's tone shot by shot, the icons flat under it, a hard cut from Santa (on a dark ground) to St Nicholas. Its record is that commit's `RECORD.md`. He rated it 5 out of 10 for the reasons above.
