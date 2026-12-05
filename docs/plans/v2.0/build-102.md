# Test build 102: his walk notes

Test build 102 (GitHub Actions run 47428357602, `14cff528`) reached him at about 21:38 UTC on 2026-12-04, before the pre-build gate had finished, by his word (`gate-1.md`). These are his notes from walking it on his phone, in his words, with what each is and what is done about it. Each goes into 2.0 ("A release ships finished", CLAUDE.md).

## Note 1: the ambience sheet, revamped (about 21:46 UTC)

His word, on a screenshot of the ambience sheet: "Can we actually revamp the whole entire ambiance system in terms of how it looks and the animations and yeah, the overall UI of the ambiance?"

A redesign: a plan and one still drawn from the real component, justified, for his yes before anything is built.

## Note 2: the selected theme's light is cut off (about 21:47 UTC)

His word, on screenshots of the reader's settings and the Reading mode page: "Another small bug I noticed is that when you look at the selected theme, there's a white glow in the back. The white glow is fine, but if you see that the white glow is actually getting cut off in both images, fix it so that it doesn't get cut off."

**Why.** The page that is on is lifted 3px and lit by a white light blurred 22px. The rows it stands in are swept sideways, and a row swept sideways cuts whatever reaches past its top: Settings' row gave the light 16px above the page, the Reading mode page's shelves and the reader's shelf 14px, so the light stopped in a straight line 11 to 13px above the page.

**Mended.** Each of the three rows has 28px above its pages and is drawn higher by what it gained (`app/globals.css`: `.set-mode-row`, `.set-shelf`, `.reader-shelf[data-touch]`), so the pages stand where they stood. What stands above two of them is drawn over the row now reaching under it, so it is still a finger's: Settings' Reading mode head (`a.set-lab.set-link`) and the reader's See all (`ReadingModeChips`). Above the Reading mode page's shelves there is nothing to tap.

**Proof.** Measured on the export at 390 by 844 on the Dark palette, with the change laid on it: on all three, the pages stand at the same pixel; what is drawn above the page and what the light would be with nothing cutting it are the same to within one level (the light shows to 21px past the page's edge); Settings' head and See all each answer a tap 3px above their foot. Settings' head did not before: the row already covered its last 6px. `lib/settings/__tests__/modeLight.test.ts` holds the room to the light read from its own rule, the pages where they stood and both heads over their rows; it fails on the old stylesheet. Before and after, sent to him at about 22:04 UTC.

## Note 3: Continue reading in the commentary (about 21:48 UTC)

His word, on screenshots of John 1:16's commentary, shut and open: "Clicking continue reading actually is very buggy in terms of it revealing the text and unrevealing the text."

**Why.** Measured on the export at 390 by 844 with the walk's slowed CPU, on the card he showed, St John Chrysostom at John 1:16. The fade at the foot of the teaser was switched off in the first frame of the opening, before the box had grown at all, and switched back on in the first frame of the closing, at the box's full height: only the box's height moved, the fade jumped. On Show less the card turned back to its teaser at once and the box shrank after, so on a note longer than its teaser's paragraphs the words below went blank before the box closed over the room they had left. Continue reading opened 92px, about four lines. And the end it opened to, "What is this? That", was the note's own end: 866 of the 16,287 notes stopped in the middle of a sentence, because each was cut where the edition's next verse heading begins ("Ver. 17."), and the homilist's sentence runs on into that verse.

**Mended.** The words open and close in one glide on the house curve, and the fade glides with them: `--teaser-fade` is registered in `app/globals.css` so it can move, from 4.75rem to nothing as the words open and back as they close (`components/bible/MobileCommentarySheet.tsx`). On Show less his words stay as they are while the box closes over them, and the card becomes its teaser only once it has; a tap during the close waits for it to end. A note no more than 6rem (about four lines) taller than its teaser is shown whole, with no button. And each note that stopped mid-sentence ends in its edition's own words: `runsOn` holds what the same edition prints after it, past the editor's labels, to the end of the sentence (`scripts/commentary-run-on.mjs`, `lib/bible/noteEnds.ts`), so John 1:16 reads "What is this? That "The law was given by Moses, but grace and truth came by Jesus Christ."". That is 792 notes. A note's own words stay the library's, so the apps still carry them once; the sheet's card and the desktop rail read the two together. A chapter heading left at the end of St Cyril's note on John 17:2 is cut, and a fragment printed twice at the end of St Augustine's note on Matthew 16:19 is cut from the note and from the library's copy (`scripts/fix-commentary-text.mjs`). All in `4df2a870`.

**Proof.** The same probe on the export of `ec7c73d7` (390 by 844, the CPU slowed four times, frame by frame), on the card he showed. Opening, the fade eases from 80.75px to nothing in the same 300ms in which the box grows from 213 to 328px. Closing, his words stay as they are in every frame while the box closes from 328 to 213px and the fade comes back from nothing to 80.75px; the card becomes its teaser only then. On build 102 the fade went off in one frame and came back in one frame. The first probe after `4df2a870` caught the opening still dropping its fade at once (its glide was set after the card was drawn open); `ec7c73d7` sets it in the tap. The card now ends "What is this? That "The law was given by Moses, but grace and truth came by Jesus Christ."". `lib/bible/__tests__/noteCardMotion.test.ts` (seven tests) and the four of `lib/bible/__tests__/noteEnds.test.ts` that read the data and the screens fail on build 102's code; `noteBrief.test.ts` holds a brief card's minutes on its button while it closes. A real phone is his to judge in the next test build.

**Left open, named in the test.** 63 notes come from editions the library does not hold (the Catena Aurea 44, St Victorinus 16, St Augustine on the Psalms 3): they are ended the same way once those editions are read from CCEL, which goes into 2.0. Five are where the edition opens the verse's quotation and never closes it, so where the verse ends is not printed (2 Corinthians 10:7 and 13:5, John 3:6, Romans 5:18 and 10:5); four are where the edition itself breaks off (St Cyril's lost books on John at 5:30, 12:42 and 14:24, and the gap his Luke's manuscript has at 13:6).

## Note 4: the commentary sheet rising (about 21:50 UTC)

His word, on screenshots of John 1:1's commentary sheet half risen, and John 1: "Also, the patristic commentary, when it does come up, it's also buggy and not smooth."

**Why.** Measured on the export at a phone's speed (the walk's slowed CPU), on John 1:1, four things held the sheet still: the tap drew all 51 of the chapter's verses again before the sheet could begin to rise, because the open verse was held by the chapter (the verses' own code 51ms of the tap's 432ms, React's work for them more); all 27 of the verse's cards were drawn inside the tap; the serif's parts for the cards' Greek and combining marks were first asked for by the sheet itself, and each part laid the whole sheet out again as it came (42 to 73ms a time, three times); and once risen, the rest of the cards came in one drawing that cannot be paused, 0.39s just as the reader reached to scroll.

**Mended.** The sheet holds its own state (`components/bible/CommentarySheetHost.tsx`): a chapter only asks it to open, so the tap draws the sheet alone (`68e80993`). It rises with as many cards as its tallest can show (`lib/bible/sheetCards.ts`), and the rest come a screen's worth at a time once it has risen, each when the phone is free (`080fc56f`, `d6b5525e`). The faces a chapter's commentary needs are asked for once the chapter has settled (`lib/ui/warmFaces.ts`, `lib/bible/warmCommentary.ts`), and never where a browser is saving data (`51cce690`).

**Proof.** On the same measure: the tap's own work 432 to 282ms, the verses' 51ms to 0, the sheet's stalls while it rises from three to five down to one, and the risen sheet's last block split into steps that each leave the finger free. `lib/bible/__tests__/commentaryHost.test.ts`, `lib/bible/__tests__/sheetCards.test.ts` and `lib/ui/__tests__/warmFaces.test.ts` fail on build 102's code. A real phone is his to judge in the next test build.

## Note 5: new in the library, shown where it is (about 21:58 UTC)

His word, on a screenshot of Discover: recorded in full in `docs/1.9-build/BRAINSTORM.md` ("New in the library, shown where it is"). In short: after an update, each Discover section carries a small number of what was added (40 saints added, 40 on Saints); each new saint, work, event, council, essay or chant is marked red where it stands until the reader opens it, and its own page says it is new; each section shows its new things; the marks can be cleared at once but are never pressed on the reader.

A new feature, not a fault: a plan and one still for his yes before anything is built.

## Note 6: Pray with chant offers one chant, and All chants leaves the prayer (about 22:03 UTC)

His word, on a screenshot of a prayer's Pray with chant sheet, which listed The Prayer Rope Anthem three times (English, French, Arabic): "On this screen, make sure you show all the prayers, not just the prayer rope anthem. Specifically, you can even do the Gregorian chants where it's a neutral, right, or even the ambiance or the bells, right? Like the Gregorian chants actually is a must for this. And when you click all chants, it sends you to the chant screen, which is it ruins the flow because you're supposed to still be on the actual prayer itself."

He says "prayers" of what the sheet lists, which are chants. Two parts: the sheet offers every chant that suits praying under it, the Gregorian chants first among them, and the ambience and the bells beside them; and All chants opens within the sheet, so the reader never leaves the prayer.

**Why.** The sheet offered only the versions marked to go under a prayer (`underPrayer`), each as its own row, and the only three so marked were The Prayer Rope Anthem's (English, French, Arabic): so it stood three times and nothing else was offered. All chants was a link to the chants page.

**Mended.** Every chant in the library is offered once, the ones the app carries first (`prayerChoices`, `lib/player/chants.ts`), each with the version in the reader's language, else the one marked to go under a prayer, else the first (`prayerVersion`); a chant sung in more than one language shows its versions under its row, to choose. Every chant's preview is set within its own words: The Paschal Canon's and Psalm 135's two were moved to start on a sung line and run 8 to 20 seconds (`data/chants/`). All chants is gone: every chant is on the sheet itself, so the reader stays on the prayer. Under them, Ambience (the bells, the peal, the rain) opens the ambience sheet in place, with Plus's lock where it is locked. The chip and the reader's-language rule the chants page used are shared now (`components/chants/Chip.tsx`, `lib/chants/firstVersion.ts`).

**Proof.** `lib/player/__tests__/chants.test.ts` (13 tests): every chant in the library offered once, the carried first, a chant not marked for prayer still offered, the version order, every preview within its own words, and the sheet with no link to the chants page, one row a chant, its versions and the ambience row. It fails on build 102's code.

**Gregorian chants.** The library has none: its chants are Byzantine, Slavonic and Arabic. Asked of him whether he means those, or wants a public-domain Gregorian recording found (2026-12-05).

## Note 7: Interlinear Greek turns on slowly (about 22:05 UTC)

His word, on two screenshots of John 1's ••• sheet, Interlinear Greek off and then on, the chapter behind it gone to two columns: "Turning on the interlinear Greek is a little buggy and it's a little low FPS."

**Why.** Measured on the export at a phone's speed, switched on from John 1's ••• sheet: the chapter's Greek and the lexicon were read only on the tap; every verse was drawn again at once, inside the tap, because the switch was heard through a hook React draws at once whatever wraps it; the English rows were drawn first and the Greek a moment after them, a second drawing of the chapter; and the Greek face's parts came after that, a third laying out. The switch stood still for four long frames, the longest 383 to 400ms.

**Mended** (`51cce690`). The ••• sheet reads the chapter's Greek and fetches the Greek face's parts once it has risen (`lib/bible/warmInterlinear.ts`), as the switch would, and in a browser not where data would be spent. What was read can be had without waiting (`peekChapterGreek`), so a chapter whose Greek is read turns to it in one drawing. The chapters hear the switch in a transition (`useInterlinearDrawn`), so the switch moves first and the chapter follows in a drawing React can pause for each frame.

**Proof.** On the same measure: the longest frame 383 to 400ms down to 283 to 317ms, and one drawing of the chapter where there were three. `lib/bible/__tests__/greekSwitch.test.ts` fails on build 102's code. Better, not yet smooth on the walk's slowed CPU: drawing a whole chapter in two columns is one long frame however it is split, and a real phone is his to judge in the next test build.

## Note 8: the Greek word's sheet hides the chapter (about 22:08 UTC)

His word, on a screenshot of θεός's sheet over John 1 in Interlinear Greek, the chapter blurred behind it: "A lot of times the user actually wants to see the word being clicked and the English word being highlighted. So this system that we have where it shows up the pop-up but it actually hides the background actually ruins the visual experience in the scenario. And also I think it's better if you allow the background to be seen and also be controlled, right? So you can move that and the bottom still shows. And yeah, while you're moving the back, just for the Greek interlinear, it doesn't close the bottom menu. unless a user actually holds like the specific part of the bottom, right, the top of the bottom menu, and then they pull it down. That's when, in the scenario that they want to close it, it closes."

So, for the interlinear's word sheet alone: the chapter stays clear behind it (no blur, no dimming), with the word tapped and its English lit; the chapter moves under a finger while the sheet stays; and the sheet closes only when pulled down by its top (or its close button).

**Why.** The word's sheet was drawn as every sheet is: over a dimmed, blurred layer that took any touch on the chapter as a tap to close, with the page held still under it. And the Greek word and its English were lit only while pointed at, which a phone never does, so nothing showed which word the card was for.

**Mended.** The word whose card is open, and the English it renders, stay lit while the card is up, in both kinds of verse (`openWordHover`, `lib/bible/wordAlign.ts`; `components/bible/VerseRow.tsx`, `components/bible/WebVerse.tsx`). On a phone the card is the panel alone (`components/bible/WordPopover.tsx`): nothing is laid over the chapter, the page is not held, and a finger on the chapter moves the chapter. Only its top (the handle, the English word and the Greek) pulls it down; its words scroll in their own place and never take the card (`data-sheet-nodrag`, `lib/ui/useDraggableSheet.ts`); its close button and Back close it. A word tapped while a card is up takes that card's place rather than rising over it.

**Proof.** `lib/bible/__tests__/wordSheetClear.test.ts` (7 tests): the second λόγος of John 1:1 lights the second Word, nothing lit with no card open, both kinds of verse light by it, and the card with no dimming, no blur, no layer to tap, no hold on the page, pulled only by its top and closed by its button. It fails on build 102's code. A real phone is his to judge in the next test build.
