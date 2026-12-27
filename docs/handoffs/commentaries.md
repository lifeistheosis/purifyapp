# Hand-over: Commentaries, 2026-12-27

Written by the chat that drew the Reading Room, and the chapter's end a second time (session_01VuYTweHaF7vCKPNj37giaK). **He said yes to all four drawings that night.** Nothing of it is on the website. The next chat of this section begins on December 30, once 2.1's final build is cut: until then no app code or data of ours goes on the branch.

**Since then, December 27: step 1, a chapter's own end, is built whole for the website, as a patch** (session_01VuYTwbyprkPrptCjPwMsuB): `docs/plans/v2.1/desktop/chapter-end/README.md`. Round 2's checker says yes; it waits for round 2 at his "put it live". Its last two nits are in `after.patch` beside it, to lay on when `main` is taken in after December 29. The same patch is the apps' step 1 after December 29, tried in their export. What it leaves: a History story's end (that section's, with a line and a picture he has not seen). Its finish and its way on are pieces of their own (`components/reader/ReadingFinish.tsx`, `WayOn.tsx`), so the one reader of step 2 takes them as they are.

## Done

- **The Reading Room, drawn whole, with his yes:** `docs/plans/reading-room/README.md`: one reader for every book, the room, and a book's end with his questions. The last is a yes to the design alone (below, step 7).
- **A chapter's end, drawn again without the glow and with a plainer John 2, with his yes:** `docs/plans/chapter-end/README.md`. The prayer rope and a rule end the same way.
- **The prayers' two ends go into 2.1 now:** `docs/plans/chapter-end/finish-2.1.patch`, with Updates. It was tried in a real export first; that page says how. Section 72 of the export's walk often failed for its own reason, and is mended.

## The build, in order, from December 30

The drawings are the measure. `node docs/plans/reading-room/mock.mjs` draws them from an export of the day, and each built step is held against its picture. Each README has the details under "The build".

| | The step | It is done when |
|---|---|---|
| 1 | **Built December 27, its checker said yes (above).** A chapter's own end, in the Bible (`docs/plans/chapter-end/README.md`, "The chapter, after December 29"). It stands alone, and the one reader takes it whole | The pull into the next chapter feels as it does today, tried with a finger, at Revelation's last chapter too |
| 2 | **The frame, with the Fathers' works in it.** It is taken out of `components/bible/ChapterScreen.tsx` as a piece of its own: the left column, the text, an empty right column, the bars, the settings, the kept place, and step 1. `components/saints/WritingReader.tsx` moves into it. The Bible is not touched yet | A Father's first line stands at 196 px on a phone at 390, and at 237 on a computer at 1440. Listening, notes, marks, copying and the kept place work as before |
| 3 | **The five cards,** a person first, with the switch that turns the lines off. `segmentNames` (`lib/saints/nameLinks.ts`) finds the names already, and the card takes the place of today's link. Then a word, a verse, a place, a council | No name opens a saint the text does not mean: the short names stand in one list, made by one chat and read by another with the book open, and one in doubt wears no line. A card's words are fetched, so no page grows |
| 4 | **The councils, theology and history,** one at a time | Each has the frame and the cards, and no address has changed |
| 5 | **The Bible, last:** its tools in the left column on a computer, and the fine lines. With it the red number that takes touches meant for the words beside it (`docs/plans/v2.1/arabic-bible/README.md`, "Found on the way", 1) | On a phone it looks as it does today but for the lines. On a computer John 1 begins at 342 px |
| 6 | **The room.** The two new pages first, `/reading/themes` and `/reading/traditions`; only then do their rows leave the room | No book is lost on the way, and the room is 2,827 px long at 390 |
| 7 | **A book's end.** The finish and "More like this" first, which touch no data. Then each of the 111 works is marked with its language. Then the first question, and last the four others with the month | The table for the answers, the line on the privacy page, and the month: **each at his own yes, typed in the chat that does it.** The month is never announced |

- **1 to 5 go one after another,** since they touch the same files. 6 touches none of them and may go beside them. 7 needs 1 and 2.
- **Each step stands alone on the branch,** so one can be taken back without the others, and each is checked by a chat that did not build it.
- **The biggest risk is step 3,** the wrong saint under a name. The next is step 5, since the Bible is where a change would be felt most.
- **To show him when it is built:** "Read his life" opens the life in the same column. His word was "who the saint is on the right, their life, etc."; the rest is our reading of it.

## Also open

| What | Whose | The next step |
|---|---|---|
| The Bible's English in Arabic and Urdu, for the website | The small push's checker, then his "put it live" in the Overseer's chat | `docs/plans/v2.1/push-2026-12-26/README.md`, row 4. It is in 2.1 already |
| "Where the Fathers quote this verse" | This section, not begun | Round 5, item 2. A drawing first: it may stand in a verse's card |
| The Kings and the prophets, from two works we may use | This section, not begun | Round 5, item 5 |
| The library opens the commentary's whole Tractates on John, in place of its two selections | His yes | Round 5, "Read on the branch" |
| A lighter Bible chapter | This section, in 2.3 | With step 5 |

The rounds: `docs/plans/v2.1/suggestions/round-5.md` and `round-6.md`.

## Found on the way, for Updates

- **In Arabic and Urdu an empty search field's word stands at the far left,** away from its icon at the right: `components/search/SearchField.tsx:84` says `dir="auto"`, and an empty field has no letter to read a direction from.
- **On a small phone the empty space beside the prayer rope's controls takes no tap:** the box round them answers for it (`components/prayers/PrayerRope.tsx:209`).
- **`checkMock` waits 3 seconds on each palette where a picture moves with the scroll,** since that movement never ends (`scripts/mock-check.mjs`, "arriving"). `hold` in `docs/plans/reading-room/kit.mjs` leaves such movements out for its own.

## What misleads

- **Nothing under the reader's finger comes up by colour.** A colour that fades is painted on every frame and made the pull into the next chapter slower. Opacity costs nothing.
- **An app's page has no footer under it, the website's has.** What stands under the last verse is also the room the kept place needs, on a tall tablet most of all (`app/globals.css`, "A chapter's room").
- **A drawing needs an export cut after the last app code on the branch:** `node scripts/gate/export.mjs --allow-dirty`, under three minutes. A stand-in key fails it. The walks want `PW_CHROMIUM=/opt/pw-browsers/chromium`.
- **To try a patch in the real app without touching the branch:** `git worktree add --detach <folder> HEAD`, then `cp -al node_modules <folder>/` (quick, and it takes no space), the patch, and the export there.
- **The kit of the drawings:** run the room's checks two at a time, never four. A rule asks "Pray with chant?" as it opens, and a drawing answers "Not now" before it reads on.
- **A direction comes from the words, never from the reader.** A piece that says `dir="ltr"` still stands in its block's order where two pieces share a line. A `::after` placed with start and end goes by its own direction. A canvas takes the page's until it is told. `scripts/rtl-walk.mjs` reads the first; nothing on a page can show the last, so look at the picture.
- `document.elementFromPoint` does not say who answers a finger: Chrome gives a near touch to a button. Listen for the touch itself.
- The reader's bars step aside only for a reader's own scroll, so a check drags with a finger (`Input.dispatchTouchEvent`). `Input.synthesizeScrollGesture` does nothing here. A pull that begins at the page's very end opens the next chapter, so a drag stops 16 px short of it.
- **The app's language in a test:** in the export, `CapacitorStorage.purify_locale` in the browser's storage, with the app's user agent. On the website, the cookie `purify_locale`.
- The app writes "chapter" two ways in Arabic, الأصحاح in 50 lines and الإصحاح in 46. The drawings use the reader's own, the first.
- **Read the messages between steps** (`ReadNotifications`): nothing says that one has come.
