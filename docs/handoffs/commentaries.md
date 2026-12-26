# Hand-over: Commentaries, 2026-12-26

Written by the chat that drew the end of a chapter and mended the Bible's English in Arabic and Urdu (session_01VuYTwb4yP5fzCCzyAqtJmT). Nothing went to the website.

## Done

- **The Bible's English in Arabic and Urdu, mended for 2.1:** the commit "The Bible's English stands in the right order in Arabic and Urdu". What a reader saw, the five places it stood in, and every check: `docs/plans/v2.1/arabic-bible/`. The same for `main` alone, `for-main.patch` there, is row 4 of the small push of December 26.
- **The end of a chapter, drawn:** `docs/plans/chapter-end/`, with the pictures, the reason for each choice, every state and the build. On his page as an ask with before and after.
- **Live from before:** the meaning of each Hebrew word on a tap.

## Open

| What | Whose | The next step |
|---|---|---|
| The mend, on the branch and for `main` | A fresh checker, then his yes | The checker's list: `docs/plans/v2.1/push-2026-12-26/README.md`. He says "put it live" in the Overseer's chat |
| The end of a chapter | His yes | Then built from its plan, after 2.1's final build is cut on December 29, and checked by a chat that did not build it |
| The Reading Room, a drawing first (his note 18) | This section, next | `docs/plans/his-notes/all-in-2026-12-25.md`, row 18, says what he has settled. `docs/plans/v2.1/talk-2026-12-23.md`, 6, 17 and 18. The chapter's end is the pattern for a book's end |
| A red number takes touches meant for the words beside it, in every language, live today | This section, after December 29 | `docs/plans/v2.1/arabic-bible/README.md`, "Found on the way", 1. A chapter's reader and the red number are drawn again in the Reading Room, so mend it there or before it |
| "Where the Fathers quote this verse" | This section, not begun | Round 5, item 2. A drawing of the verse's sheet first |
| The Kings and the prophets, from two works we may use | This section, not begun | Round 5, item 5 |
| The library opens the commentary's whole Tractates on John, in place of its two selections | His yes | Round 5, "Read on the branch" |
| A lighter Bible chapter | This section, in 2.3 | |

The rounds: `docs/plans/v2.1/suggestions/round-5.md` and `round-6.md`. Round 6's item 5 needed nothing.

## What misleads

- **A direction comes from the words, never from the reader.** A piece that says `dir="ltr"` still stands in its block's order where two pieces share a line. A `::after` placed with start and end goes by its own direction. A canvas takes the page's until it is told. `scripts/rtl-walk.mjs` reads the first; nothing on a page can show the last, so look at the picture.
- `document.elementFromPoint` does not say who answers a finger: Chrome gives a near touch to a button. Listen for the touch itself.
- The reader's bars step aside only for a reader's own scroll. A check that scrolls by script will say they do not. `docs/plans/chapter-end/mock.mjs` drags with a finger (`Input.dispatchTouchEvent`); `Input.synthesizeScrollGesture` does nothing here.
- A pull that begins at the page's very end opens the next chapter, so a drag stops 16 px short of it.
- **The app's language in a test:** in the export, `CapacitorStorage.purify_locale` in the browser's storage, with the app's user agent. On the website, the cookie `purify_locale`.
- The export for a drawing: `node scripts/gate/export.mjs --allow-dirty`. A stand-in key fails it. The walks want `PW_CHROMIUM=/opt/pw-browsers/chromium`.
- The app writes "chapter" two ways in Arabic, الأصحاح in 50 lines and الإصحاح in 46. The drawing uses the reader's own, the first. Small, for whoever next opens those lines.
