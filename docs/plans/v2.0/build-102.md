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

## Note 4: the commentary sheet rising (about 21:50 UTC)

His word, on screenshots of John 1:1's commentary sheet half risen, and John 1: "Also, the patristic commentary, when it does come up, it's also buggy and not smooth."

## Note 5: new in the library, shown where it is (about 21:58 UTC)

His word, on a screenshot of Discover: recorded in full in `docs/1.9-build/BRAINSTORM.md` ("New in the library, shown where it is"). In short: after an update, each Discover section carries a small number of what was added (40 saints added, 40 on Saints); each new saint, work, event, council, essay or chant is marked red where it stands until the reader opens it, and its own page says it is new; each section shows its new things; the marks can be cleared at once but are never pressed on the reader.

A new feature, not a fault: a plan and one still for his yes before anything is built.

## Note 6: Pray with chant offers one chant, and All chants leaves the prayer (about 22:03 UTC)

His word, on a screenshot of a prayer's Pray with chant sheet, which listed The Prayer Rope Anthem three times (English, French, Arabic): "On this screen, make sure you show all the prayers, not just the prayer rope anthem. Specifically, you can even do the Gregorian chants where it's a neutral, right, or even the ambiance or the bells, right? Like the Gregorian chants actually is a must for this. And when you click all chants, it sends you to the chant screen, which is it ruins the flow because you're supposed to still be on the actual prayer itself."

He says "prayers" of what the sheet lists, which are chants. Two parts: the sheet offers every chant that suits praying under it, the Gregorian chants first among them, and the ambience and the bells beside them; and All chants opens within the sheet, so the reader never leaves the prayer.

## Note 7: Interlinear Greek turns on slowly (about 22:05 UTC)

His word, on two screenshots of John 1's ••• sheet, Interlinear Greek off and then on, the chapter behind it gone to two columns: "Turning on the interlinear Greek is a little buggy and it's a little low FPS."

## Note 8: the Greek word's sheet hides the chapter (about 22:08 UTC)

His word, on a screenshot of θεός's sheet over John 1 in Interlinear Greek, the chapter blurred behind it: "A lot of times the user actually wants to see the word being clicked and the English word being highlighted. So this system that we have where it shows up the pop-up but it actually hides the background actually ruins the visual experience in the scenario. And also I think it's better if you allow the background to be seen and also be controlled, right? So you can move that and the bottom still shows. And yeah, while you're moving the back, just for the Greek interlinear, it doesn't close the bottom menu. unless a user actually holds like the specific part of the bottom, right, the top of the bottom menu, and then they pull it down. That's when, in the scenario that they want to close it, it closes."

So, for the interlinear's word sheet alone: the chapter stays clear behind it (no blur, no dimming), with the word tapped and its English lit; the chapter moves under a finger while the sheet stays; and the sheet closes only when pulled down by its top (or its close button).
