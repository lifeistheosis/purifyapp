# Theology on a computer, and Walking with Job: built

Edgar said yes to both drawings on December 27, 2026, 12:34 UTC (note 75's folder, `../../suggestions/notes/75-theology-computer/`). This is the build of them, over round 2. **Nothing here is live.** It goes up after round 2, once a fresh checker has said yes, at his typed "put it live".

| File | What |
|---|---|
| `theology.patch` | Theology from 1024 wide, and the frame both pages wear |
| `job.patch` | Job's page, its door, and the export's walk of it. It needs `theology.patch` before it |
| `round.json` | Both, over `../round-2.json` |
| `checks/` | The scripts this was measured with. The note's own stay in its folder |
| `theology-built.jpg`, `job-built.jpg` | Both pages on the website's own build, at 1440 and 390 |
| `differs.jpg` | What differs from the drawing, seen |

Laid on December 27, 13:44 UTC: both clean, tree `43fd1784`.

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

## What was checked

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
- **The page dates.** `prove.mjs` says NO to them: round 2's own dates come last, and these two pages want theirs with them.
- The export was built twice: once before round 2 gained the heritage list, and once with it. A try before those stopped at once, for want of the shop's stand-in.
