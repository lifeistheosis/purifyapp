# The end of a chapter

**Where it stands:** drawn on 2026-12-25, waiting for his yes. Nothing is built, and no app code goes on the branch before 2.1's final build is cut on December 29.

The direction has his yes already (`docs/plans/v2.1/suggestions/round-6.md`, item 3): "after the last verse, a quiet finish in the house's motion: the chapter's name, "read", and the next chapter's first line as the one door onward."

## What is weak today

Nothing says the chapter is finished. John 2 is offered twice, first in a card and again at the foot, among a stack of boxes, and then half a screen of nothing.

| Now | Drawn |
|---|---|
| ![Now](img/before.jpg) | ![Drawn](img/after.jpg) |

The same place in the app, John 1 at 390 wide, reached by a finger. Also: at rest at the very end (`img/after-rest.jpg`), in Arabic (`img/after-ar.jpg`), on a computer (`img/before-1440.jpg`, `img/after-1440.jpg`), and three harder ends side by side (`img/other-chapters.jpg`): a long first verse, a long name, and the Bible's last chapter.

## Each choice

| The choice | Why | What it does for the reader |
|---|---|---|
| Purify's cross, lit in a soft pool of light | It is the end he chose for the prayer rope ("replace the candle with our logo", 2026-12-19), piece for piece, so it is a finish he has already seen and said yes to | The end is shown, not guessed |
| "John 1", and "Chapter read" under it, in the middle | A chapter opens with its name and one quiet line, so it closes the same way. "Read" alone looks like a button in English; a lesson's end already says "Lesson read" | They know what they have finished |
| One door: the next chapter's first line, on the app's raised card | It is the only thing raised, because it is the only thing to act on | They are in John 2 before they tap |
| The verse in the reader's own type, the names in the app's sans | "Two fonts, two jobs", his yes of 2026-12-23: serif when the Church speaks, sans when Purify speaks | It looks as it will on the next page |
| The chevron beside the small name, not beside the verse | The verse gets the card's whole width. John 2's fits whole; a longer one stops at its third line, as two in three do | More Scripture, less furniture |
| "Continue reading", "Next chapter", the second John 2 and its empty half screen go | Each thing once on a screen | The whole end fits on one screen (390 by 844) |
| "Previous chapter" and the row of books go | The bar's arrow goes back, the title opens the books, and a computer has both in its list | One way on, nothing to choose between |
| Community's row and the sources stay, under the door | His yes of 2026-12-14: the chapter ends on Scripture, and the conversation is one tap away | Nothing they use is lost |

**The risk:** a reader used to the "Previous chapter" card looks for it at first. A small scroll up brings the bar back, and its arrow goes there.

## How it moves

- As the reader comes to it, the light grows to rest behind the cross and the two lines settle, once. These are the rope's end's own moves (1.4 and 0.7 seconds). No bounce, no rays, nothing loops.
- The door stands there from the first moment. It never waits for the light.
- A tap opens the next chapter with the page turn it has today.
- Pulling on past the end still opens it, as now, and the door answers the pull: it brightens while it is held, under half a second, then opens. The bobbing arrow goes.
- With less motion asked for, everything simply stands.

## Every state

- **The last chapter of a book:** the door is the next book's first. Luke 24 leads to John 1.
- **Revelation 22:** the light, the name, and no door.
- **A plan's day:** its own bar holds the way on, so the door steps aside.
- **The day's readings:** none of this shows. A reading is often part of a chapter, so "Chapter read" would not be true, and its own bar ends it.
- **A downloaded Bible:** the first line in that Bible when the chapter is at hand, else the name alone.
- **A licensed translation, on the website:** the name alone.
- **"Keep scrolling" turned off:** the door opens by a tap only.
- **The first time:** one quiet line under the door says that the next chapter opens when you keep scrolling (the app's own line, `bible.keepScrolling.hint`). Once it has carried the reader on, it goes, like the note on the Fathers in round 6, item 1.
- **Light, and the Plus looks:** no pool, as at the rope's end. The cross stands in the page's own ink.

## The build, after his yes and after the 29th

Middling in size. The risk is the pull onward: it has to feel exactly as it does today, so it is tested hardest.

1. One piece in place of `ChapterPager` and `KeepScrolling` in `components/bible/ChapterScreen.tsx`. The rules of the pull (`lib/reader/pullOnward.ts`) stay untouched. It stands alone, so the one reader of 2.3 takes it whole.
2. The first line comes with the page, read at build beside the chapter itself (`app/(app)/bible/[book]/[chapter]/page.tsx`), cut at a word near 200 letters: 121 bytes a chapter, a third of a megabyte over the whole app.
3. The lit cross becomes a shared piece, since the rope and the chapter both wear it.
4. One new line, "Chapter read", in the 21 languages, each made as the app's "Lesson read" is (below).
5. The running line "v 51 of 51" goes quiet once the end is on the screen.
6. Tests and walks that name the old pieces: `touchTargets`, `fillsFromStart`, `pullOnward`, `rootFrame`, `dayFrame`, `scripts/export-walk.mjs`, `scripts/first-open.mjs`.
7. On the website a search engine still finds every link the old end held: the list beside the text and the bar carry them in the page (read on purifyapp.net's John 1).
8. While there: Community's row says the chapter's name in English in every language (see `img/after-ar.jpg`). It takes the reader's own.
9. A History story's end uses the same piece (round 8, item 3).

"Chapter read": ar تمت قراءة الأصحاح · bg Главата е прочетена · de Kapitel gelesen · el Το κεφάλαιο διαβάστηκε · es Capítulo leído · fil Nabasa na ang kabanata · fr Chapitre lu · hu Fejezet elolvasva · id Pasal sudah dibaca · it Capitolo letto · ka თავი წაკითხულია · ne अध्याय पढियो · pl Rozdział przeczytany · pt Capítulo lido · ro Capitol citit · ru Глава прочитана · sr Глава прочитана · tr Bölüm okundu · uk Розділ прочитано · ur باب پڑھ لیا گیا

## Checked

`node docs/plans/chapter-end/mock.mjs` draws it again from the app's export, and `--check` holds it to `checkMock`. On all 22 palettes and looks it passes with nothing left unmeasured: phones at 390 in English and Arabic, 360 in Arabic and 412 in English, and a computer at 1440. Nothing runs past the side.

By eye: the end is drawn on the app's own page, and its cross, card and chevron are the app's; only their arrangement and one line are new. The icons are the app's. Plus is not mentioned. The verse is John 2:1 from the app's own Bible, whole, and no other words were written for the picture.

**Not checked:** the movement (it is described, not filmed), a tablet, a real phone, a downloaded Bible.

In `img/after-ar.jpg` the English verses over the new end read out of order. That is the app's own fault in Arabic and Urdu, not the drawing's: `docs/handoffs/commentaries.md`.
