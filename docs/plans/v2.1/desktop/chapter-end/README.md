# A chapter's own end, built for the website

**DONE, and round 2's checker says yes: it may go** (2026-12-27, `../round-2.md`). All it found is mended ("Mended after the checker"). It is one patch, on no branch's code and nowhere live. The chat that built it does not approve it.

His yes and the plan, with the reason for each choice: `docs/plans/chapter-end/README.md`. The round it goes up in: `../README.md`, round 2.

| Here | What it is |
|---|---|
| `chapter-end.patch` | All of it: `git apply --3way docs/plans/v2.1/desktop/chapter-end/chapter-end.patch`. No new address, no route, no database |
| `for-2.1.patch` | One mend alone, for 2.1's own build: a gesture in an open sheet is no pull. Updates lays it on ("A sheet over the page's end") |
| `after.patch` | Its last two nits, small, on top of `chapter-end.patch`. Not in the round it said yes to ("After its yes") |
| `img/` | Before and after on a phone and a computer, the harder ends, the moment, and the app's own screens |
| `kept/` | The two pieces that leave, as they stood, for the Vault (its entry is made when it goes live) |
| `tools/` | The measures below. Each reads the copy's folder from `B` |

## What a reader sees

- **The chapter closes as it opened:** our cross, "John 1", "Chapter read" (`img/phone-before-after.jpg`, `img/computer-before-after.jpg`). It is drawn once, as the reader comes to it (`img/moment.jpg`).
- **One way on:** the next chapter's name and its first words, without a box. A tap opens it, and so does reading on past the end. While the end is held, the quiet line comes up to full ink.
- **The first time,** one line says that scrolling on opens the next chapter. Once a pull has carried the reader on, it is gone.
- **What leaves:** "Continue reading", "Next chapter", the "Previous chapter" card, the row of books, and the half screen that named the next chapter a second time.
- "v 51 of 51" goes quiet at the end, and Community's row names the book in the reader's language.

## The pull, held to today's

`lib/reader/pullOnward.ts` is not touched. Its listener is moved out as it stood (`lib/reader/usePullOnward.ts`), with the same hold of 450 ms. Measured on two production builds side by side.

| At the end of John 1 | Today | New |
|---|---|---|
| Phone: a pull held, a pull let go, 20 px and let go | opens | opens |
| Phone: a swipe that runs out at the end, a tap, a drag the other way, a pull and back up | stays | stays |
| "Keep scrolling" off, a pull held | stays | stays |
| Computer: one notch, PageDown, Space | opens | opens |
| Computer: a glide that runs out, a notch up, ArrowUp, End from above | stays | stays |
| A gesture in an open sheet or menu, Tab, a letter, Escape, Ctrl+C | **opens** (the fault) | stays |
| From the first move to the new address, phone | 538 to 581 ms | 545 to 582 ms |
| The same, computer | 551 to 598 ms | 539 to 597 ms |

- **On a phone the new one reads up to one screen frame later.** Under the same conditions the two are 538 to 552 and 545 to 558 ms. Why a frame at times falls differently is not explained; two guesses were tried and were wrong.
- While the ink comes up, a touch is answered one frame later than today. The screen keeps 60 frames a second, and nothing moves under the finger there.
- The ink first came up by colour. That cost about 25 ms, so it comes by opacity now. **Do not turn it back into a colour.**

## The page

Smaller or the same in every chapter measured, with its one new line in it, for the old cards are gone. Community's row is off in the "before" build, and its kept room is about 190 bytes of the "after". Bytes of HTML:

| | Before | After | Zipped |
|---|---|---|---|
| John 1 (long) | 1,849,390 | 1,848,592 | 12 more |
| Psalm 118 (the longest) | 1,357,945 | 1,356,989 | 1 more |
| Psalm 116 (the shortest) | 149,976 | 149,066 | 45 fewer |
| Revelation 22 | 274,186 | 274,138 | 103 more |
| Genesis 1 | 582,967 | 582,993 | 101 more |

**Links:** every address in a link of the old page is in the new one, in all seven chapters compared. None lost, none new.

## Mended after the checker

**In a very tall window the last verses still stood on the screen at the page's end,** so one more notch or the down arrow turned the page while they were read (John 1 at 1440 by 1900: the last verse 569 px down; on today's website 760 px above the screen). The old half screen had kept them apart, on the website and in the apps. Now what stands under the verses is at least the screen's height, less what always follows it (`app/globals.css`, "A chapter's room").

- **At the page's end the last verse has left the screen,** measured at sixteen sizes from 390 by 844 to 3840 by 2000, John 1 and Revelation 22. The one that stays as drawn: Revelation 22 on a usual phone, where no pull opens anything.
- **On the usual phone and computer nothing changes.** In a tall window there is empty room over the footer, as there was (`img/tall-window.jpg`).
- **On a tablet in the apps the same,** with the empty room under the end that was there before (`img/tablet-app.jpg`). Without it Revelation 22 stopped at "v 19 of 21", and one swipe on Psalm 116 opened Psalm 117.
- **On a phone in the apps** the end stands as he saw it drawn, whole on one screen, so the last line or two of the chapter can still show at the very top. For the checker of the apps' build to weigh with a finger.

The two small ones: the chapter's number stays beside the last word of a long name on the way on (Georgian and Polish at 360 wide), and in Arabic the three lines of "Keep scrolling" write "chapter" as the finish does, الأصحاح.

**The day's readings, ended with the page open.** Done or the x on the last reading brought "Matthew 2, Chapter read" and the way on in under the reader's eyes, though only verses 13 to 23 were read. Now:

- Nothing comes in and nothing moves, at 390 and at 1440, by Done and by the x. The finish stays away until the chapter is opened again.
- The way on alone comes once its place is below the screen. So a reader who leaves the readings early and reads to the end is still carried on by a pull, as today.
- A plan's day ended or left is held the same way. There the way on had flashed in as the page left.

**Community's row under a short psalm.** It never came where its place was on the screen from the start (Psalm 116 on a computer). Its room is now kept from the first frame and the row is drawn in it, so nothing moves. Where the feed gives no answer, the room goes once it is below the screen; a reader with no signal at the end of a short psalm sees a little more empty space. At 360 wide, in German, Greek, Hungarian, Polish, Serbian and Turkish, the row is one line (18 px) taller than its room.

**The tests hold what they say.** `chapterEndDrawn.test.ts` draws the end, the page and the finish themselves. Each was seen to fail with the code broken on purpose: the guard over the readings taken out, not remembered after Done, the way on coming at once, this chapter's words or none sent for the next one, a finish never drawn, a finish that moves with motion off.

## A sheet over the page's end

**The fault was there before this work,** on the live website and in the apps: with the page at its end, a swipe in the books, the three dots or the menu, a word typed in the search, Tab, a letter, or the Escape that shut the sheet opened the next chapter behind it. The same in a Father's work and a council. The Overseer asked for it to be mended here.

The rule is written once, `lib/reader/pullFrom.ts`, with its test. `pullOnward.ts` and the hold are as they were.

- A finger, a wheel or a key that begins in a sheet, a card or a menu is no pull, nor is any while one holds the page still.
- Of the keys, only those that scroll down are: the down arrow, PageDown, End, and Space where it presses no button.
- A sheet that opens while the end is held keeps the page, and it waits for a new pull.
- Beside a word's card the page is free, so a pull there still turns it. The verse's tools lie over the whole screen: they are put away first.

| | Where the rule is | Walked |
|---|---|---|
| The website's chapter | `chapter-end.patch`, in `usePullOnward.ts` | 27 cases, `tools/panel.mjs`; in the app's export `tools/sheets.mjs` |
| 2.1's own build: the Bible, a work, a council | `for-2.1.patch`, in `KeepScrolling.tsx` and `KeepReading.tsx` | The same cases on a website build of it, all three pages. Updates walks it in the app's export |

- `for-2.1.patch` is on the branch since `5bb952d8`. So `chapter-end.patch` lies clean on round 2's base (`8b3a9dcd`), and on the branch it clashes in two files, `KeepScrolling.tsx` and `pullOnward.test.ts`, settled as the next line says. `after.patch` lies clean on both.
- **When `main` is taken in after December 29:** `KeepScrolling.tsx` goes and `usePullOnward.ts` stays, with the rule in it; `KeepReading.tsx` stays as `for-2.1.patch` made it; `pullFrom.ts` and its test are the same in both. In `pullOnward.test.ts` the last test then names `usePullOnward.ts` and `KeepReading.tsx`.
- **Until then a Father's work and a council on the website keep the fault,** since round 2 was to change nothing but a chapter's end.
- In `sheets.mjs` the case "a verse's card, tall tablet" says BAD on the new end: the last verse has left the screen there, so no card is opened and the swipe is a plain pull.

## After its yes

Two nits, nothing to stop for, so the patch it passed is left as it was. They are in `after.patch`, laid on top of `chapter-end.patch`:

- **The list of languages at the website's foot,** open at a chapter's end: the down arrow opened the next chapter behind it, since the focus is still on the list's button. A key on the button of an open list is now no pull (`lib/reader/pullFrom.ts`). Tried on a website build: open, the page stays; shut, the arrow turns it.
- **A test that drives the pull itself,** `lib/reader/__tests__/usePullOnward.test.ts`: the wheel, the key, the finger, the 450 ms, the foot's 4 px, going back up, a sheet opening. It failed for each of the checker's five breaks, and a sixth.

With it the suite is 18,877 passed, 10 skipped, and the 27 cases of `tools/panel.mjs` hold. No checker has seen it. It goes in after December 29, when `main` is taken in, or sooner if the Overseer makes the round again. `for-2.1.patch` does not have it: the apps' pages have no such list at their foot.

## Every state

| State | Seen |
|---|---|
| The last chapter of a book | Luke 24 leads to John 1 |
| Revelation 22 | The finish, no way on, and a pull does nothing |
| A long name | 1 Thessalonians 5 in Greek at 360 wide: two lines, nothing cut |
| A plan's day | The finish, and its own bar holds the way on. A pull does nothing |
| The day's readings | None of it shows, and nothing comes in as they end. A pull does nothing |
| A downloaded Bible | Its own words in Greek and Arabic. On the website its next book gives the name alone (Russian, Luke 24) |
| A licensed translation | The name alone, and the next chapter opens in the same translation. Tried with a stand-in for API.Bible: these are switched off on the live website |
| "Keep scrolling" off | A tap only, and no hint |
| Less motion | It is simply there. The pull still opens |
| A computer | The wheel, PageDown, Space, the arrows, and Enter on the way on |
| Back | John 1 opens again with its end whole |

## Checked

On the final code, December 27: types 0 errors, lint 0 errors, the whole unit suite (18,869 passed, 10 skipped, none failed), the website's build and the Android export.

- **`checkMock` with pixels,** the finish and the way on, at 390, 800, 1032 and 1440 wide, English and Arabic, John 1 and Luke 24, on the seven palettes; with Revelation 22, the long Greek name and an Arabic Bible: 0 failures. By eye: only the app's own parts, one new line of words, no Plus, and the verses are the Bible's own.
- **The export's own walk,** the 24 sections that open the Bible (1 to 4, 8, 11 to 13, 21, 23, 27, 33, 35, 40, 43, 44, 47, 50, 53, 54, 56, 64, 74, 78): 748 checks. On the last run one failed, the flick of a profile's card in section 50, which this does not touch; that section then passed twice alone. The kept place, listening, notes, marks, copying and focus are among them.
- **In that export,** the pull and the last verse on phones and tablets (`tools/app.mjs`), Psalm 116 on a tablet among them.

**Not checked:**
- The feel on a real phone and with a real trackpad. Chromium alone was used, never Safari.
- Listening, notes, marks and copying on the website itself: they were walked in the app's export, which has the same reader.
- Community's row against the real feed: a stand-in answered for it, with no posts, with one, and failing.
- What a page change inside the website loads. The app's page for John 1 is 29 KB, under its limit of 40.
- The Plus looks: only the seven palettes were tried on the built page. The drawing passed on all 22.

## For the checker, and for later

- **It lies beside the others:** laid last, after the six patches that wait in `..` on December 27 (the gift's two, the profile, the first steps, the shop, the ten saints), without a clash. The tree of all of them together was not built.
- **Item 8 of the plan is not here:** a History story's end. It needs its own "read" line in 21 languages and a picture he has not seen. `components/reader/ReadingFinish.tsx` takes it as it is.
- Four strings have no use now and stay in every language: `bible.nextChapter`, `bible.previousChapter`, `bible.nextBookFirstChapter`, `bible.jumpBetweenBooks`.
- `pullOnward.ts` still names KeepScrolling in a comment, since it was not to be touched.
- **The risk:** a reader used to the "Previous chapter" card looks for it at first. The bar's arrow goes there.

## Every file touched

**New:** `components/bible/ChapterEnd.tsx` · `components/reader/ReadingFinish.tsx` · `components/reader/WayOn.tsx` · `lib/bible/__tests__/chapterEnd.test.ts` · `lib/bible/__tests__/chapterEndDrawn.test.ts` · `lib/bible/firstWords.ts` · `lib/reader/__tests__/pullFrom.test.ts` · `lib/reader/pullFrom.ts` · `lib/reader/usePullOnward.ts` · `lib/ui/drawnOnArrival.ts` · `lib/ui/useOnceBelow.ts`

**Changed:** `app/(app)/bible/[book]/[chapter]/page.tsx` · `app/globals.css` · `components/bible/ChapterDiscussions.tsx` · `components/bible/ChapterScreen.tsx` · `components/bible/ChapterVerseStatus.tsx` · `components/saints/KeepReading.tsx` · `lib/bible/__tests__/chapterDiscussionsArrival.test.ts` · `lib/bible/__tests__/firstTime.test.ts` · `lib/bible/firstTime.ts` · `lib/build/__tests__/rootFrame.test.ts` · `lib/onboarding/__tests__/dayFrame.test.ts` · `lib/reader/__tests__/pullOnward.test.ts` · `lib/ui/__tests__/fillsFromStart.test.ts` · `lib/ui/__tests__/touchTargets.test.ts` · `scripts/export-walk.mjs` · `scripts/first-open.mjs`

**All 21 of** `lib/i18n/messages/*.json`: one line, `bible.chapterRead`, right after `bible.discussedTitle`; in `ar.json` one letter in each of the three `bible.keepScrolling` lines. In `app/globals.css` each rule stands beside its own family, none at the end.

**Removed:** `components/bible/ChapterPager.tsx` · `components/bible/KeepScrolling.tsx`

**`for-2.1.patch` alone:** `components/bible/KeepScrolling.tsx` · `components/saints/KeepReading.tsx` · `lib/reader/pullFrom.ts` · `lib/reader/__tests__/pullFrom.test.ts` · `lib/reader/__tests__/pullOnward.test.ts`
