# Theology on a computer, and Walking with Job: built

Edgar said yes to both drawings on December 27, 2026, 12:34 UTC (note 75's folder, `../../suggestions/notes/75-theology-computer/`). This is the build of them, over round 2. **Nothing here is live.** It goes up after round 2, once a fresh checker has said yes, at his typed "put it live".

| File | What |
|---|---|
| `theology.patch` | Theology from 1024 wide, and the frame both pages wear |
| `job.patch` | Job's page, its door, and the export's walk of it. It needs `theology.patch` before it |
| `saint-george.patch` | St. George on what is sent out, below |
| `round.json` | All three, over `../round-2.json` |
| `checks/` | The scripts this was measured with. The note's own stay in its folder |
| `theology-built.jpg`, `job-built.jpg` | Both pages on the website's own build, at 1440 and 390 |
| `differs.jpg` | What differs from the drawing, seen |

Laid again on December 27, 15:06 UTC, with the two mends below and round 2's last patch: all three clean, tree `7ff319c8`; round 3 over them clean too, tree `d8bce91d`, no `--recut` needed. The mends were tried on `dd125f22`, the same without that last patch. Before the mends the tree was `c3ba0520`, and the two pages were checked on `43fd1784`, the same without St. George.

## What differs from the drawing, and why

At the usual letters, on the website, Job's page is the drawing to the dot in the seven looks compared, and Theology's differs in Christ's picture alone.

| What | Why |
|---|---|
| **Christ of Sinai is a sharper file** (749 x 1463, was 392 x 766), the same photograph and the same cut | The old one was soft at a computer's size. Public domain, read on its own page; `docs/licensing/SECTION_MEDIA.md`. The old file stays: the prayers and the apps in readers' hands use it |
| **Job's icon stays as it is** | The only file on its page is the one ours was cut from. There is no larger one of the same photograph there |
| **On an iPad mini on its side, in the app, the icon is smaller** | The drawing's Continue ended 14 px behind the tab bar. It ends 34 px above it now |
| **Sizes that must fit their box do not grow with the phone's letters:** the headings, Job's name, his facts, the button, Theology's tiles. All else grows | Larger letters divided words and ran over |
| **Filipino's heading on a small computer is a little smaller, Georgian's and French's have their own measure** | The longest word ran over its column |
| **The longest word's measure is called `--word`** | The drawing called it `--letters`, which in the apps is the phone's own letter size. One would have undone the other |
| **English words on Job's page are not hyphenated** | They were, in the languages that hyphenate |

No word is new, and the design is as drawn. The heritage list's test passes: Christ is held at Sinai, in Egypt, and Job's icon, painted in northern Russia, is not on the list. Where it is held today was not looked for.

## Two mends, from the fresh checker

| What was wrong | How it stands |
|---|---|
| On a computer `/theology#go-deeper` named the phone's hidden half, so the ninth step's Next, a study's way back and the address itself led nowhere | The half that is seen has the name, and it alone (`components/theology/WideDeeper.tsx`, `lib/theology/goDeeper.ts`). Turned or resized over 1024, the name goes over |
| Without a script 40 of Job's 42 chapters could not be seen or opened | The server hides nothing: all 42 are there. A page with a script closes the parts by its first mark, before the first paint, so nothing moves (`WalkStory.tsx`, `walk.css`) |

Each has a test that is red on the code before it (`lib/theology/__tests__/wide.test.ts`; `lib/walkthroughs/__tests__/screens.test.ts` and `screensRender.test.ts`).

**Seen on the website's own build of `dd125f22`,** in Chromium: by address, by Next from the ninth step, and by the button of one who has walked all nine, at 1440 and 390; the first two at 1024 and 1023 too. All land at Go deeper. Job without a script: 42 of 42 seen at 1440 and 390, and chapter 42 opens. With one: 2 seen, layout shift 0, the page as tall before React as after, a part opens and closes with nothing moved.

**On round 3 whole (`d8bce91d`), `prove.mjs --no-build`:** nothing private, types 0, lint 0 errors, the apps in readers' hands still served, 19,666 tests pass. Its one NO is the page dates. The website was not built on that tree.

**In the apps' export** (Android, `dd125f22`): built, 81.5 MB packed of 85.0. `export-walk.mjs` sections 38, 65, 66 and 67 pass; the other eight named below, and `checks/app.mjs`, were not run again.

**What stays:** on a computer without any script, `/theology#go-deeper` opens the page at its top. The width is known only on the device.

## St. George on what is sent out

Edgar's yes, December 27, 14:05 UTC, a tap on his page. His own icon names no painter, date or home, so it stays on his page and in the app. **The Sunday letter shows his board of 1497 from Kirillo-Belozersky in its place** (`st-george-letter.jpg`, before and after).

| What | How it stands |
|---|---|
| The table | `lib/saints/sentPictures.ts`: one picture goes out as another, with the face's point. His row in `lib/saints/iconRights.ts` says so too (`sentAs`) |
| The letter | `lib/email/saintCard.ts`. Every other saint is as he was: a test holds each. By the calendar as it is, the first letter with St. George on its card is October 28, 2029 |
| A reader's card | **Nobody can make one with him today:** the app has no words of his, and no saying, council or Father's passage wears his face. So `cardFace.ts` is not touched. A test fails on the day he gets words, and says what to do |
| Not touched, for the Overseer | The website's front page shows the day's saint, and would show his own icon on April 23 (`frontFace`, `lib/marketing/frontDays.ts`) |

The letter's test is red on the old code. The card's guard was seen red with words given to him for a moment.

## What was checked

**On `c3ba0520`, St. George in:** types 0, lint 0 errors, 19,635 tests pass, nothing private. The page dates say NO, as below.

**On `43fd1784`:** `prove.mjs`: nothing private, types 0, lint 0 errors, the apps in readers' hands still served, 19,632 tests pass, the website builds. Its one NO is the page dates, below.

**In the apps' export** (Android, `43fd1784`):

- 81.5 MB packed of 85.0, with all of round 2 in it. The new Christ is 0.25 MB of that.
- `scripts/export-walk.mjs`: section 38, rewritten for the new page, passes, and so do the eleven others that open Theology or its texts (8, 20, 34, 37, 62, 65, 66, 67, 81, 84, 85).
- `checks/app.mjs`: both pages at letters 1, 1.15 and 1.3, from 360 to 1180 wide, in English and in the longest of the languages. No word divided, none out of its box, the button always clear of the tab bar.

**On the website's own build** of the tree before (`7ec15992`: the same two patches, over round 2 as it stood at 13:00):

- Every road of the note's table, on a phone and a computer, and Search. All end at Job, and Back goes where one came from.
- Contrast and `checkMock` on both pages: pass. The keyboard, no jump when a part opens, no motion when less is asked.
- 42 looks in the 21 languages: nothing cut, nothing over.
- The new tests: four fail on the drawing's code, and all pass on this.

**Larger letters in all 21 languages,** on the development server while it was being built: Job at 360, 390 and 1133, Theology at 1024, at 1 and 1.3. What they showed was mended, and what a mend touched was run again, not every language each time. The final cut was measured in the export, in the languages above.

## What was not

- **A real phone or tablet, Safari, and the iPhone's export.** Larger letters are an imitation in Chromium.
- A screen reader, and a native reader of any language.
- The website's roads, contrast and languages were not walked again on `43fd1784`: there both pages were only looked at, at 1440 and 390. What round 2 gained since is money, gifts and the list of works held in Greece and Italy, and no file of these pages.
- The website and the export were not built again with St. George in. He changes an email and no page. The letter was looked at in Chromium, not in a mail program.
- **The page dates.** `prove.mjs` says NO to them: round 2's own dates come last, and these two pages want theirs with them.
- The export was built twice: once before round 2 gained the heritage list, and once with it. A try before those stopped at once, for want of the shop's stand-in.
