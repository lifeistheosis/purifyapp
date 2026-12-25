# The Herald, from 2.1

Everything that tells a reader what is new in an update: the patch notes, the red outline, the red number, the bell.
The names are his (2026-12-24: the Herald system, the Herald outline, the Herald notifier).

## His word

2026-12-25: "I want you to revamp the patch notes, right, for every single update. Don't worry about previous updates.
We'll do that later. But I'm talking about for version 2.1, the update system on what it shows, how it shows it. I want
it to be more simplified, more clean. And then I want you to send me screenshots ... I want you to make it so that
whenever you view one of the highlighted red new items, it goes away forever until you see it again in the next update
in a different area. Because I noticed that it's more or less local. So whenever I switch to my PC or whenever I refresh
my PC, whenever I download the app again, it re-pops up with the new areas. I want it to be one time, one done."

Built on the branch for 2.1's website. **Waiting on his yes:** the look, and one new sentence of the privacy page (below).

The pictures: [the notes before and after](herald/before-after.webp), [the notes](herald/notes.webp), [the marks](herald/marks.webp), [one look, two devices](herald/one-time.webp).

## What was wrong

1. **Each device kept what was seen for itself.** Replayed on two devices with one account: all cleared on the first, and
   all of it back on the second. A reinstall is a new device.
2. **2.1 still outlined 2.0's things.** The list was kept by hand. None of 2.1's thirty saints had a mark.
3. **A list drawn was a list seen.** Opening Saints once cleared all thirty, for a reader who had looked at four; and a
   door kept its number until everything behind it had been opened, so Theology's 39 never seemed to go.
4. **2.1's note was a wall:** thirty-five sentences in a card that had to be opened, five and a half screens of a phone.
5. **The page could say "Purify 2.1 is here." over 2.0's note,** until the new one had been accepted in the admin.

## One time, one done

- **A thing is seen** when it has stood on the screen for half a second, or been opened. Its outline stays while that list
  is open, so the reader sees what came, and is gone the next time.
- **A number is seen** when the reader goes through its door. What they have not come to inside is still outlined.
- **Both go with the account,** so no other device shows them again: not a PC, not a refresh, not a reinstall. So does the
  bell's light for the version's notes, and its pop-up when a version has one. Two devices open at once: the one come
  back to hears what the other saw.
- **A signed-in device waits for the account's answer** before it shows any mark, so nothing seen flashes up again. With
  no signal, a device the account has never answered on shows none.
- **Signed out,** it is kept on the device: there is no account to keep it with.
- **The next update starts afresh,** with its own things.

Where: `lib/library/seenRecord.ts` (the record: three letters for each thing, one star once all are seen),
`newMarks.ts` (the device), `seenSync.ts` (the account). In the account's own record, `user_metadata.purify_seen`, as 2026
Christmas is kept: no change to the database, and every signed-in reader's, Plus or not.

**The privacy page says so,** in one new sentence that waits on his yes, in English and German: "Your account also
remembers which new things in an update you have already seen, so no other device shows them to you as new again. It keeps
only that: no time, and no device."

## The look, and why

**The patch notes** (`components/whats-new/ReleaseBoard.tsx`), for every update from now on:

- **The picture, the name, one line, the day.** What it is, at a glance. The paragraph under them went: it said what the
  rows say.
- **New: five rows, a name and one line each, and a tap opens the thing itself.** A reader wants to try it, not read of
  it. In the panels Settings and the bell already have, so it is one app. In all 21 languages, most of them in words the
  app already had.
- **In the library: each with its picture.** "Saints · 30 new" with four of their faces says more than eleven names did.
  Many are counted, few are named, and the number is counted from the files, so it is always true.
- **Better and Fixed: one short line each,** no bullets, nothing to unfold. Everything that is there is on the page.
- On a computer the four stand two by two.

**The outline** is one fine red line and the word New. Its red glow went: a line is enough, and the picture inside it is
the thing to look at. **The number** is as it was. The extra "30 new" lines on Reading, Chants and Theology went, since
the door and the outlines had said it. **The bell's card** is unchanged: it already carries the same picture and line.

Also outlined now, from the note's own rows: the prayer rope on Prayers, and Prayers and The calendar in Settings; and
Calendar and Find a parish have their number on Discover.

## Checked

- `lib/library/__tests__/seenSync.test.ts`: phone, PC, refresh, reinstall, both open, no signal, signed out, and what it
  costs (one question to the account an open while anything is left, none after).
- The same by hand on the local site with a stand-in account, watching for a flash: none.
- checkMock on all five palettes: the page at 360, 390, 412 and 1032, in Arabic and German, and each kind of mark.
- `lib/whatsNew/__tests__/noteForm.test.ts` holds the next note to the form.

## Left, and said

- **The apps in the stores** keep the old marks until 2.5: they cannot be changed from here. 2.5's marks start from what
  the account has already seen on the website.
- **The updates before 2.1** keep their old form ("We'll do that later").
- **A tour for 2.5** (note 35: five stops at most) is not part of this.
- Seen in passing, and older than this: a page open asks the account some forty times on a computer, one hook at a time.
  Worth joining into one before 2.5.
