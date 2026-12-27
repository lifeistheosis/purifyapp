# Promo edit 8, "Facing East": the record

Begun 2026-12-27 in the Posts section's chat for this one job (session_01VuYTwdj9cZW5SxevdV8Ubz), at the Overseer's word. **Nothing is rendered.** The study and the board of stills are done, and the board is with him (the Overseer put it there by 02:06 UTC). It waits for his answer.

## His words

Typed in the Overseer's chat, and passed on from there. None was typed in this chat.

- 2026-12-27, 00:41 UTC: "make a purify Eastern Orthodox edit with this style and audio", with a link to the reference.
- About 00:55 UTC, asked whether it should open on how an Orthodox Christian is laid to rest, with the Resurrection as the drop: "yes to both and keep going For the edit, just keep it like very similar style. Call of Duty Ghost inspiration on the style. That dark with nice clean transitions. Similar to that." ("Both" is that opening and a question of the shop's.)

- About 01:15 UTC: "send me the edit stills when they're ready".

So the opening is settled, the look is the reference's (dark, cold, near black and white), and the joins are clean.

## The reference, measured

An edit of a war game, by another maker: 28.65 s, 1080 by 1080, 20 frames a second, 573 frames. Its sound is the maker's own upload. The repository is public, so the maker's name and the link are kept in this job's chat and written in no file here. Every frame was looked at, on sheets and at full size where it mattered. The times of the shots and the hits of the sound are in `reference.json`. The film and its frames stay out of git, but for the small ones that stand beside ours on the board, as the Overseer asked.

`analyze.py` counts 16 cuts. **Read by eye there are about 45 shots after the drop**, and two seconds in which every single frame is treated another way.

### 0 to 8.15 s: one picture, and the words (frames 0 to 162)

- One picture for the whole of it: a white mask like a skull on black. It comes out of the dark in grains and flakes and fills in slowly, the right side last. It draws back about 0.115% a frame and turns about one degree in all.
- The words arrive one at a time, very small and white, wide apart across the middle, and the line is centred again each time a word joins it: 36 px letters, about 160 px from word to word, a second line 35 px under the first.
- Two words are large and heavy, GHOST (0.60 s) and HOME (6.60 s): one frame with the letters closed up, then open, then spreading. They change between solid and a thin outline every three frames, then the letters tumble and are gone. The small words break into thin curved pieces.

| Second | What arrives |
|---|---|
| 0.20 | in the |
| 0.40, 0.50 | event, a |
| 0.60 | **GHOST** |
| 1.05, 1.20 | is, killed (second line) |
| 2.55 to 3.90 | his remains, are, placed, faced, down |
| 5.00 to 5.45 | with his, head, pointed |
| 5.80 to 6.40 | in the, direction, of, his (second line) |
| 6.60 | **HOME** |
| 7.65 to 8.45 | his, weapon, next, to, him. This line stays over the pictures until about 10.3 s |

### 8.15 to 10.6 s: the drop (frames 163 to 211)

One treatment to each frame, on seven short shots of soldiers: the words cut in thin slices, a burst from the centre with the colours parting, bands torn sideways, a pale negative on a scratched plate, a film's leader with turned digits, noise from a tape, a hard black and white, dots, a light leak, a liquid, pixels sorted down to white, a white card with black marks, thin etched lines on black, white engraved waves, a blue print in a film's frame, a radial blur, rows of dots, scan lines, a shipping label.

### 10.6 to 26.15 s: the shots (frames 212 to 522)

Shots of a quarter of a second to two seconds. What makes the look, again and again:

- a focus that comes in on one detail and holds (a patch on a sleeve, 10.90 to 11.30);
- one bright frame inside or at the head of a shot (11.50, 12.25, 14.20, 15.75, 16.30, 17.55, 23.70);
- a silhouette coming out of light (11.85), and a dissolve from one picture to the next (19.65, 21.55);
- one frame in hard black and white, in dots, as a negative or in lines, inside a clean shot;
- panels: two pictures sliding in, tilted (14.10), then two stacked and held for a second (14.35), pushed out by the next (15.30);
- black, then one face held in the dark with only its eyes lit (18.45 to 19.20);
- four short warm shots in a cold film (24.15, 24.40, 24.90 s and a light on the horizon at 11.60);
- a sideways or slanted smear twice (20.20, 22.15). **Ours has neither.**

Held shots move at one steady speed, most between 0.1% smaller and 2.3% larger a frame. Blacks are lifted to about RGB 13, 14, 17, middle greys lean blue (82, 98, 108), and whites stop at about 229, 244, 246.

### 26.15 to 28.65 s: the end (frames 523 to 572)

The maker's name, small, at the centre, blown apart by white lines and smoke; one white frame with the name in black; then the mask again as smoke, white and blue, thinning while a deep red flows in from the right.

## The sound

**Nobody has heard it: it is measured, and read by speech models on this machine.**

- **The beat:** 121.8 a minute, a bar of 1.97 s. The drop is at 8.458 s, and the bars after it begin at 10.43, 12.39, 14.36, 16.33, 18.30, 20.27, 22.24, 24.22 and 26.18 s. Nearly every shot read by eye begins on a hit or one frame before it. Sixteenths run through the first bar after the drop and through the last. The music stops at about 26.1 s and only a tail is left.
- **The voice in the opening says what is written on the screen.** Two speech models that have nothing in common agree on it (faster-whisper small.en, and a letter-by-letter model, wav2vec2): "In the event a ghost is killed, his remains are placed face down, with his head pointed in the direction of his home, his weapon next to him." Each word is on the screen within about a tenth of a second of being said.
- **It goes on after the drop, and none of that is on the screen:** "We do it this way, so that when our fallen are taken to the other side, they can watch over us and keep an eye on our enemy." (10.5 to 17.3 s); "Dad was gone, nothing could change that." (19.0 to 21.4 s); "But Logan and I, we were still here." (22.8 to 25.2 s). It is the game's own story, and it fills about 16 of the 28.6 seconds. **So the sound cannot be used whole under ours.**
- **The voice comes off the music, cleanly, on this machine**, with free tools (Demucs, and BS-Roformer as a second and unlike it). In the music either one leaves, the speech model hears no word at all, and in the voice it takes away the same model hears every one. The music is no louder where he speaks than between his words. Judged by measurement and by a model, not by ear.
- **What that leaves:** without the voice the first eight seconds are very quiet (the bed lies at about -25 dB, the voice at about -16). From the drop on nothing is missing.
- The file's three sound tracks are one and the same. Its peaks stand above full scale, so ours is held under it.

**Two ways, and one render serves both**, so he can choose after he has seen it. One film is made, and its picture is joined to each sound:

- **His own voice** reading our four lines, recorded on his phone. The Overseer offers him this first: the first eight seconds are very quiet without a voice, and the reference lives by its own. `board/voice.jpg` is the card he reads from. The reference's voice speaks from 0.1 to 1.6, 2.4 to 4.3, 4.9 to 6.9 and 7.5 to 8.7 s, by its loudness. Ours has a little more room, because each line may last as long as its words stand on the screen. His recording is cut line by line and set on those times. The third line is the quickest: ten words in 2.4 s. If he reads it slower, the words of the opening are moved to his voice (`LINES` and `HEAVIES` in `edit.py`), and only the first ten seconds are drawn again.
- **The music alone**, with our words on the screen.

Not advised: the sound as it is. A machine's voice is not offered.

## The opening, and where each line stands

Our own words, in the reference's rhythm. **A priest reads them before he posts.**

| We say | Where it stands |
|---|---|
| that he is laid facing the east | Archpriest D. Sokolof, *A Manual of the Orthodox Church's Divine Services* (New York and Albany, 1899): "the coffin is lowered into the grave, facing the East, to signify that the deceased is going towards the Orient of life everlasting, to await the second coming of Christ, the Sun of Truth." |
| that he rises facing Christ | *The A to Z of the Orthodox Church* (Prokurat, Golitzin, Peterson), "Burial Practices": the deceased was, and still is, "buried facing the east so that he may arise facing Christ on the day of the general resurrection". The Overseer's find, read here too: azbyka.ru/otechnik/world/the-a-to-z-of-the-orthodox-church/97 |
| why Christ comes from the east | Matthew 24:27, and St. John of Damascus on it, *Exact Exposition* IV.12, in the app: "As the lightning cometh out of the East and shineth even unto the West, so also shall the coming of the Son of Man be. So, then, in expectation of His coming we worship towards the East." |
| that the Cross is in his hands | Archpriest Seraphim Slobodskoy, *The Law of God* (Jordanville), "On the burial of the departed": "На руки его полагается крест или какая-либо икона, в знак веры умершего во Христа" (on his hands is laid a cross or some icon, as a sign of the faith of the departed in Christ). The same page has him lowered into the grave "лицом к востоку" (facing the east). azbyka.ru/otechnik/Serafim_Slobodskoj/zakon-bozhij/275 |

**What the priest should know of that last line:** the two older manuals name an icon for a layman, and a cross for a bishop or a priest: "In the hands is placed an ikon of the Savior or of some Saint" (Sokolof); "a cross is generally placed in the hands of a dead Bishop or Priest" (Hapgood, *Service Book*, 1922, Appendix B). *The Law of God* names either, for any Christian.

Also found, and kept for the edit: the dead man's band on his brow, "as a warrior of Christ" (Sokolof), "like a warrior who has won a victory" (Hapgood); St. Basil, *On the Holy Spirit* 27.66, in the app, that in facing east "we are seeking our own old country, Paradise"; St. Gregory the Theologian, *Second Oration on Easter*, in the app: "The gates of hell are opened, and death is destroyed".

## The board

`board/0.jpg` is the whole edit in one look, 72 stills. `board/1.jpg` to `8.jpg` show 67 stills large, in order, each with its second, what it is, and the reference's frame at the same moment. They are drawn by `edit.py` itself, so what he sees is the real look, and laid out by `board.py`.

**Our words, each at the frame where the reference's word arrives:**

| Second | On the screen |
|---|---|
| 0.20 to 2.10 | when an / **ORTHODOX** / Christian dies |
| 2.55 to 4.85 | his body is laid facing east |
| 5.00 to 7.40 | so when the dead are raised / he rises facing / **CHRIST** |
| 7.65 to 10.30 | the cross in his hands (over the drop, as theirs is) |

**Still 54, two ways** (`board/54.jpg`, 24.90 to 25.05 s). The Overseer asked for another warm picture there, from our own tradition: the Grünewald is a Western Resurrection, its face is pale and its colour loud. The second one is a youth in the furnace, Dečani, in gold and embers. The reference has a fireball at that moment. "The fire touched them not at all" (Daniel 3:50, in the app), and the canon of Pascha, in the app too, ties them to this film's own subject: "He who saved the three children in the furnace becomes man and suffers as a mortal, that through suffering He may clothe mortality with incorruption." **Advised: the youth.** `edit.choose(edit.FURNACE)` puts him in. The one he does not take goes to the Vault. Elijah in the chariot of fire was looked for too: the one found is small and pale, and by its file's name it belongs to the Intesa collection in Vicenza, Italy, so the heritage rule leaves it out.

**CHRIST across the skull** (6.6 s) stays, but it never travels alone: no cover, no first frame and no single still may show it. The film's own first frame is the dark, before any word. For the cover, advised: 19.00 s, His face in the dark, which has no word on it.

**How it is built, and why**

- **The skull is Adam's.** The reference opens and ends on a mask like a skull. In our icons the skull under the Cross is Adam's. St. John Chrysostom, *On John*, homily 85, in the app: "Some say that Adam died there, and there lieth; and that Jesus in this place where death had reigned, there also set up the trophy." St. Jerome doubts it (on Matthew 27:33, in the app), so nothing in the film says it: it is told to Edgar and to the priest. The verse that holds the whole film: "For as in Adam all die, even so in Christ shall all be made alive" (1 Corinthians 15:22).
- **The drop** (8.15 to 10.35 s) is the guards at the tomb, treated frame by frame as theirs is: asleep, fallen, blinded, the stone sealed. The word "cross" has its cross on the screen at 9.45 s.
- **The third day to the empty tomb** (10.4 to 18.4 s): the martyr's cross, the linen, the dry bones, the deep and its dead, the White Angel, the trumpet, the disciples running and believing.
- **The face held in the dark** (18.45 to 19.2 s) is Christ of Sinai, where theirs is their masked man.
- **Hell emptied, the graves, and the raising of Adam and Eve** (19.25 to 26.1 s).
- **The end** (26.15 to 28.65 s): the name in smoke, the skull as smoke, white and blue; the red, which is the Blood that falls on Adam's skull in the icons of the Crucifixion; then it burns through from His face, and the last picture is the Resurrection in its full colour, the name under it. The name never stands on the skull.
- **What breaks a picture up falls only on what belongs to death**: the skull, the guards, the stone, the deep. Christ, His Mother, the angels and the saints are only framed, lit and toned, and `edit.py` refuses anything else (`MUST_STAY_WHOLE`). An icon, a fresco or a mosaic is never given depth (`FLAT`); the paintings, sculptures and photographs are.
- **Joins:** clean cuts, white frames, three dissolves through light (11.75, 19.65, 21.55 s), one burn (27.6 s). No ghost of a frame, no sideways smear, nothing that lands and settles. The one burst at the drop is held to the bone, so that it is never beams of light.

**The pictures:** `art.json`, each with its page, its rights and its second. 27 of the 57 are frescoes from the BLAGO Fund's photographs, CC BY 4.0; the 57th is the youth, who waits for his choice. **Advised:** one short line as the first comment under the post, "Frescoes: BLAGO Fund", which is all that licence asks and costs the caption nothing. The eight not used are listed there too, for the Vault.

## What a priest reads before he posts

1. The four lines above, with the table of their sources and the note on the cross in a layman's hands.
2. The name CHRIST standing across the skull at 6.6 s, and His face coming through it at 27.6 s.
3. The red as the Blood on Adam's skull. Its witness, looked at: the Crucifixion in mosaic at Hosios Loukas, eleventh century, where two streams run from His feet onto the skull (wikiart.org/en/byzantine-mosaics/crucifixion-1025). That mosaic is held in Greece, so it was looked at for this alone and is not in the edit. The great Crucifixion at Dečani does not show it.

## Next, after his yes to the board

1. His answer on still 54. His recording, if he makes one: it is best had before the render, and can come after.
2. One render, with its sound, once with his voice and once without: 1080 square, 60 frames a second (`frame()` takes the reference's frame numbers, whole or in between, so its 20 a second becomes 60 by thirds), each treated frame held for three. The music is the reference's with the voice taken off (Demucs, its model `htdemucs_ft`: the sound, less the vocals it finds; held under full scale). If there is no voice, a real recording of a slow funeral toll may be tried under the opening, where the bed is very quiet.
3. Every frame looked at before he sees it.

**Not checked yet:** how any of it moves, and the sound. The stills are single frames.
