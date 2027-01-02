# Chants and the player

His notes N15 (Chants) and N49 (the player), built by Theology's chants chat from January 2, 2027, on the one design. **How each note stands, line by line, is at the end.**

| Part | State |
|---|---|
| **Chants as it opens** (N15) | On the branch since January 2 |
| The chant's own page, the full player, the small bar (N49) | Next |

![Android 123, and now: Dark, then Light](chants.webp)

## Chants: one chant to begin with, whole

His words: "redesign of the chants section. I don't like the pills and it doesn't look like a good first impression design".

| What | Why | What it does for the reader |
|---|---|---|
| **It opens on one chant: its icon, whole,** as wide as the page. Until now it was a small square cut from the icon | A first look needs one thing to look at. A square keeps a face and loses the icon | They stop, and look at King David |
| **Nothing is written on the icon and nothing lies on it.** The name, what it is and how long stand under it, on the page's own ground | He saw a name over a face, and a shadow over Play | The face is free, and the name is read in every look |
| **One Play.** "Words and history" was a second button: the name opens the page now | Two buttons of one size ask a question before a note is heard | One thing to do |
| **The first words stand under it, and light there as they are sung.** The reader has gone nowhere | The words that light are the best thing chants have here, and they were two taps deep | They hear it and follow it at once. The small bar has the rest |
| **The languages are one quiet button and a list,** each by its own name with its chants under it | A row of pills, the last one cut by the screen | Every language is seen whole, and what is sung in it |
| **Every other chant hangs under it, an icon each,** and each stands there once | There were rows that slid sideways, with one chant in three of them | The whole library in one move of the thumb |
| **In a feast's season its chant is the one at the top,** and says so | It did that already, on a small line | At Pascha the page opens on the Resurrection |
| Chants has the bar that Orthodox History has: the way back, search, and what this is | It had a bar of its own | One bar everywhere |

What went, and where it is: "Play all" (the library plays straight through by itself, in the same order as before), the headings of the rows, the line of introduction (it is in "What this is"), the pill for what is new (the word stands with the facts, and the fine edge round the icon stays).

**It moves as one piece.** The page comes in with its icon already there. A language chosen changes the page in place: what stays glides to its new place, the rest fades. Seen frame by frame on the app's own export.

## The icons

Six icons whole, four wide by five high, and a small copy of each for the wall: `public/audio/art/whole/` and `tile/`. Each is cut from a picture the app had already, but King David of Psalm 135, which is the same icon from a larger scan. Psalm 117 has its own icon now, so the two psalms no longer wear one face. Where each is from, and its rights: `docs/licensing/audio-provenance.md`, "The icons whole".

**What they weigh: 1.6 MB in the app.** A store build may be 85.0 MB packed. With these alone it would be about 85.5. They are for both notes, so the player adds none. Before the store build either the whole ones are streamed as covers are (1.0 MB less, the small copies standing in until they come), or something else gives the room. A test build is let through.

## How it is built

- `components/chants/ChantsHome.tsx`, `ChantIcon.tsx`, `ChantLanguages.tsx` and their stylesheet, `chants-home.css`. Which chant stands at the top: `lib/chants/select.ts`, as before. The order on the wall: `lib/chants/shelves.ts`.
- **The icon is as tall as the screen can give it**, and never more than itself: with its name, Play, the first words and the next heading, all of it stands over the tab bar. What a low screen takes is off its foot, never off the head.
- **The wall is two to a row,** one where the letters are too large for two, five on a tablet and a computer.
- A chant's index carries its first nine lines and no more, so the page is light; the rest comes with the timings as it plays.
- **The words as they are sung** (`components/player/sung-words.css`, everywhere they stand): what is being sung is the page's ink and the rest its quiet, never a share of opacity. The soft light is on the one word at hand. The square edges he saw came from a light round each word's own box.
- **New words:** `chantsNew.` in `en.json`, two of them. Admin's chat writes the other twenty languages.

## What was checked

On the app's own export (Android, test build), January 2, 2027:

- **By eye:** Dark, Light, True black, Roses and Christmas 2026, on his phone and on a tablet; 360 to 1032 wide; the phone on its side; Arabic; large letters. The moves frame by frame: in from Discover, and a language chosen.
- **The design's check** in all 22 looks, and once more at 390, 800 and 1032 wide with the pixels read: no fault. 550 words measured on their own ground, none under 4.5 to 1.
- **No word is cut** at 100, 160 and 200 percent letters, in English and Arabic.
- **The library walked with real touch:** one chant at the top, each of the others once, a language chosen and kept, the whole of it played straight through, the words lit here as the top chant sings, Bright Week opening on the Resurrection.
- **The words still follow the voice** on a chant's page in every look, with motion and without.
- **On an older phone** (six times slower, turn about with Android 123): there 554 ms after the tap, where it was 561. A scroll loses no frame.
- Types, lint and the whole unit suite pass. The website builds.

Not checked: a phone in the hand, and an iPhone.

## His notes, line by line

**N15, Chants**

| His line | |
|---|---|
| "I don't like the pills" | Done: none on the page |
| "it doesn't look like a good first impression design" | Done: one icon, whole, with its words |
| Noticed: the icon's shadow falls on Play | Done: no shadow, and Play stands beside the name |
| Noticed: the last language is cut off at the edge | Done: a list |
| The name lies over the face in the icon (`../system/left.md`) | Done on this page. The chant's own page comes with N49 |

**N49, the player**

| His line | |
|---|---|
| "what shows, how it shows it, the visual aspect" | Next |
| "faint square edges around the glow on 'English' and on the first lit word" | Done: see "The words as they are sung" |
| The little 15 in the two skip buttons (`../system/left.md`) | Next |
