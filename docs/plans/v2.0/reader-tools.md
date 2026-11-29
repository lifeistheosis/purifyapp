# The reader's tools without pills (2.0, his yes of 2026-11-29)

His word, 2026-11-29, after the pills on Wisdom 2 were set on one line: "also im thinking of trying a new design rather than pills we should redo the buttons and the outline or design."

Picture: `reader-tools.jpg`, the real page from the dev server at 1489 wide: Wisdom 2 (no rail), John 1, and John 1 with Interlinear on and the pointer on Reader.

## What it is, and why each choice

- **No outline and no capsule.** Each control is its words and its icon on the page's own ground. The row reads as one quiet line under the header, not a row of floating buttons (his rule on floating pills, 2026-11-10).
- **A soft fill under the pointer.** Square-cornered (10 pixels), paper at 8%: the control shows itself when it is about to be used, and stays out of the way while reading.
- **On is white.** A toggle that is on (Interlinear, Focus, Ambience while it plays) takes the house's white with dark words, as a chosen tab and the chosen chapter already do. The old "on" was gold.
- **Nothing else moves.** The same controls in the same order, the same 40 pixel height with a 44 pixel touch box, the same type and icons from `components/ui/icons`. Pickers still end in their chevron, and the wheels stay.
- **One change, every place.** All the reader's controls are drawn by one style (`components/bible/ReaderPill.tsx`): the Bible's toolbar on a computer, and Listen in the reading room on a computer. Phones keep their round buttons.
- **Checked:** checkMock passes on both toolbars on all five palettes (contrast, 44 pixel targets, no gold, no stripes). The reader, listen, UI and player tests pass (2,655).

## Each thing once (his rule of 2026-11-22)

What the top of a chapter shows, and where:

- the Bible: the toolbar's picker, once;
- the book's name: the toolbar's picker, the page's title, and the chapter list's head at the left: three times;
- the chapter: the title and the chapter list: twice;
- Save, Listen, Ambience, Reader, Interlinear, Focus, the search: once each.

The book standing three times is older than this change, and is his to rule on. The picker holds the book wheel he asked for (2026-11-29), so it is not taken away here.

## His answers

- "yes" (the look), and "yes to all recommended fixes": the search under the row takes the same corners (`[data-reader-chrome] .search-door`, app/globals.css). The other pages' searches keep their capsule.
- `lib/bible/__tests__/readerTools.test.ts` holds the look: no outline, no capsule, white when on, never gold, and the search's corners.

## Still open

- The saints' works reader draws its own toolbar and keeps its look until he says.
