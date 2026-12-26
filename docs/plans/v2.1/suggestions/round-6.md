# Suggestions, round 6: the reader (2026-12-18)

His ask, relayed by the overseer: "The reader: one of the best reading experiences, smooth and clean, so people love reading on Purify." Walked on purifyapp.net at 390 px with real taps, John 1 in the KJV, as a new reader. Stills in `round-6/`.

What is already good: the type (a calm serif, a generous line), the Fathers one tap from a verse, Listen, the chapter's own bar, Keep scrolling into the next chapter, the paragraph setting, sixteen reading modes. So this round is about the first screen, the flow and the end, not a rebuild. Ranked:

## 1. Scripture on the first screen

- **Where:** any chapter (still `round-6/1-first-screen.jpg`).
- **Now:** verse 1 starts halfway down the phone (418 of 844 px). Above it: the book, the chapter, the translation, a rule, "Before you read", and a three-line note on red verse numbers, shown on every chapter.
- **Change:** the note on the Fathers is shown once, on the first chapter a reader opens, then never again (the red dot explains itself after one tap). "Before you read" becomes one quiet line under the title rather than a box. Verse 1 rises to about a quarter of the way down.
- **Why:** a reader opens the Bible to read it; the words of the Gospel should be what they see first.
- Small · easy · safe.

## 2. Paragraphs by default for the books told as stories

- **Now:** every verse starts a new line, like a list. The setting to run the verses as paragraphs exists (`lib/reader/readingFlow.ts`), and is off unless a reader finds it.
- **Change:** for a reader who has never chosen, the Gospels, Acts, the Epistles and the histories run as paragraphs, with the verse numbers small in the line, as a printed Bible does; the Psalms, Proverbs and the prophets' poetry keep their lines. The setting stays, and a reader's own choice is kept.
- **Why:** a page of paragraphs reads as a book, not as a list; it is the single biggest change to how reading feels.
- Small · easy · some risk: readers who never touched the setting see their Bible change, so it is named in the update's notes.

## 3. A chapter's end as a moment

- **Where:** the end of a chapter (still `round-6/2-chapter-end.jpg`).
- **Now:** the last verse, a rule, then a card "Continue reading · John 2 · Next chapter", and "v 51 of 51" under it, while the bar below also offers John 2. Nothing marks that the chapter was read (his rule, "A finish is a moment of its own"), and John 2 is offered three times.
- **Change:** after the last verse, a quiet finish in the house's motion: the chapter's name, "read", and the next chapter's first line as the one door onward. "Next chapter" under "John 2" goes. No bounce, no light rays; reduced motion stays still. Drawn for his yes before it is built.
- **Why:** finishing is the reward that brings a reader back tomorrow.
- Medium · medium · safe.
- **Drawn 2026-12-25, and again on 2026-12-26** at his word (no glow, a plainer John 2), waiting for his yes: `docs/plans/chapter-end/`.

## 4. Say whose words they are before the reader reads them

- **Where:** a verse's Fathers sheet (tap a red verse number).
- **Now:** under the Father's name comes our plain-words summary, and the line "A quick summary of his words" comes after it, so a reader reads our sentence before learning it is ours, not his.
- **Change:** the line moves above the summary. Nothing else changes (his design of 2026-11-29, `docs/plans/v2.0/commentary-brief.md`).
- **Why:** honesty about who is speaking, which is what the Fathers' words in Purify rest on.
- Small · easy · safe.

## 5. The bars step aside while reading

- **Now:** on a phone the back, ··· and menu circles at the top, and the chapter's bar at the foot, stay over the text the whole way down (still 2: the circles sit on "I saw thee").
- **Change:** scrolling down, both slide away at the house's speed; a small scroll up, or a tap on the page, brings them back.
- **Why:** nothing but the text while reading, which is what "clean" means on a phone.
- Small to medium · medium · some risk (a reader must always find the way back: a scroll up brings the bars, tested on a real phone).

## His answers

**2026-12-18, relayed by the overseer:** yes to all of round 6. Rounds 5 and 6 go to a new Commentaries chat, which owns the Bible.

## Item 5, read again (2026-12-20, the Commentaries chat)

Already built, since 1.8: `lib/ui/scrollAway.ts`, mounted by the chapter (`components/bible/ChapterScreen.tsx`). Walked at 390 px on the branch and on purifyapp.net with a finger's scroll: down John 1, the top bar's buttons and the chapter's bar leave (`body[data-reader-away]`); a scroll up of a few lines brings them back, and they always stand at the chapter's top. A scroll the page makes by itself leaves them where they are, on purpose (a verse landed on, a place given back, the reading kept in view), which is likely why this round's walk, scrolled by script, saw them stay. Nothing to build. Round 12 item 20 (the rest of the app, the Updates chat) reuses the same hook.
