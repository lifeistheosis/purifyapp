# The reader's wheels on a computer (2.0)

His word, 2026-11-29: "allow a scroller effect (similar to the century scroller corner hiding animation on mobile but lets make it vertical scroller effect on desktop when the user scrolls on the books or translation or chapter # (so yes when they scroll while hovers on "chapter #"".

His yes, 2026-11-29, on this page and its picture: "yes thats good". To the website with the next push; the apps with the 2.0 batch. Picture: `reader-wheels.jpg` (Genesis at 1280: the chapter, the book's pill, the translation's pill, each mid-turn).

## What it does, and why

| Choice | Why | What it does for the reader |
| --- | --- | --- |
| The pointer rests on "Chapter 1", the book's pill or the translation's pill, and the wheel turns: a short column of the choices rolls under it | His ask, the three he named | A chapter, a book or a Bible a turn away, without opening a list |
| Five rows, the chosen one on a quiet band in the middle, fading towards the top and the bottom | The saints' century timeline fades at its ends on a phone, which is the look he pointed to | The eye goes to the one in the middle; the neighbours say where the turn is going |
| One notch, one step; a trackpad steps every 40 pixels; never two steps for one flick; stops at the ends | A reader looking for Chapter 4 must not fly past it | Exact on a mouse, smooth on a trackpad |
| The wheel at rest for half a second opens the one in the middle; Escape lets it go | One page change for one decision, not one per notch | The reader turns to Romans 8 and arrives there once |
| A wheel turned while the page is moving, or the instant the pointer arrives, scrolls the page | A control that steals the page's scroll is the classic fault of this pattern | Reading down the page never catches on the title |
| A computer only (a fine pointer that hovers); the column is hidden from assistive technology | Phones have their taps and the books sheet; each choice keeps its list, the chapters beside the text and the arrow keys | Nothing changes for anyone else |
| Each opens as its own list does: a chapter and a book as the keys and the book list do, a translation as its row does, and only what one click opens there (an English that can be picked, a Bible that has this book) | One way to arrive, whichever way was taken | Same page change, same kept place |

Walked on the dev server at 1280 (`scripts` not kept): three notches over "Chapter 1" opened Genesis 4; two over the book's pill opened Leviticus; one over the translation's pill opened the Synodal; a wheel the moment the pointer arrived scrolled the page and opened nothing. `checkMock` passes on each column, on the five palettes. Tests: `lib/ui/__tests__/wheelSteps.test.ts`.

No new words: the column shows the names the lists show.
