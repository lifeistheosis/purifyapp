# The Chants library in shelves (2.1): drawn, for his yes

His word, 2026-12-12, on the player's plan (`docs/plans/v2.1/player-revamp/README.md`, point 4): "use your shelves
and yes play straight through". The shelves are the plan's: the Mother of God, the Psalms, Pascha, Lent and the
Judgement, and Prayer; and a shelf plays straight through, next going to the next chant on the shelf.

Nothing here is in the app. The code is held in `held.patch` beside this file until his yes.

## One change from the plan, and why

The plan had a shelf for each language too. A chant is sung in several, so a shelf for each would show the same
chant on one screen as many times: Psalm 135 five (the Psalms, and Arabic, English, Greek and Serbian), against his
rule of each thing once. So the languages are one choice over the whole library instead, a row of pills (All,
English, العربية, Ελληνικά, Српски, Français, the reader's own first), which is where his rule says a pill belongs:
a small choice that filters what is on the screen. With a language chosen, the shelves keep what is sung in it, the
chant at the top is one sung in it, and every Play plays it.

## Drawn (pictures beside this file)

Drawn from the app's own components on the export (`node scripts/gate/export.mjs`) and walked by
`scripts/mock-chant-shelves.mjs`: a phone today, with Arabic chosen, and in Bright Week (the device's clock set to
Bright Monday 2027, so the Paschal Canon stands at the top and the Psalms are a shelf of two), and a computer today
and in Bright Week. checkMock passes on all five with pixels on (contrast on the five palettes, 44px targets, rays,
stripes, sparkle, em dashes, mirroring), and the walk proves on each that every chant stands on one shelf at most
and the chant at the top on none. `shelves-phone-before-after.jpg`, `shelves-computer-before-after.jpg`.

| | Today | Drawn |
|---|---|---|
| Phone, 390 by 844: where the library starts | the first row's name at about 828px, at the screen's foot | the first shelf at 474px |
| Laptop, 1366 by 768: where the library starts | below the window: one 300px cover fills it | the first shelf at 513px |
| The chant of the day | a 300px cover, centred, its name and buttons under it | a 112px cover beside its words on a phone, 168px on a computer with Play at its foot |
| Each chant once | Psalm 135 at the top and again in the Psalms row | the chant at the top on no shelf |

The two psalms share Purify's icon of the Prophet David, so the Psalms shelf shows one picture twice: the
psalms' own art, not the layout's.

## Each choice, and why

1. **The chant of the day, compact.** Its cover (112px on a phone, 168px on a computer) beside its name, its one
   line and what it is; Play and its page under them on a phone, and on a computer beside the cover at its foot, as
   an album's head stands. *Why:* today the cover alone fills a laptop's window (300px, centred, nothing of the
   library under it) and most of a phone's; the library is what a reader came to browse.
2. **The shelves, each chant once.** Under it, the five shelves in their order, each with its name; a shelf of two or
   more is a row of covers that scrolls sideways, with Play all at its heading's end, and a shelf of one is one wide
   row, as the home's rows are today. The chant at the top stands on no shelf below it, and a shelf with nothing on
   it is not drawn. *Why:* a library that grows by two chants an update needs a shape that grows with it, a reader
   finds a chant by what it is for, and his rule of each thing once.
3. **Play all, quiet.** A word with its mark at the shelf's heading's end, so the white Play of the chant at the top
   stays the one call on the screen.
4. **The languages, one choice** (above). It takes the place of the tradition pills under "All chants".
5. **"All chants" goes.** The shelves hold every chant once, so a list of them all would say each again.
6. **Previous and next go along the shelf.** On a chant's page, the bar's previous and next are the chants before
   and after it on its shelf, and nothing past its ends (Psalm 117 to Psalm 135, and no further).
7. **What stays:** the head (the picture, the title, the line under it, what is new), the covers, the rows and
   cards as the home draws them today, Play and Words and history, and the way a choice moves the page (a tab's
   cross-fade, still under reduced motion). The title is now in the app's sans, as the redrawn screens are.

## Straight through, after his yes on the look

His yes to a shelf playing straight through is recorded; it is built once he says yes to this look, as it changes
the player, not the picture: when a chant ends with Repeat off, the next chant on its shelf starts, in the same
language, and a chant's page moves on with it (as Next does now); at the shelf's end it stops. The words come with
it where its page has been opened, as they do for Next.

## When he says yes

- Apply `held.patch` (`git apply docs/plans/v2.1/chant-shelves/held.patch`): the shelves (`lib/chants/shelves.ts`
  and its test), the home (`components/chants/ChantsHome.tsx`, `ChantRow.tsx`), previous and next along the shelf
  (`ChantPlay.tsx`), the album head's rule (`app/globals.css`, `.chants-top`), and the words in English
  (`chants.shelf.*`, `chants.playAll`, `chants.byLanguage`; the other languages show them in English until the next
  translation pass).
- Three tests hold the old tradition pills and are rewritten to the language row, each to the same intent:
  `lib/chants/__tests__/lineFacts.test.ts` (the home's list by tradition) and `lib/ui/__tests__/gateTwentyMotion.test.ts`
  (two: a choice moves as a tab does). With the code in place the rest of the suite passes (17,358).
- Then straight through (above), and a chant opened with a language chosen opens on its version in that language.
- The full suite, both exports and the walk, then the website at his word.
