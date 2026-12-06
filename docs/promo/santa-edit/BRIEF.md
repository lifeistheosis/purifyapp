# The Santa edit: "Stand down, Santa"

His word, 2026-12-06: "great! now start working on our next edit. reference is: https://www.tiktok.com/t/ZPNG4Dovr/ the intro will show Santa (western art) and then "stand down robin" the caption will say "stand down Santa" and then when he says "don't call me that" it's gonna show Saint Nicholas. I want the edit style to have a lot of cuts and quick paced zoom ins and transitions".

Made by `docs/promo/EDITING-STYLE.md`: the reference's cut, look, moves and sound; only the pictures and the words are ours. The reference is a 23.1 second TikTok edit (1080 square, 60 fps, 1387 frames): a game scene in which one figure tells another "Stand down, Robin!" and he answers "Don't call me that! It's not who I am!", then a montage of 33 shots on white flashes, negative frames, a black shape, a vertical smear and a closing of black boxes, ending on the figure on black with a subtitle. It is kept out of git.

## The idea

Santa is the name St Nicholas was given and is not. The voice tells Santa to stand down; on "don't" the picture cuts to St Nicholas, who answers that it is not who he is; then, on the drop, the montage shows who he is: bishop of Myra, his life as the icons tell it, and at the end the troparion's own words for him.

## The shots

Every cut is on the reference's frame (`motion_ref.json`, `shots`). Each picture stands where the reference's subject stands.

| Frames | The reference shows | Ours | Why |
|---|---|---|---|
| 0 to 199 | the two-shot, a turbulent push in; "stand down Robin" | Nast's *Merry Old Santa Claus* (1881) on a dark ground; "stand down Santa." | the Santa of western art, as asked; the reference's red helmet is his red suit |
| 200 to 434 | the same shot; "don't call me that it's not who I am." | St Nicholas, Sinai, 13th century, close | the cut falls on the frame the caption's "do-" appears |
| 435 to 480 | white flash, the drop; the helmet, close | the Oslo icon's face | his true face first |
| 481 to 507 | the chest, a whip in | Novgorod, about 1200: the omophorion's crosses, the blessing hand | the reference's chest emblem is his omophorion |
| 508 to 522 | the helmet glowing | Sinai, 11th century | an older face, for 11 frames |
| 523 to 553 | frontal, half length, after a flash | Oslo, half length: face, omophorion, Gospel | |
| 554 to 569 | walking toward the camera | Oslo, the whole figure | |
| 570 to 574 | a wide room | Kholmogorets 1685, standing in his arch | |
| 575 to 626 | a room, a figure in the foreground | Oslo: he fells the tree the pagans worshipped | |
| 627 to 678 | the leap and the muzzle flash; a black shape crosses | Oslo: he stops the executioner's sword; the flash is a soft swell of light | his best-known act of courage |
| 679 to 692 | a dark blur | Oslo: the drowning man | |
| 693 to 718 | a figure in a dark corridor | Oslo: at the door | |
| 719 to 822 | the arm and the weapon, close, rolling; three negative frames | the blessing hand and the Gospel (Novgorod, then Sinai) | his weapon is the blessing and the Gospel |
| 823 to 849 | a low sweep | Oslo: he stills the storm at sea | |
| 850 to 912 | the vehicle; a long push in; two negatives | Kholmogorets: the sail, then the ships and the city of Myra | |
| 913 to 936 | a figure in orange light; dark; three negatives | Kholmogorets: his face; dark water | |
| 937 to 958 | a figure, red light | Oslo: he comes to the emperor in a dream | |
| 959 to 1003 | a dark room with doors, then closer | Oslo: a healing | |
| 1004 to 1073 | a corridor, figures passing | Oslo: among the people; his relics carried | |
| 1074 to 1120 | the helmet's eyes, close, then wider | Novgorod: the face | |
| 1121 to 1146 | a corridor, smeared up and down | Oslo: he is made bishop | |
| 1147 to 1168 | the mentor's face | Oslo: Christ gives him the Gospel | in the icon Christ restores him to his office |
| 1169 to 1239 | the warm room, the figure raising his arm | Oslo: the whole figure, the hand raised in blessing | |
| 1240 to 1265 | the unmasked face | Sinai, 13th century, as at the start | "it's not who I am": this is who he is |
| 1266 to 1283 | the hero, and behind him the face that haunts him; black boxes close | St Nicholas, and behind him, out of focus, Santa | the name that haunts him, then the boxes close over it |
| 1284 to 1315 | the figure on black, coming closer in three jumps; a subtitle | the Oslo St Nicholas, cut from his gold, coming closer; "Troparion: thou didst by humility acquire greatness, and by poverty, riches." | the Church's own words for him, verbatim |
| 1311 to 1386 | white, then black | the same | |

## The words

- The intro's caption is the reference's own, stage by stage and frame by frame (25 stages, a smear for a frame as a word lands), with "Santa" for "Robin". Its hyphens are the reference's; there is no em dash.
- The end subtitle is a phrase of the troparion of St Nicholas, verbatim: "thou didst by humility acquire greatness, and by poverty, riches." (The Divine Liturgy of St John Chrysostom, Greek and English, London 1914, pp. 124 to 125, the Dismissal Hymn for December 6; the app's own text, `data/saints/nicholas-the-wonderworker/stories-and-prayers.json`). It is labelled "Troparion:" where the reference names its speaker, so no one takes it for his speech.
- The sound is the reference's own, whole: it says "Robin". The caption says "Santa", as he asked.

## What is the reference's, and where ours differs

The cut, the flashes, the negatives, the black shape, the boxes, the smear, the camera of every shot, the motion blur, the grade (tone and cast, shot by shot), the bloom, the type and its box, the end figure's size and place, the subtitle: all measured on the reference (`RECORD.md`).

Ours differs in five places, each for a rule:

1. **The red "I" is a brighter red, and the caption box is darker** (0.8 black against the reference's 0.7). The reference's dark red "I" measured 0.85 to 1 against the bright omophorion under it; the rule is 4.5 to 1.
2. **The end subtitle has a soft dark backing under its glow.** It crosses the figure's bright robe, where the reference's crosses black; without it, 2.4 to 1.
3. **Santa is cut from his paper.** Graded to the reference's dark, the paper turned into a mottled grey, too near the aged-paper look the house never uses. He stands on a dark ground with a soft light above, where the reference's lit wall is. Light is a soft pool, never rays.
4. **St Nicholas's cheeks keep only a muted rose.** Held at the reference's red, they read as blood on a saint's face.
5. **Four fast close-ups roll at most 8 degrees** (the tracker measured 15 to 28, and the frames do not line up when held still by it).

## Rules checked

No rays (the flash and Santa's light are soft pools); no sparkle; no stripe down an edge; no parchment (the icons' gold and the paper are graded to the reference's cold neutral); no em dash; nothing from the heritage list (Greece, Italy): the pictures are held in Egypt, Norway and Russia, and Santa's print is American. No gold is added; the icons' gold grounds become grey.

## Posting

The sound is the reference's (a borrowed TikTok sound): TikTok only, never promoted, never posted beyond TikTok (the board's Guardrail 2). Best posted without its sound in the file, with the reference's sound added in TikTok by "Use this sound". The caption carries the credits: the icons (Sinai, Novgorod, Oslo, Yaroslavl), Nast, the photograph's licence ("Photo: Frode Larsen / Nasjonalmuseet, CC BY 4.0") and the troparion's source.

## Open

- Three of the seven pictures are held in Russia (the Tretyakov's Novgorod icon; both Kholmogorets pictures, Yaroslavl Art Museum), in 9 of the 35 shots (B, F, K, M, N, O, P, V, W). Russia's museum law (54-FZ, article 36) is not assessed by a lawyer, as for the meek edit.
- The Oslo photograph is CC BY 4.0: its credit must be in the caption wherever the film is posted.
