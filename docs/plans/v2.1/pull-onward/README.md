# The next chapter past the end (his walk of Android 121, note 80)

> found another bug when you scroll all the way down it doesnt go to the next section

*Ven, December 28, about 03:44 UTC, with St. Cyprian's "On the Mortality" at the end of its first chapter.* The page there says "The next chapter opens when you keep scrolling past the end." It does not, under a real thumb. **For Updates' builder: in the same export as the sheet (`../sheet-pull/`) and the bigger bar (note 79). No build from it.**

## What is wrong

**A thumb rolls back a few pixels as it lifts.** Every finger in our walks lifts perfectly still, so every check passed. Measured on build 121's own files at his phone's measure (434 by 964):

| At the end of a chapter | A perfect finger | A thumb that rolls back 4 px |
|---|---|---|
| The first pull | opens | stays |
| Eight pulls, one after the other | (opened at the first) | **all eight stay** |

The same in a Father's work and in the Bible (Titus 1). A council uses the same code.

1. The roll sets the page going the other way: 3 px of a thumb leave it 15 px off its end, 8 px leave it 21.
2. `atEnd` allows 4 px. So the hold of 450 ms, begun by the pull, is called off (`else if (hold && !atEnd())`).
3. The next pull begins with the page 22 px off its end, so by `gestureStart >= endSince` it is a gesture that *brings* the page to its end, which never counts. It ends with the same roll. A reader can pull for ever.

An iPhone springs back to the end by itself, so it may never show there: not tried. The live website on an Android phone runs the same code.

**And two smaller ones on the same screen.** One long drag that comes to the end and goes on (260 px past it, held a second) stays, though that is what the line on the page asks for. And in a Father's work and a council the next chapter's name cannot be tapped (the Bible's can since December 27), while the pill with its arrow has stepped away: a pull is the only way on.

## The mend

1. **The end is a place, not a line.** Within 48 px of its end the page stands at its end, for a pull that begins there and for the hold. Nothing to read stands in those 48 px. Since that is wider than 4 px, the finger's way has to count: a pull is a finger going **up** at least 16 px from where it came down; coming back more than 32 px from its highest point is going back, and calls it off.
2. **One long drag may go on.** A finger that brought the page to its end, and is still down 120 px further up, held there 450 ms, opens the next chapter. If it lifts before, nothing (`touchend` and `touchcancel` both).
3. **The next chapter's name can be tapped** in a work and a council (`components/saints/KeepReading.tsx`): name, caption and arrow are one link or button to the same step, at least 44 px high, and nothing looks different.
4. One rule for all three readers: `lib/reader/pullOnward.ts` (pure, with the clock and the finger's height passed in). `KeepReading` still holds its own copy of what `lib/reader/usePullOnward.ts` does: let it use that one.

## What must stay

- **The reader's report of November 30** (`lib/reader/pullOnward.ts`): a swipe that only runs out at the end never turns the page, however hard it was.
- A wheel and a key, to the millisecond as they are. A pull begun in a sheet or a menu is not the page's. "Keep scrolling" off in the settings: no pull. Once for each pull. A page that opens at its end waits.

## What proves it

- `node docs/plans/v2.1/pull-onward/pulls.mjs <the export> [page]`: thirteen ways a hand comes to the end, each with what it should do. **Build 121: four are not as wanted** (the long drag, the two of the thumb, the tap). Want: all as wanted, for a work, for `/bible/titus/1/` and for a council's document.
- Unit tests that fail on the old code: `lib/reader/__tests__/pullOnward.test.ts` and `usePullOnward.test.ts` (the roll; a pull begun 22 px off; the long drag, held and let go; a finger drawing the page back up within the 48 px stays), and the name's tap.
- **The same thumb on the bell's sheet, a small one beside its three:** a flick down of 60 px in 60 or 80 ms closes it with a perfect finger and springs it back open with a roll of 4 px, because the roll is averaged into the speed of the last 100 ms (`end` in `lib/ui/useDraggableSheet.ts`). From 90 px on it closes either way, and a pull up is the same with or without the roll. Mend it only if it is a line or two: the speed of the finger's last 100 ms before it turned.

## For after 2.1

Every finger in our walks should roll back 4 px as it lifts (`scripts/gate/`, `scripts/export-walk.mjs`), or the next fault of this kind passes too.

*Not tried: a real phone, an iPhone, the live website in a phone's own browser, TalkBack.*
