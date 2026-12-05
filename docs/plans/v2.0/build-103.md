# Test build 103: his walk notes

Test build 103 (GitHub Actions run 47531680446, `83458f64`) reached him on 2026-12-05 before Gate 2.0-2 had finished, by his word ("send the apk and you check while I check also", `gate-2.md`). These are his notes from walking it on his phone, in his words, with what each is and what is done about it. Each goes into 2.0 ("A release ships finished", CLAUDE.md).

## Note 1: the favorite verse's book list is slow, and runs off the screen (about 14:58 UTC)

His word, on two screenshots of Your Community profile, Favorite verse, the book list open (the first with the keyboard up, the list standing over the Parish field; the second without it, the list running under the screen's foot): "caught one issue. this specific part is super unoptimized and laggy".

A fault (the lag) and a design (where the list opens): the lag is measured and mended; the list's place goes into note 4's drawing.

**What it was, and the mend.** Four things, measured on the export at a phone's speed (CPU 4x, 390 by 844, a stand-in signed-in reader with a stand-in profile), each held by a test that fails on build 103's code:

- The page never stood still. Below the verse the editor's Plus part shows every profile effect and moving banner as it moves (falling snow, embers, the frame's flame, the aurora: 58 animations), and they ran the whole time, unseen: with the verse in view the page lost 9 to 30 of each 120 frames to them, and the list, the keyboard and every scroll paid for it. A part that moves now holds still while it is more than half a screen from view, and moves on from where it stood as it comes back (`lib/ui/stillWhileAway.ts`): 3 frames lost at rest.
- The list was drawn again on every move. Each row is now drawn on its own, again only when its own marks change; the list keeps its place when a measure moves nothing; and a row lights in passing only under a mouse, never under a finger scrolling the list (`components/ui/SearchSelect.tsx`, `lib/ui/listbox.ts`). The tap that opens it: 149ms of long tasks, now 80. A finger dragging it: 34 to 42 frames over 20ms, now 19 to 20.
- The keyboard restyled the whole page. The list's filter takes focus as it opens, so the keyboard comes with it, and the rule that hides the bars at the foot while the keyboard is up ended in `*`: each time the keyboard came or went the browser restyled 1,202 of the editor's 1,316 elements, 60 to 90ms, in every field of the app. Named instead, 57 elements, about 7ms (`app/globals.css`).
- The list ran off the screen: its foot stood 40px under the top of a 48px gesture bar. It now stands 8px above the bar while the keyboard is down, and on the keyboard while it is up.

Tests: `lib/ui/__tests__/searchSelectLag.test.ts`, `lib/ui/__tests__/rootFlagRestyle.test.ts`.

## Note 2: the link's platform opens the system's grey box (about 14:59 UTC)

His word, on two screenshots of Links: the platform chooser open as Android's own grey list with round radio marks (Instagram, X, TikTok, YouTube, Facebook, Threads, Bluesky, Website), and after the choice "Instagram" standing in a thin white box inside its pill: "also unoptimized in UI".

The white box is a fault against his rule of 2026-11-10 (no box around a tapped field) and is mended. The chooser in the house's own style goes into note 4's drawing.

**What it was, and the mend.** The chooser inside the pill drew a tapped field's fine edge round itself, inside the pill's own border, so after a choice "Instagram" stood in a second, thinner box. The pill now lights as a whole, as the field beside it does, and the chooser inside draws nothing of its own (`components/community/profile/ProfileEditor.tsx`). `lib/ui/__tests__/fieldFocus.test.ts` holds every box with a full border round one field, in app/ and components/, to the same, and fails on build 103's code. The grey list itself is Android's own chooser for a select; the house's chooser is drawn in note 4.

## Note 3: the Plus window is slow every time it opens (about 15:00 UTC)

His word, on a screenshot of the Plus sheet over a blurred page (St John's icon in grey, "Purify is kept by those it helps", Profile extras, Yearly and Monthly, Join Plus): "everytime the plus window comes up its laggy".

A fault: measured on the export at a phone's speed and mended.

**What it was, and the mend.** The header's Plus drew the whole sheet inside the tap: all fourteen parts (the profile's three frames alone are 403 pieces), the reviews and the plans, about 700 pieces, before the sheet began to rise. It now rises with what its first screen shows (the scribe, the first two parts and the plans), and the rest is drawn once it has risen, a few parts at a time, each once the last is drawn and the phone is free; the reviews come with the last parts. It is the commentary sheet's way (build 102 note 4), in `lib/premium/sheetParts.ts` and `components/billing/UpgradeModal.tsx`.

Measured from Discover at a phone's speed (CPU 4x, 390 by 844, a real touch on the header's Plus), two openings each, in two passes run in both orders:

- The first opening: the tap held the phone for 204 to 316ms, and the sheet first showed 317 to 427ms after it; now 163 to 184ms, showing at 265 to 295ms.
- Every opening after: 176 to 215ms, showing at 277 to 307ms; now 57 to 73ms, showing at 160 to 182ms.

The parts below the first screen are drawn after the sheet has stopped moving, while the reader is still reading its top.

Test: `lib/premium/__tests__/sheetParts.test.ts`.

## Note 4: the clergy form floats (about 15:02 UTC)

His word, on a screenshot of Verified clergy on Your Community profile (Bishop, Priest, Deacon and Monastic as outlined pills over two lines, three separate fields, Send request and Cancel, the Saved bar over the tab bar): "update this uk design it shouldn't have floating unoptimized boxes or buttons". ("uk" is "UI".)

A redesign of the profile's form: one still drawn from the app's own components, with notes 1 and 2's places, justified, for his yes before anything is built.

**Drawn, waiting on his yes** (`docs/plans/v2.0/profile-form/`): Verified clergy as one row that opens the app's sheet (rank as rows, the three fields as one group, Send at the sheet's foot, no Cancel); the Favorite verse's book and a link's platform in the patron saint's chooser, the app's sheet in place of the generic list and Android's grey one; the save bar standing on the tab bar instead of floating over the page. `drawing.jpg` from an export of `draft.patch`; `checkMock` passes; each choice and its reason in the README. Sent to him the same evening.

## Note 5: no "New" marks on Discover (about 15:05 UTC)

His word, on a screenshot of Discover in build 103: "in my new build I didn't get the notifiers I told you about".

Build 102's note 5 (`build-102.md`): drawn the morning of 2026-12-05 and waiting on his yes, so not built. The drawing was sent to him again the same hour; it is built after his yes.

## Note 6: Back from a book to the library waits (about 15:08 UTC)

His word, on two screenshots, a work open in the reader (St Gregory the Wonderworker's A Declaration of Faith) and the Reading library after Back: "going back from a book to the library has a lag delay".

A fault: measured on the export at a phone's speed and mended.

**What it was, and the mend.** Back rebuilds the whole library, about 2,300 pieces in fourteen rows, and four things made that slower than it needed to be. Measured on the export at a phone's speed (CPU 4x, 390 by 844, a real touch on the bar's Back from that same work), each held by a test that fails on build 103's code:

- Each row measured itself as it arrived: its size read, its fades written, and each write made the next row's read lay the page out again, fourteen times in the one long moment before the library showed. The rows are now read together and written together, so the page is laid out once (`lib/ui/railMeasure.ts`).
- A row's fades read its state through a rule on the whole row, so each turn restyled every piece in it: 2,337 pieces on Back. The fades are named, and a turn restyles them alone (`components/ui/ScrollRail.tsx`, `app/globals.css`, "A rail's edges").
- The reader's two marks on the page (the reader's screen, and its bars stepping away) were read by rules ending in `*`, so each turn restyled the whole page: 2,592 pieces on Back, and in Genesis 1 2,161 of 2,414 each time the bars stepped away on a scroll, 74 to 157ms. The bars now say their leaving once and only their own controls read it: about 90 pieces, 9 to 19ms (`app/globals.css`).
- Every cover's words were set afresh each time the library was drawn, about a quarter of a second at a phone's speed. Each cover's words are now set once and kept (`lib/reading/coverText.ts`).

Six Backs on each, in two passes run in both orders: build 103 froze for 822 to 1,350ms after the tap (about 1,040 in the middle), and the library showed at 985 to 1,501ms; now 464 to 797ms (about 550), and the library shows at 659 to 805ms. About half.

What is left is the library itself: building its 2,300 pieces, then the phone's first style, layout and paint of them. A further cut is a larger change, each with a risk to the picture carried back into the row and to the place Back returns to: keeping the library standing behind a book, or drawing only the covers near the screen. Named to him; not done in this pass.

Tests: `lib/ui/__tests__/railMeasure.test.ts`, `lib/ui/__tests__/rootFlagRestyle.test.ts`, `lib/reading/__tests__/coverText.test.ts`.
