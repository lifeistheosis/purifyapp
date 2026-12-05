# Gate 2.0-2: the pre-build gate for 2.0's second test build (103)

Gate 2.0-1 (`gate-1.md`) walked the export that test build 102 was cut from and was stopped after its light looks, so that nothing more of the gate would read code that had already been mended. This gate walks the whole chain again on one export of the branch's head.

## The export

`node scripts/gate/export.mjs` from `c2d77f465`, 06:23 to 06:26 UTC on 2026-12-05, exit 0. The switches are the store workflow's, as in Gate 2.0-1. The main web's public anon key was read into the command's own environment, its role checked as anon, and it was not printed or saved. The release-day switches are as the tree holds them: CAMPAIGNS_OPENING "testers", PICTURES_IN_STORE_BUILDS false, CAMPAIGN_NOTICES true, JULY_GROUPS_GO true, CARE_NOTE_SEND true. The store's own NEXT_PUBLIC_EIKON_BOX_ENABLED cannot be read here, so the gate's export runs with it unset. 225.3 MB on disk in 7,613 files, 82.4 MB packed, under the ceiling of 240 MB on disk and 85 MB packed. The mends of Gate 2.0-1 are in it: for example, What's new's Expand all and Collapse all are read from the export's own script, set inside the in-page move (`8a79b292`).

## The chain

`docs/handoffs/gate-21-walks/chain21.sh` was started at 06:26 UTC, detached and alone on the machine, because a walk that runs beside other work can report motion that a phone would not show (Gate 2.0-1, chunks 4 and 6). It covers 132 screens in eight chunks, at 390 by 844, as a new reader, online. The order is: the four tools' self-tests; the export's own walk with no network; part 3 (`scripts/gate/gate-tests.txt`); part 5 (`notes-old21.sh`: 1.9's mended faults on `6700c2e65`, and build 102's notes and Gate 2.0-1's mends on `14cff528`, the commit build 102 was cut from); part 1, the tap walk in English; part 2 (checkMock on five palettes in English and Arabic, the motion walk with motion on, the light looks, the motion walk reduced, the loaded walks); part 1 again in Arabic. The tablet and computer sizes are not walked for a phone build. This is named to the owner before he walks the build.

Gate 2.0-1 left these to be checked again here, with nothing else running: chunk 4's arrival on Apollinarianism, Prayers and /plan/ blank for a moment, and chunk 6's piece link to itself in "Complete the prayer corner".

## Results so far

The results are written here as each step lands.

- **The four tools' self-tests: pass** (tap walk, guardrail walk, motion walk, checkMock), 06:26 to 06:30 UTC.
- **Part 3: pass.** `scripts/gate/gate-tests.txt`: 65 files, 978 tests passed.
- **Part 5: pass.** All 28 runs in `notes-old21.txt` pass on the head. Every one of 1.9's mended faults fails on `6700c2e65`, and every one of build 102's notes and Gate 2.0-1's mends fails on `14cff528`. Some fail on their assertions; the others fail to load, because what they prove did not exist yet. B3's companion, `tabBar.test.ts`, passes on both, as it did in Gate 2.0-1.

### The export's own walk: 54 checks failed, sorted (06:30 to 07:13 UTC)

The 54 failures were in six sections. One is a real fault, now mended. One is his open question. The other four were the walk itself: three checks still on older pages and one frame the browser dropped.

- **A real fault, mended: Prayers opened with the bar solid over the Pantocrator** (section 46). This happened at random, at the top of the page, until the reader's first scroll. Gate 2.0-1 walked the same code and passed by luck. Since 2026-11-29 Prayers draws the computer's page under the phone's, hidden by CSS (`app/(app)/prayers/page.tsx`), and the computer's page has the Pantocrator too. So two heroes told the bar where their picture was. The hidden hero has no box, so it read as a picture gone up under the bar, and whichever hero spoke last decided. A probe of the export, opening Prayers as the walk does, saw `heroes=2` and the two observers answering in turn, with the bar solid on one opening in two. Now only a picture the reader can see decides the bar. A copy with no box says nothing until it has one, and the copy that spoke takes its word back when the page goes (`components/mobile/barOverPicture.ts`, `watchBarOverPicture`). `lib/ui/__tests__/barCopies.test.ts` draws the two heroes as the browser reports them. With the guard taken out, 4 of its 5 two-hero cases fail; with it, all 8 cases pass. On `14cff528` the test fails to load. Section 46 will be walked again on the final export.
- **His question, not a fault of 2.0: Genesis 1** (section 33, two checks). At 360px the first verse begins 537px down a 780px screen, and at 390px it begins 568px down 844, under the two notes that have stood there since 1.9. The check asks for the first 60% of the screen. He was asked (question 5), and unless he says otherwise the page stays as 1.9 had it. So the check stays as it is and fails, and this is named to him with the build. It is not loosened.
- **The walk's own stand-in, still on the feed's old address: section 49** (48 checks, every one downstream of the first). Since the saint of the day by calendar (`c3d04b8a`), the public feed asks for `/api/community/posts?feasts=both` (`lib/community/client.ts`). The walk's stand-in for the website answered only the address with no query, so the feed was never drawn and nothing after it could be tapped. The stand-in now answers the feed's ask, and is still refused a group, a chapter or a category. The section passes on this export.
- **A check still on the account before the switcher: section 28.** Since 2.0 (E) (`e199624f`), Settings' account opens with the account in use (with its tick, as a row and not a link), then Add account (in the apps, the sign-in page that returns to Settings), then the three screens. The check now reads that order and the in-use row with its address. Passes.
- **A frame the browser dropped: section 50.** On the flicked profile card, the frames read 35, 0 and 36px. Walked again (beside the tap walk), it passes. It was not reproduced.
- **A check that read a pull back by the wrong sign: section 53.** The check said "a reader who scrolls while the Greek comes in stays where the hand left the page", and it judged that by the verse standing at the reading place. It failed when nothing pulled. A probe of the export, logging every move the page made itself, found the page made one move: the glide to 3:16, before the touch. Nothing moved the page after the touch. When the Greek came in, the jump of about 1,540px was the browser holding the words in sight still (CSS scroll anchoring); with `overflow-anchor: none` forced, the page did not move at all. With the Greek on, each verse stands about 200px tall, so 3:16 could still stand at the reading place with no pull. The check now reads the pull directly: any move the page makes itself (`scrollTo`, `scrollBy`, `scrollIntoView`, the scroll element's `scrollTop`) after the reader's first touch, and that the page stays where the hand left it. It passes on this export, and with a pull injected after the hand (3:16 scrolled into view 100ms after the touch ends) it fails and names the move. One thing to watch on the phone walk: in the headless browser, the glide to 3:16 ran on for about 150ms under the first touch, and some of the hand's first moves were taken late while the chapter was being drawn. A phone's own scrolling usually stops a glide at the first drag, and the probe cannot show what a phone does.

### Part 1, the tap walk in English (390 by 844, a new reader, online)

- Chunk 1: 17 screens, 309 controls tapped, 0 failed; 15 sheets, menus and dialogs held to checkMock's rules, 0 failed.
- Chunk 2: 17 screens, 437 controls tapped, 0 failed; 41 sheets, menus and dialogs, 0 failed.
- Chunk 3: 17 screens, 330 controls tapped, 0 failed; 7 sheets, menus and dialogs, 0 failed.
- Chunk 4: 17 screens, 354 controls tapped, 0 failed; 56 sheets, menus and dialogs, 0 failed. Prayers is in this chunk, on the code before its mend.
- Chunk 5: 17 screens, 540 controls tapped, 0 failed; 11 sheets, menus and dialogs, 0 failed.
- Chunk 6: 17 screens, 656 controls tapped, 0 failed; 18 sheets, menus and dialogs, 0 failed.
- Chunk 7: 17 screens, 226 controls tapped, 0 failed; 8 sheets, menus and dialogs, 0 failed.
- Chunk 8: 13 screens, 306 controls tapped, 1 failed; 13 sheets, menus and dialogs, 0 failed. The one: on /theology/baptism-and-chrismation/read/, "Part 1 of 2" in the bar of parts, tapped while Part 1 is read, "changed nothing". It is the walk's gap, not a fault of the app. The segment of the part in hand is marked `aria-current="step"` and does nothing when tapped, by design, as the tab bar's own tab does nothing when the reader is on its page (`components/theology/StudyReader.tsx`, `components/nav/MobileTabBar.tsx`). The walk already lets the tab bar's tab through (`aria-current="page"`, `"true"` or `"location"`), but it did not know `"step"`. Gate 2.0-1 walked a different study, `/theology/comma-johanneum/read/`, where the same tap passed by luck: something else on the page changed in the same moment. The walk now knows `"step"` (`scripts/tap-walk.mjs`). Its self-test has a new case, `/step/`, a row of two parts with the first in hand. With the change, every case of the self-test is measured as it should be. Without it, the self-test fails on `/step/` alone ("nothing: the tap changed nothing"). The study's reading page was walked again on this export: 20 controls tapped, 0 failed, "Part 1 of 2" passing as "names the page it stands on, or a choice already made: nothing to do".

Words over a picture that the pixels cannot answer (the councils' and History's maps, drawn on a canvas, and the Plus sheet's pictures) are left for the eye, as in every gate.

### Part 2, checkMock with pixels on five palettes (390 by 844)

- English, chunk 1: 17 screens measured, 17 with nothing failed; 23 words over a picture, all answered by their pixels.

### The mends and this export

A mend changes the app, but the chain keeps reading this export, and a new export would wipe out/ under it. So the chain runs to its end on this export, and every fault it finds is mended on the branch as it lands. The final export, with every mend in it, then gets the export's own walk, parts 3 and 5 in full, and the walks of every screen a mend reaches. Each one is named here before the build.
