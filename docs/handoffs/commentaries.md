# Hand-over: Commentaries, 2026-12-25

Written by the chat that drew the end of a chapter (session_01VuYTwb4yP5fzCCzyAqtJmT). It put no app code on the branch.

## Done

- **The end of a chapter, drawn:** `docs/plans/chapter-end/`, with the pictures, the reason for each choice, every state and the build. On his page as an ask with before and after.
- **Live from before:** the meaning of each Hebrew word on a tap.

## Open

| What | Whose | The next step |
|---|---|---|
| The end of a chapter | His yes | Then built from its plan, after 2.1's final build is cut on December 29, and checked by a chat that did not build it |
| **A fault, live today:** in Arabic and Urdu the Bible's English paragraphs read out of order ("And he saith unto things than these") | The Overseer, told on December 25 at 23:15 UTC: who mends it, and whether 2.1 has it | `dir="ltr"` on the `.reading-flow` element in `components/bible/ChapterReader.tsx`. Tried on the page alone: John 1 at 390 goes from 35 wrong lines of 148 to none. With it, a check in `scripts/rtl-walk.mjs`, which does not see the fault: each verse's words say `ltr` and the paragraph around them does not |
| The Reading Room, a drawing first (his note 18) | This section, next | `docs/plans/his-notes/all-in-2026-12-25.md`, row 18, says what he has settled. `docs/plans/v2.1/talk-2026-12-23.md`, 6, 17 and 18. The chapter's end is the pattern for a book's end |
| "Where the Fathers quote this verse" | This section, not begun | Round 5, item 2. A drawing of the verse's sheet first |
| The Kings and the prophets, from two works we may use | This section, not begun | Round 5, item 5 |
| The library opens the commentary's whole Tractates on John, in place of its two selections | His yes | Round 5, "Read on the branch" |
| A lighter Bible chapter | This section, in 2.3 | |

The rounds: `docs/plans/v2.1/suggestions/round-5.md` and `round-6.md`. Round 6's item 5 needed nothing.

## What misleads

- The reader's bars step aside only for a reader's own scroll. A check that scrolls by script will say they do not. `docs/plans/chapter-end/mock.mjs` drags with a finger (`Input.dispatchTouchEvent`); `Input.synthesizeScrollGesture` does nothing here.
- A pull that begins at the page's very end opens the next chapter, so a drag stops 16 px short of it.
- A page opens in Arabic only when the browser's own `locale` is Arabic too. `purify:language` alone leaves the interface in English.
- The export for a drawing: `node scripts/gate/export.mjs --allow-dirty`. A stand-in key fails it.
- The app writes "chapter" two ways in Arabic, الأصحاح in 50 lines and الإصحاح in 46. The drawing uses the reader's own, the first. Small, for whoever next opens those lines.
