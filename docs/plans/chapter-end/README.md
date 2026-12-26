# The end of a chapter, and the finish every end wears

**Where it stands:** drawn again on 2026-12-26 at his word, and he said yes that night (02:37 UTC, on his page). It covers three ends: a chapter's, the prayer rope's, and a rule's (morning and evening prayers). The last two are in 2.1, on the branch since December 26 (`8a7bc1a5`, from `finish-2.1.patch`). The chapter's is built after December 29.

**His words,** on his page, of the first drawing: "i dont like that glow/highlight design as previously mentioned. lets use a better design direction for that. but the john 2 should look more minimal." His first wording added: "but yes it looks nice in regards to everything else". So the order, the name and "Chapter read" stay; the light behind the cross and the box round John 2 go. The first drawing is kept: `kept/2026-12-25-lit-cross.jpg`.

The direction had his yes before (`docs/plans/v2.1/suggestions/round-6.md`, item 3): "after the last verse, a quiet finish in the house's motion: the chapter's name, "read", and the next chapter's first line as the one door onward."

## What it looks like

| | Now | Drawn |
|---|---|---|
| A chapter's end | ![Now](img/before.jpg) | ![Drawn](img/after.jpg) |
| The prayer rope's end | ![Now](img/rope-before.jpg) | ![Drawn](img/rope-after.jpg) |
| A rule's end | ![Now](img/rule-before.jpg) | ![Drawn](img/rule-after.jpg) |

Each is the app's own page at 390 wide, reached as a reader reaches it. Also: a chapter at rest at the very end (`img/after-rest.jpg`), in Arabic (`img/after-ar.jpg`), on a computer (`img/before-1440.jpg`, `img/after-1440.jpg`), and three harder ends side by side (`img/other-chapters.jpg`): the next book, a long name, and the Bible's last chapter. `img/both-before.jpg` and `img/both-after.jpg` are what his page shows.

## The finish

A chapter opens with its name and a short line drawn out from the middle. It closes with the same line, drawn again, and this time it becomes our cross:

![The finish as it comes, at five moments of one second and a half](img/moment.jpg)

| The choice | Why | What it does for the reader |
|---|---|---|
| The opening's own line becomes the cross | It is a move the app already makes, so the end belongs to the beginning. No new effect to learn or to tire of | The chapter is felt to close |
| The cross small and sharp, in the page's own ink, with nothing behind it | His word. A printed book ends the same way, with a small mark | The end is seen in one look, and nothing glows |
| The same finish on the prayer rope, where the last knot was held | It wore the same pool of light. One finish, so he settles it once | An end looks like an end everywhere |
| A rule keeps its candle, drawn up from the line it stands on | His pick of 2026-10-28; only the light behind it goes | Prayer's end stays prayer's |
| As a rule ends, the soft light the prayers are read by goes out | Else it would still stand behind the candle. While a reader prays, that light stays: it is his pick of 2026-10-27, and it is his to keep or drop | Nothing is left glowing at the end |

About one second in all: the line, the post up and down from it, the two short bars, then the name rises and the quiet line comes. It happens once, as the reader comes to it. No bounce, nothing loops, and with less motion asked for it is simply there. The stylesheet: `finish.css`.

## A chapter's end, the rest

| The choice | Why | What it does for the reader |
|---|---|---|
| "John 1", and "Chapter read" under it | A chapter opens with its name and one quiet line, so it closes the same way. "Read" alone looks like a button in English; a lesson's end already says "Lesson read" | They know what they have finished |
| John 2 without a box: its name, its chevron, one quiet line of its first words | "more minimal". It is the row the app already uses for a place to go (Community's row, under it), one size larger, so it leads | One way on, easy to see, and most of the screen is air |
| The words in the reader's own type, ending at a whole word | Serif when the Church speaks, sans when Purify speaks (his yes of 2026-12-23). A word of Scripture is never cut in half | They are in John 2 before they tap |
| "Continue reading", "Next chapter", the second John 2 and its empty half screen go | Each thing once on a screen | The whole end fits on one screen |
| "Previous chapter" and the row of books go | The bar's arrow goes back, the title opens the books, and a computer has both in its list | Nothing to choose between |
| Community's row and the sources stay, under it | His yes of 2026-12-14: the chapter ends on Scripture, and the conversation is one tap away | Nothing they use is lost |

**The risk:** a reader used to the "Previous chapter" card looks for it at first. A small scroll up brings the bar back, and its arrow goes there.

**The way on:** a tap opens the next chapter with the page turn it has today. Pulling on past the end still opens it, as now: its quiet line comes up to full ink while it is held, under half a second, then the chapter opens. The bobbing arrow goes.

## Every state

- **The last chapter of a book:** the way on is the next book's first. Luke 24 leads to John 1.
- **Revelation 22:** the finish, and no way on.
- **A plan's day:** its own bar holds the way on, so the row steps aside.
- **The day's readings:** none of this shows. A reading is often part of a chapter, so "Chapter read" would not be true, and its own bar ends it.
- **A downloaded Bible:** the first words in that Bible when the chapter is at hand, else the name alone.
- **A licensed translation, on the website:** the name alone.
- **"Keep scrolling" turned off:** the row opens by a tap only.
- **The first time:** one quiet line under the row says that the next chapter opens when you keep scrolling (the app's own line, `bible.keepScrolling.hint`). Once it has carried the reader on, it goes.
- **Light, and the Plus looks:** the same mark in the page's own ink. There is no pool to take away any more.
- **A rule already prayed today and opened again:** its end stands at rest, as now, and the page is read without the soft light until "Pray again".

## The build

**For 2.1, at his yes of December 26 (Updates):** `git apply docs/plans/chapter-end/finish-2.1.patch`. Small and safe: the pool leaves `RopeEndLamp` and `RuleEnd`, `finish.css` takes its place in `app/globals.css`, and two tests are written for it.

Tried that night in a copy of the branch (d3311b8a) with the patch in: typecheck 0 errors, lint clean, all 2,068 tests in `lib/ui`, `lib/prayers` and `components`, and an app export. In that export the rope's and a rule's end are the pictures here to the pixel, and pass `checkMock` with pixels on all 22 palettes and looks, at 390 in English and 360 in Arabic. Section 72 of `scripts/export-walk.mjs` passes too. It used to look for the finish at one instant, and came too late as often as not, with the patch or without it. Now the page writes the answer down as it comes, and the walk fails when the end answers never, or twice (tried on a copy broken on purpose). Not run: the website's build, and the whole unit suite.

**The chapter, after December 29.** Middling in size. The risk is the pull onward: it has to feel exactly as it does today, so it is tested hardest.

1. One piece in place of `ChapterPager` and `KeepScrolling` in `components/bible/ChapterScreen.tsx`. The rules of the pull (`lib/reader/pullOnward.ts`) stay untouched. It stands alone, so the one reader of 2.3 takes it whole.
2. The first words come with the page, read at build beside the chapter itself (`app/(app)/bible/[book]/[chapter]/page.tsx`), cut at a word near 120 letters. Each word stands in a box of its own, so the line's "…" never cuts one (`wayOn` in `../reading-room/kit.mjs`).
3. One new line, "Chapter read", in the 21 languages, each made as the app's "Lesson read" is (below).
4. The running line "v 51 of 51" goes quiet once the end is on the screen.
5. Tests and walks that name the old pieces: `touchTargets`, `fillsFromStart`, `pullOnward`, `rootFrame`, `dayFrame`, `scripts/export-walk.mjs`, `scripts/first-open.mjs`.
6. On the website a search engine still finds every link the old end held: the list beside the text and the bar carry them in the page (read on purifyapp.net's John 1).
7. While there: Community's row says the chapter's name in English in every language (see `img/after-ar.jpg`). It takes the reader's own.
8. A History story's end uses the same finish (round 8, item 3).

"Chapter read": ar تمت قراءة الأصحاح · bg Главата е прочетена · de Kapitel gelesen · el Το κεφάλαιο διαβάστηκε · es Capítulo leído · fil Nabasa na ang kabanata · fr Chapitre lu · hu Fejezet elolvasva · id Pasal sudah dibaca · it Capitolo letto · ka თავი წაკითხულია · ne अध्याय पढियो · pl Rozdział przeczytany · pt Capítulo lido · ro Capitol citit · ru Глава прочитана · sr Глава прочитана · tr Bölüm okundu · uk Розділ прочитано · ur باب پڑھ لیا گیا

## Checked

`node docs/plans/chapter-end/mock.mjs` draws it all again from the app's export (cut at cf05cd92, with the one top bar), and `--check` holds it to `checkMock` with pixels. It passes on all 22 palettes and looks: a chapter on phones at 390 in English and Arabic, 360 in Arabic and 412 in English, and on a computer at 1440; the rope's and a rule's end on phones at 390 in English and 360 in Arabic. Nothing runs past the side. Every picture was looked at.

By eye: each end is drawn on the app's own page, with the app's cross, candle and chevron; only the finish and the way on are new. Plus is not mentioned. The verses are the app's own Bible, word for word, and no words were written for the picture.

**Not checked:** the movement on a real phone (its frames were looked at one by one, not filmed), a tablet, the rope Up close, a downloaded Bible.
