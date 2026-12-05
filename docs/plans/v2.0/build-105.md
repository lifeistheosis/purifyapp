# Test build 105: his walk notes

Test build 105 (GitHub Actions run 47553563916, `84e8194e`) reached him on 2026-12-05 about 18:40 UTC, before Gate 2.0-2 had finished, by his word ("Send now, check alongside", `gate-2.md`). These are his notes from walking it on his phone, in his words, with what each was and its mend as it lands.

## Note 1: Notifications loads badly, and its design (about 18:52 UTC)

His word, on two screenshots of Settings, Notifications (the cards as they land, and the page while it loads: Email "Checking...", Community notifications not there yet): "the notifications section doesn't load in optimally and design could really be worked on."

The loading is a fault and is mended as one. The design is a redesign: one still, justified, for his yes before it is built.

## Note 2: the New marks stop on the way (about 18:52 UTC)

His word, on a screenshot of Theology's Go deeper (Doctrine, Foundations, Heresies, Apologetics, no number on any): "the red new item notifications stops guiding the user it should lead them all the way to the item. ie in the photo doctrine, foundations, heresies, and apologetics doesn't have a rew new item notification # tag".

What it was: a section's number stood on its Discover door and on the section's head, and on each new thing in its list, but not on the steps between. Theology's forty new studies are reached by four ways (Doctrine, Foundations, Heresies, Apologetics), and none of the four carried a number, so the trail ended at the hub. The reading room's two new works stood wherever their shelves put them, below the fold.

The mend (2026-12-05):

- A count can be cut to one way into its section (`countUnseen(section, seen, under)` in `lib/library/newMarks.ts`, and `<NewCount under>`), so each way carries the number of new things along it: ten on each of Theology's four ways, in both the phone's rows and the computer's tiles (`components/theology/TheologyLibrary.tsx`, `WAY_NEW`). Opening one lowers that way's number and the section's at once.
- The reading room opens on what is new: a "New in 2.0" row of the new works the reader has not opened, first among the rows under the featured work, gone once both are opened (`components/reading/ReadingRoom.tsx`).
- Saints (the New filter, with its count) and Chants (each new chant edged and named in its row) already led all the way, and are unchanged.

The tests (`lib/library/__tests__/newMarks.test.ts`, the three marked build 105 note 2) fail on build 105's code and pass on the mend.

## Note 3: "New in 2.0" on a study's page (about 18:53 UTC)

His word, on a screenshot of Baptism and Chrismation's head, the mark beside the step's line above the name: "and the notice isn't optimized here as you can see".

What it was: the page's mark was an inline-flex line, so on a study's head it ran on beside the step's link ("V · The Mysteries and worship · 5 of 9") instead of standing on a line of its own.

The mend: the mark is its own line (`flex w-fit`, `NewOnPage` in `components/library/NewMarks.tsx`), with room above and below on a study (`TopicReader`) and centred on a work's head (`WorkHead`). The test ("says so on each new thing's own page") fails on build 105's code and passes on the mend.

## Note 4: Back from a study to Doctrine (about 18:56 UTC)

His word, on screenshots of Repentance and Confession and of the Doctrine list: "going back on the screen here is low fps".
