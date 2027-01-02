# The verse of the day, read alone (N50)

His words, December 29: "better daily verse reading system rather then playing a section in the full entire book it has its own dedicated sentence played out. and smooth".

**Built on January 2, 2027.** What he asked, what it looks like and why: the record, `README.md`, "N50". Here is how it works and how the next verses get their voice.

## What happens

1. **Each verse has a recording of its own,** 3 to 12 seconds, read by Heart, the voice of the Bible read aloud. Nothing is cut out of a chapter.
2. **The day carries its sound with it:** how long it is, when each word begins, and the shape of the voice (`data/today/verse-sound.json`, `lib/today/verseSound.ts`). So the card draws the shape and lights the words without asking for anything.
3. **The recording is asked for as the card comes into sight,** 20 to 50 KB. A tap is answered by the voice in about a seventh of a second. A phone told to save data asks at the tap.
4. **The app's one player plays it** (`lib/today/verseVoice.ts`), so the lock screen, the headphones and the sleep timer know it as they know everything else. What the player held before, a chant or a chapter, is given back where it was, playing if it was playing. With nothing before it, nothing stays behind.
5. **On another page it reads on** in the small player at the foot, and its bar goes when it ends. Paused and left, it is put away.

A day with no recording of its own is heard out of its chapter, as before (`lib/today/verseListen.ts`). Apps already in readers' hands do not know the new field and go on as they are.

## A new season's verses

`scripts/voices/verse_of_day.py --models <folder> --from <first new day> --hear`, after the days are chosen in `data/today/verse-picks.json`. It reads what has no file yet, one verse in five seconds on a plain machine, and writes the file, its words' times and its shape. Then:

- `--hear` lets a speech reader listen to each and name any word it did not find. **It does not find a word said wrongly.** Kokoro says some of the King James's words wrongly ("hast" as "haste", "liveth", "draweth"). The script prints the sounds of each verse: read them, and put a wrong one right in its table `SAID`.
- The name of a file holds a print of its words. A verse whose words change gets a new file, so no reader hears one thing and reads another.
- `lib/today/__tests__/verseSound.test.ts` fails for any chosen day from January 2, 2027 on that has no recording, or whose file is not as long as its row says.

## Where the files live

`public/audio/listen/verse/`, in the repository and on the website, as the Library's day by day sounds are. Thirty weigh 0.9 MB. They stream: a store build leaves them out, and a test build carries those the live website does not have yet. **They must be on the website before the store build that plays them,** and the release's own check refuses it otherwise (`scripts/store-ready.mjs`).

## The nine that began too soon

In the apps readers have now, a verse is played out of its chapter, and nine of the days began a word or two before what the card shows, since the voice made no pause there. Read alone they begin at their first word: three are still to come, January 2 (Matthew 3:2, without "And saying,"), January 8 (1 Peter 2:9, without "that") and January 21 (Luke 21:28, without "then"). The six before them have passed: Mark 9:12, Luke 8:50, Luke 9:48, Luke 10:20, Luke 14:13, Luke 17:21.

## What waits for somebody

- **An ear.** A machine has measured and read back every one of the thirty. Nobody has listened to them yet: he does, in the test build.
- **The verse in the reader's own Bible.** A reader in Russian, Greek, Serbian, Arabic, Spanish or Portuguese has a whole Bible in the app and still gets the day's verse in English. Every chosen verse stands in each of them under the same number, so nothing would be translated. A part of a long verse needs somebody who reads the language to choose it, and the voice stays English. Not asked for; his to want.

The trial of January 1, when all 113 verses to January 31 were cut from the chapters' recordings, is in git at `205dcae25`, and two of its sounds in `sound/`: every one could be cut in a silence, and nine could not begin where the card does. Read anew, they can.
