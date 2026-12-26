# The Bible's English in Arabic and Urdu

Found on 2026-12-25 while drawing the end of a chapter. Broken today on the live site and in both 2.0 apps. Mended on the branch for 2.1, and for the website alone in `for-main.patch`, made on `c7999b53c`: row 4 of the small push (`../push-2026-12-26/README.md`).

![John 1:47 to 51 with Purify in Arabic, before and after](before-after.jpg)

## What a reader saw

With Purify in Arabic or Urdu the Bible stays in English, run as paragraphs, so two verses share a line. The two stood in the wrong order: "Nathanael tree, I saw thee." for "tree, I saw thee. Nathanael". On a phone 35 of John 1's 148 lines were so.

## Why

The way words run must come from their own language, never from the reader's. Each verse said it runs left to right. The block that holds the lines did not, and that block sets the order of what shares a line. The same confusion stood in four more places.

## What changed

| Where | In Arabic and Urdu, before | Now |
|---|---|---|
| The lines of a chapter (`ChapterReader.tsx`) | Two verses on one line stood in the wrong order | The block says its own direction |
| A held verse's window (`VerseFocus.tsx`, `DownloadedVerse.tsx`) | The full stop stood at the front of the last line | The words say the language and direction of the Bible they are from |
| The picture made of a verse or a quote (`lib/share/drawVerseCard.ts`) | The same, in what a reader saves and sends | Each run of words goes by its own first letter |
| A Greek word's English meaning (`WordPopover.tsx`) | The same | It says it is English |
| The touch square of a verse's red number (`VerseRow.tsx`, `DownloadedVerse.tsx`, `app/globals.css`) | It lay over the verse's first words | It leans away from them, as in English |
| The keyboard's door and the computer's right-click menu (`VerseRow.tsx`, `VerseContextMenu.tsx`) | Right already | They say the reader's direction, now that the block round them says the English's |

A Bible in Arabic runs right to left whatever language Purify is in, its held verse and its picture too. A reader in any language but Arabic and Urdu sees one thing change: an Arabic Bible's held verse and picture, which had the opposite fault.

On the branch alone, `scripts/rtl-walk.mjs` now reads the lines themselves. Before, it read block by block and could not see the fault.

## Checked

By the chat that built it, so a fresh one still looks (`docs/OPERATIONS.md`, "A builder and a checker").

| | On the branch, the apps' export | On `main` with the patch, the built website |
|---|---|---|
| The lines | The walk: 21 chapters of every kind, none out of order in Arabic or Urdu | John 1, Psalm 23, Genesis 1, two chapters of the World English Bible, and two passages taken together, at 390 or 1440 wide: no line differs from the English reader's |
| An Arabic Bible | | Right to left in Purify in Arabic, Urdu and English, its held verse and picture too |
| By touch | A hold, a double tap and its undoing at 390, 800 and 1032. A finger on each of John 1's 1,004 words is answered in Arabic as in English | The right-click menu, the keyboard's door, a held verse |
| Every window a verse opens | 15 in Arabic and 15 in Urdu | |
| `checkMock` with pixels, every palette and look | The chapter and the held verse at 390, 800 and 1032; a Greek word's card, a verse's picture and the keyboard's door on a phone and wider. In Arabic and Urdu. Nothing fails | |
| Code | Types, lint, the website's build, 18,606 tests | Types, lint, the website's build, 18,176 tests. One fails, `androidOptimization.test.ts`, and fails on `main` as it is: it wants a file the Android build writes |
| Without the mend | | 13 of the 44 tests in the three files fail |

The four patches of the small push go on in their order. When 2.1's branch takes `main` in after them, this one meets no conflict. The wall's does, in `lib/errors/staleReload.ts` and its test, where the branch's own version is the fuller one.

Not checked: a real phone, and Safari.

## To look at it

- The website's language is the cookie `purify_locale` (`ar`, `ur`). An Arabic Bible is `purify.bible.download` = `ar-van-dyck` in the browser's storage.
- Touch a word that stands clear of any red number. Beside one, the number takes the touch, in English too: the first point below.

## Found on the way, not mended here

1. **In every language, a red number takes touches meant for the words beside it.** Its 44 px square reaches over them, and Chrome gives a near touch to a button. On a phone 60 of John 1's 1,004 words answer for the next verse: hold "life" in verse 4 and verse 5 opens. This section's, after December 29.
2. **The gate would stop on December 29** at section 59: `scripts/export-walk.mjs` looks on What's New in German for "Versionshinweise", a heading 2.1's page no longer has.
3. **More English that does not say so, in Arabic and Urdu:** the two gift pages, a shelf's name on Chants, a line on the Theology page of Baptism, and names that stand away from the start of their row, on History's apostolic succession and on Parishes. `node scripts/rtl-walk.mjs out` names each. Read in the code and not seen: a gathered line on Today (`FlorilegiumLineCard.tsx`), and `LicensedChapterReader.tsx`, which no reader meets today.
