# Promo edit 8, "Facing East": the record

Begun 2026-12-27 in the Posts section's chat for this one job (session_01VuYTwdj9cZW5SxevdV8Ubz), at the Overseer's word. **The film is made, and with him** since 14:55 UTC that day, with the original audio in it. The first file he was sent, at 13:07, had the music alone and stood a twentieth of a second early: it is not the one to post. Nothing is posted: he posts himself. What stands before he does: "What a priest reads", below.

## His words

Typed in the Overseer's chat, and passed on from there:

- 2026-12-27, 00:41 UTC: "make a purify Eastern Orthodox edit with this style and audio", with a link to the reference.
- About 00:55 UTC, asked whether it should open on how an Orthodox Christian is laid to rest, with the Resurrection as the drop: "yes to both and keep going For the edit, just keep it like very similar style. Call of Duty Ghost inspiration on the style. That dark with nice clean transitions. Similar to that." ("Both" is that opening and a question of the shop's.)
- About 01:15 UTC: "send me the edit stills when they're ready".

Typed in this chat, on the first board of stills:

- About 02:20 UTC, and again word for word at 04:28: "yes the script is good but the design must be 1:1 but orthodox".
- About 12:37 UTC, asked "May I make the film from these stills, 28.65 seconds, square, with the music and no voice?": "yes make the film".
- 13:16 UTC, once he had that film: "use the original audio".
- 14:51 UTC, asked whether to send the new one in the chat: "or send a GitHub link or something". It went both ways.

So the four lines stand. The design is the reference's own, one to one: the same shots at the same seconds, as near, as dark and as cold, with the same breaks and the same lettering, and Orthodox pictures in the place of theirs. He said nothing against the youth in the fire at 24.90 s, so that is the picture there.

## The reference, measured

An edit of a war game, by another maker: 28.65 s, 1080 by 1080, 20 frames a second, 573 frames. Its sound is the maker's own upload. The repository is public, so the maker's name and the link are kept in this job's chat and written in no file here. Every frame was looked at, on sheets and at full size where it mattered. The times of the shots and the hits of the sound are in `reference.json`. The film and its frames stay out of git: the sheets that show theirs beside ours went to his chat alone.

`analyze.py` counts 16 cuts. **Read by eye there are about 45 shots after the drop**, and two seconds in which every single frame is treated another way.

### 0 to 8.15 s: one picture, and the words (frames 0 to 162)

- One picture for the whole of it: a white mask like a skull on black. It comes out of the dark in grains and flakes and fills in slowly, the right side last. It draws back about 0.115% a frame and turns about one degree in all.
- The words arrive one at a time, very small and white, wide apart across the middle, and the line is centred again each time a word joins it: 36 px letters, about 160 px from word to word, a second line 35 px under the first.
- Two words are large and heavy, GHOST (0.60 s) and HOME (6.60 s): one frame with the letters closed up, then open, then spreading. They change between solid and a thin outline every three frames, then the letters tumble and are gone. The small words break into thin curved pieces.

| Second | What arrives |
|---|---|
| 0.05, 0.20 | in, the |
| 0.40, 0.50 | event, a |
| 0.60 | **GHOST** |
| 1.05, 1.20 | is, killed (second line) |
| 2.35 to 3.90 | his, remains, are, placed, faced, down |
| 4.85 to 5.45 | with, his, head, pointed |
| 5.80 to 6.40 | in, the, direction, of, his (second line) |
| 6.60 | **HOME** |
| 7.60 to 8.45 | his, weapon, next, to, him. This line stays over the pictures until about 10.3 s |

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

**It is measured, and read by speech models on this machine. He has heard it; no chat can.**

- **The beat:** 121.8 a minute, a bar of 1.97 s. The drop is at 8.458 s, and the bars after it begin at 10.43, 12.39, 14.36, 16.33, 18.30, 20.27, 22.24, 24.22 and 26.18 s. Nearly every shot read by eye begins on a hit or one frame before it. Sixteenths run through the first bar after the drop and through the last. The music stops at about 26.1 s and only a tail is left.
- **The voice in the opening says what is written on the screen.** Two speech models that have nothing in common agree on it (faster-whisper small.en, and a letter-by-letter model, wav2vec2): "In the event a ghost is killed, his remains are placed face down, with his head pointed in the direction of his home, his weapon next to him." Each word is on the screen within about a tenth of a second of being said.
- **It goes on after the drop, and none of that is on the screen:** "We do it this way, so that when our fallen are taken to the other side, they can watch over us and keep an eye on our enemy." (10.5 to 17.3 s); "Dad was gone, nothing could change that." (19.0 to 21.4 s); "But Logan and I, we were still here." (22.8 to 25.2 s). It is the game's own story, and it fills about 16 of the 28.6 seconds.
- **The voice comes off the music, cleanly, on this machine**, with free tools (Demucs, and BS-Roformer as a second and unlike it). In the music either one leaves, the speech model hears no word at all, and in the voice it takes away the same model hears every one. The music is no louder where he speaks than between his words. Judged by measurement and by a model, not by ear.
- **What that leaves:** without the voice the first eight seconds are very quiet (the bed lies at about -25 dB, the voice at about -16). From the drop on nothing is missing.
- The file's three sound tracks are one and the same, but the second and third begin a fiftieth of a second later, so the first is used. It is loud: -8.5 LUFS, with peaks 4 dB over full scale, which a player clips for an instant, in theirs and in ours.

**He chose the original audio, voice and all** (13:16 UTC). It lies under our film as it is: copied, not coded again, every sample the same.

**What the voice says over which picture,** for him and for the priest:

| Second | The voice | Our picture |
|---|---|---|
| 0.0 to 8.6 | how a ghost is laid: face down, his head toward his home, his weapon next to him | Adam's skull, and our four lines: how an Orthodox Christian is laid |
| 10.6 to 14.3 | "We do it this way, so that when our fallen are taken to the other side" | the Great Schema, the wayside Cross, the church ("fallen"), the boat ("taken"), the man in his coffin ("the other side") |
| 14.5 to 17.3 | "they can watch over us and keep an eye on our enemy" | the Gospel and the angel ("watch"), the host of Alexander Nevsky, the man before Christ's icon ("an eye"), his bowed head ("enemy") |
| 19.0 to 21.4 | "Dad was gone, nothing could change that" | **"Dad" falls on the face of Christ**, "was" on the helm, "gone" on the gate; then the bell and the men on the shore |
| 22.8 to 25.2 | "But Logan and I, we were still here" | the last run of shots, and "here" on the youth in the fire |

**The music alone** stays the other way: `sound.py` makes it, and `edit.py sound <file>` lays it in. Coded again, a sound keeps the coder's own noise off, or two of the hits come out with a click.

**His own voice** reading our four lines can still go over the same picture, if he ever wants it. `first/board/voice.jpg` is the card he reads from. The reference's voice speaks from 0.1 to 1.6, 2.4 to 4.3, 4.9 to 6.9 and 7.5 to 8.7 s, by its loudness. Ours has a little more room, because each line may last as long as its words stand on the screen. His recording is cut line by line and set on those times. The third line is the quickest: ten words in 2.4 s. If he reads it slower, the words of the opening are moved to his voice (`LINES` and `HEAVIES` in `words.py`), and only the first ten seconds are drawn again.

A machine's voice is not offered.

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

## The stills, one to one

`board/1.jpg` to `6.jpg` are our 63 cuts, in order. `python3 -I board.py pairs <folder>` lays each beside the reference's frame at the same second, four to a sheet, for his chat alone. Which picture stands where, and why, is in `board.py` (`PARTS`); where each comes from, with its second, is in `art.json`. `edit.py` puts the film together and says which file holds what.

**The way it was made**

- **From films, not paintings.** The reference is cut from moving, photographed scenes. Our first board was cut from icons and paintings, and that alone kept it from being one to one. So nearly every shot now comes from four films of the Orthodox world: *The Island* (Lungin, 2006), *Andrei Rublev* (Tarkovsky, 1966), *Alexander Nevsky* and *Ivan the Terrible* (Eisenstein, 1938 and 1944). They move, and their depth is real.
- **Each shot has its own counterpart**, chosen by what theirs shows: how near, from where, where the figure stands, where the dark is. A man behind a door for a man behind a door, a bell where the helicopter hangs, the Cross on a monk's hood where they wear a patch.
- **The light is measured.** `grades.json` holds 25 steps of the light and 11 of the colour of every reference frame, and ours is laid on them. Measured at seven levels in each part of the film, from the darkest to the lightest, the two differ by 10 steps of 255 at most, and in the drop by 2.
- **The words are theirs in place, size and motion**, in DM Sans: small ones far apart on one line, one heavy word that goes from solid to outline and back, then all of it flung to pieces.

**Our words, at the frames where the reference's arrive.** Five small ones (body, is, laid, so, raised) come one frame, a twentieth of a second, after theirs. It cannot be seen. If the film is ever drawn again, they go back by that frame (`LINES` in `words.py`).

| Second | On the screen |
|---|---|
| 0.05 to 2.35 | when an / **ORTHODOX** / Christian dies |
| 2.35 to 4.40 | his body is laid facing east |
| 4.90 to 7.50 | so when the dead are raised / he rises facing / **CHRIST** |
| 7.60 to 10.35 | the cross in his hands (over the drop, as theirs is) |

**What carries the meaning**

- **The skull is Adam's**, a photograph of a real one in white paint, with the Cross on its brow. The Cross there is our own thought: it says under whose sign he waits. On Mount Athos the name and the year are written on a monk's skull (orthochristian.com/104973.html), but no source was found for a cross painted beside them, so nobody should say so. The reference opens and ends on a mask like a skull. In our icons the skull under the Cross is Adam's. St. John Chrysostom, *On John*, homily 85, in the app: "Some say that Adam died there, and there lieth; and that Jesus in this place where death had reigned, there also set up the trophy." St. Jerome doubts it (on Matthew 27:33, in the app), so nothing in the film says it: it is told to Edgar and to the priest. The verse that holds the whole film: "For as in Adam all die, even so in Christ shall all be made alive" (1 Corinthians 15:22).
- **8.40 s, the number on the film's leader:** 01 15 52, "the trumpet shall sound, and the dead shall be raised" (1 Corinthians 15:52). **9.05 s:** the angel with the trumpet, Dečani.
- **11.60 s, two falling stars:** "the stars shall fall from heaven" (Matthew 24:29). **15.80 s, lightning in the east:** "For as the lightning cometh out of the east" (Matthew 24:27).
- **13.50 s:** PRAY where their tape says PLAY. **13.65 s:** the body laid in its coffin.
- **18.25 s, the figures 05 02 20 27:** Pascha, May 2, 2027.
- **18.55 s:** the face held in the dark is Christ of Sinai, where theirs is their masked man.
- **24.90 s:** the youth in the fire (Daniel 3), Dečani. The canon of Pascha ties him to this film's subject: "He who saved the three children in the furnace becomes man and suffers as a mortal, that through suffering He may clothe mortality with incorruption." **25.05 s, the door breaks:** "For he hath broken the gates of brass" (Psalm 107:16).
- **The end:** PURIFY where their name stands, a prayer rope for their chain, one white breath, the skull as smoke, and the red that takes it from the right. Ours is the Blood that falls on Adam's skull in the icons of the Crucifixion.

**Where ours is not theirs, because a rule of his stands over it**

| Second | Theirs | Ours |
|---|---|---|
| 20.20 and 22.15 to 22.20 | the picture smears sideways, three frames in all | it burns through smoke |
| 8.20, 8.50, 9.15, 9.90, 18.20 | bursts outward from the centre | the same bursts, held short, so that they are never beams of light |

Everything else is theirs, shot for shot. What breaks a picture up falls on bone, print, smoke and dark figures: the angel, Christ and the youth are only lit, toned and softened, since nothing in an icon is redrawn.

**Faces.** No living person's face is to be seen. In *The Island* only Pyotr Mamonov (Father Anatoly, died 2021) is shown clearly. The monk who carries the Cross is one flat dark tone, and every other figure of that film is from behind, far off or black. In *Rublev* the boy who casts the bell, whose actor lives, is nowhere to be seen: the last pictures of the fire hold a little of his hair, and only the fire's own light is taken from them. At 25.50 s a child stands by the fallen in *Alexander Nevsky*, a film of 1938. Who it was is not known here.

**CHRIST across the skull** (6.6 s) stays, but it never travels alone: no cover, no first frame and no single still may show it. The film's own first frame is the dark, before any word. For the cover, advised: 19.00 s, His face in the dark, which has no word on it.

## What it rests on, and the risk

The films belong to their makers (Mosfilm; *The Island* to its own studio), two photographs are all rights reserved, and the sound, music and voice, is the reference's. An edit is an unpaid post, so his rule allows all of it, and the price is that the post can be muted or taken down. **It must never be a paid advert as it stands.** Two pictures are the BLAGO Fund's, CC BY 4.0. **Advised:** "Frescoes: BLAGO Fund" as the first comment under the post, which is all that licence asks.

## What a priest reads before he posts

1. The four lines, with the table of their sources and the note on the cross in a layman's hands.
2. The name CHRIST standing across the skull at 6.6 s.
3. **The last picture:** Adam's skull in red, with the Cross and the small name PURIFY. The red is the Blood on Adam's skull. Its witness, looked at: the Crucifixion in mosaic at Hosios Loukas, eleventh century, where two streams run from His feet onto the skull (wikiart.org/en/byzantine-mosaics/crucifixion-1025). That mosaic is held in Greece, so it was looked at for this alone and is not in the edit. The great Crucifixion at Dečani does not show it. **The risk:** whoever does not know the icon sees only a red skull, and on Mount Athos a dark skull is held a bad sign (the same page as above). Ours is white until the red takes it. The other ending is ready: Christ risen, from Dečani, in `first/edit.py`.
4. **What the voice says**, and where: the table under "The sound". It speaks of a ghost, a weapon and an enemy, and one of its words falls on the face of Christ. So he sees the film with its sound, not only the lines.

## The first design, kept

`first/` holds the first board whole, of December 27, 2026: 72 stills cut from icons, frescoes and paintings, in the reference's spirit only. **Why it was left:** he asked for one to one. **Why it is kept:** its pictures of the third day, from the martyr's cross to the raising of Adam, are an edit of their own, for Pascha. `fetch.py first` brings its pictures back. Its Vault card is written (purify-ads, branch `keep/vault-2-1-cards`) and goes up with the board's next publish.

## The film

Both files stay out of this repository, which is public: the scenes and the sound are other people's. `edit.py film` makes the two from the same frames.

| | Size | Coded | sha256 |
|---|---|---|---|
| **The one he posts**, `purify-facing-east.mp4` | 59.6 MB | 16.4 Mbit/s | `2dc189a72dd94c2a` |
| The master, `edit-8-facing-east.mp4` | 110.9 MB | 30.8 Mbit/s | `d2323410e800388b` |

28.65 s, 1080 by 1080, 60 frames a second, 1,719 frames, H.264 High 4.2, and the reference's own AAC. **Kept in the private repository**, purify-ads, on `keep/edit-8-facing-east`, read back and the same to the byte. The master is only on this chat's machine, and can be made again with the reference's file, whose link is in this job's chat: `fetch.py`, `edit.py draw`, `edit.py film`.

**The posts board's Editor still holds the first file** (`edit-8-facing-east`), marked there as replaced. The board's small disk keeps a replaced film for 14 days, so the new one goes in once he says that the first may be deleted for good.

**The picture.** Every cut, flash, torn frame and word stands on one of the reference's twenty a second, held for three of ours. What moves runs at sixty: the slow moves, the dissolves, the smoke and the red at the end. The films' own pictures run on at their own pace.

**On the reference's own time.** Frame n stands from n / 20 of a second on, in theirs and in ours. In the first file every frame stood one place early: the fault was in how the frames were numbered when they were put together, not in the stills. Measured against the reference's file as it is stored, the light now changes with theirs, frame for frame, in each of the film's four parts (0.98 alike, and best with no shift at all). The first file was best when it was moved a frame later.

**Mended while its frames were looked at:**

- **11.75 s, the light on the sea** narrowed to nothing and widened again, like a bounce. It lies as a band now, and fades.
- **19.60 and 21.50 s, the two dissolves** went in steps of a twentieth, and the light jumped where each one ended. They flow now.

**Checked:** each of the 1,719 frames by eye, on sheets, and again wherever one was mended; the movement between them, by measure, for jumps off the beat; all 572 stills he said yes to against the film at the same second (468 are the same picture, the others are moving scenes, and the eleven that differ most were looked at: the same scene, a film picture apart); every frame of the file he has against the drawn one (none dropped, doubled or moved); the sound in the file, the same as the reference's to the sample; that no name or link of the maker's is in the file; the tests on bounce, on the heritage pictures and on the promo looks.

**Not checked:** it was not seen on a phone. What TikTok makes of it when it codes it again is not known.

## What is left, and whose

1. **His priest**, before he posts: the film with its sound, the four lines, and the last picture.
2. **He posts it.** Cover: 19.00 s. First comment: "Frescoes: BLAGO Fund".
3. **The first file on the posts board:** deleted for good at his word alone, and the new one put in its place.
4. If he would rather end on Christ risen than on the red skull, the last 2.5 seconds are drawn again from `first/edit.py`, at his word.
