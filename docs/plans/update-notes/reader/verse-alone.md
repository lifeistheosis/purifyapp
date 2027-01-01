# The verse of the day, read alone (N50)

His words, December 29: "better daily verse reading system rather then playing a section in the full entire book it has its own dedicated sentence played out. and smooth".

**It can be done for every daily verse we have, and nothing has to be recorded.** All 113 of them (October 11 to January 31) were cut from the chapters' recordings as a trial. Each begins and ends in silence.

**Hear two:** [Mark 11:22](sound/mark-11-22.mp3), the whole verse, the one in his picture. [1 Peter 2:9](sound/1-peter-2-9-part.mp3), a part of a long verse, January 8's.

## What a reader gets today

Play opens the whole chapter at that verse. The player says "Verse 9 of 25", stands at 1:14 with 2:01 left, offers to save the rest of the book (2.2 MB), and shows the verses after it. The sound stops at the verse's end, but everything around it says "you are in the middle of a chapter".

![Today: the card, and the player it opens](img/n50-as-it-is.jpg)

## How a verse is cut so that it begins and ends cleanly

1. **A whole verse (61 of the 113).** Between two verses the recordings are wholly silent for 0.4 seconds. The cut falls inside that silence.
2. **A part of a verse (52 of them).** The cut falls in the voice's own pause before the first word.
3. **Nine parts have no pause before them.** They begin a breath sooner, a word or two before what the card shows, because a cut inside a breath is heard as a click or half a word. In 1 Peter 2:9 the card says "ye should shew forth", and the voice says "that ye should shew forth".
4. **Then every piece is finished the same way:** 0.3 s of silence before it, so that earphones waking up eat no word, a soft start and end, and 0.45 s of silence after. Nothing is made louder or softer.

| The nine | What the voice says first |
|---|---|
| Matthew 3:2 | And saying, |
| Mark 9:12 | and how |
| Luke 8:50 | saying, |
| Luke 9:48 | for |
| Luke 10:20 | but rather |
| Luke 14:13 | But |
| Luke 17:21 | for, |
| Luke 21:28 | then |
| 1 Peter 2:9 | that |

**Recommended for these:** let the card show those words too, so that the eye and the ear agree. A chosen verse is his to approve, so this waits for his yes, and February's are chosen so that a voice can begin where they begin.

**Proved:** every first and last moment of all 113 was measured and lies in silence. A speech reader then listened to 50 of the parts and to 63 whole verses: no first or last word is lost. **Not proved:** my own ear has not heard them, since a machine has none. He, or anyone, should listen to ten.

## Where the pieces live

The app has no room for them, and the apps in readers' hands keep every file they stream today.

| Way | For | Against |
|---|---|---|
| **A small file for each daily verse, on our server (recommended)** | 45 KB each, where the chapter is 1 to 2 MB: it starts at once on a weak signal. Made by the same step that chooses the verse. Nothing that is streamed today moves | One file more for each day, 16 MB a year |
| The phone plays the chapter and hides the rest | No new files | The pauses above cannot be kept, the lock screen still shows the chapter's length, and a weak signal still waits for the chapter |
| Heart reads each verse anew, alone | The only way for a verse of the Old Testament, and the best sound for a part in mid-sentence | It needs the recorder, which waits for his storage keys (part 4) |

**Where exactly:** beside the chapters' recordings, `audio.purifyapp.net/verse/<book>/<chapter>-<verse>.mp3`, once the keys are in. Until then the website's own folder `public/audio/verse/`, which the app's build leaves out as it leaves out the other recordings. That is a website push, so it goes with a round and his yes.

**A day without its file** is heard as it is today. No reader ever finds a silent button.

## What the player shows

In words only: nothing is drawn before he has said yes to the design system.

- The evangelist's or the apostle's cover, and "Mark 11:22, Verse of the Day".
- The verse's words, alone, as large as they will go.
- Its own length: 0:04, not 2:34.
- Play, repeat, speed and ambience.
- One way on: "Read the chapter".
- **Gone for a verse:** "Verse 22 of 33", the mark that saves the whole book, the verses around it, previous and next, and the 15 second steps.

When it ends it stops, and the button on the card is a play button again. The lock screen and the small player say the same as the large one.

## The verse in the reader's own Bible

Found by the Admin chat, and it belongs here: a reader in Russian, Greek, Serbian, Arabic, Spanish or Portuguese has a whole Bible in the app, and still gets the verse of the day in English.

- **Nothing is translated.** All 113 verses stand in each of the six Bibles, under the same number. I matched every one by the maps the app already has. The same is true of the World English Bible.
- **A part needs a choice in each language.** The English card shows a part of 52 long verses. Until someone who reads the language has chosen a part, the card shows the whole verse: more of Scripture, never other words. The longest is 228 letters, in Arabic (Luke 13:34), where the longest in English is 155. That one needs a look on a small phone with large letters.
- **Its weight:** 12 to 24 KB a language for all 113, fetched only by a reader of that language, as the Turkish card does now.
- **The voice stays English** until a voice in that language exists. So the card offers Listen in English only where it also shows the English, or says so beside the button.
- **The Portuguese waits for its mend** (`bibles.md`): its text carries marks of a bad scan.

## How big, and in what order

| Step | How big | Needs |
|---|---|---|
| 1. The cutter in the step that makes each season's verses, and a test that no piece is cut inside a word | Small: `proof/cut-verse.mjs` is most of it | Nothing |
| 2. The card plays the piece as a track of its own | Small to middle: `lib/today/verseListen.ts`, and a new kind of track in the player | Step 1 |
| 3. The player's look for a verse | Middle: one drawing | His yes to the design system, then to the drawing |
| 4. The verse in the reader's own Bible | Small to middle | His yes, and a reader of each language for the parts |

**The risk:** small. The one thing that can go wrong for a reader is a day without a file, and then he hears what he hears now.

**The dates:** the chosen verses end on January 31. February's are chosen by January 31, and those to May 2 by February 14, each for his yes.
