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

## Mended (Updates' builder, December 28; commits aa42e3abe, c579b615c)

**What changed**
- `lib/reader/pullOnward.ts`: for a finger the end is 48 px deep and its own way counts (16 px up is a pull, more than 32 back calls it off, and going on from there takes it up again). One long drag goes on 120 px past the end, while it is held. A wheel and a key ask for the last 4 px, as before.
- `lib/reader/usePullOnward.ts`: it hears where a finger lifts, since a phone that scrolls tells of a finger's moves only now and then. It follows the finger that came down last, with another at rest on the phone's edge.
- `components/saints/KeepReading.tsx` uses that hook in place of its own copy. Its name, caption, hint and arrow are one button, 138 px high. Beside 121 it is drawn the same.
- **A fault met on the way, mended:** while the end was held, a grey box flashed round "Titus 2" and over the line under it. The hook's mark, `data-held`, was also the name of the ring round a post held by a finger. It is `data-end-held` now. The live website has the fault too, and gets this with its next push.

**The thirteen ways:** all as wanted for On the Mortality, Titus 1 and Nicaea's canons. Build 121: four are not, in each. In a council the source stands under the next one's name, so at the very end the name is over the screen: the tool brings it into view before it taps.

**Held by** `pullOnward.test.ts` and `usePullOnward.test.ts` (on the old code ten of the hook's fail: six for the thumb, four for the mark's name) and `export-walk` section 89, the same thumb on the three pages.

**Not tried:** a real phone, an iPhone, the live website in a phone's own browser, TalkBack.

## A council's end: mended December 28, `../with-everything/low-and-ends.md`, part 3

What was found, and what was wanted:

Found by the checker (`../gate-122.md`, "Can wait"), looked at by the Overseer on build 121 at his phone's size (`/councils/ancyra-314/the-twenty-five-canons/`): under the words stands "Canon I. The next chapter opens when you keep scrolling past the end.", then about half a screen of nothing, then the source and "The council's page", and only past those does the pull open Canon I. By then its name is gone from the screen. It works, and it is so in 2.0, but it reads as the fault he reported here.

The empty half is `min-h-[62dvh]` of `components/saints/KeepReading.tsx`, right in a Father's work, where nothing stands after it, together with the article's own room (`pb-24 safe-pb-reader`) in `components/councils/CouncilReader.tsx`; the council's page puts its source after both. **Wanted: as a Bible chapter ends:** the next one's name, then the source close under it, both on the screen where the pull is made. The least change that does it: no such height where something follows. The Fathers stay as they are. Seen after it: a first part, a middle one and the last; the website, where the site's foot follows; larger letters, Light, Arabic; `pulls.mjs` all as wanted. In one export with the rest, none of its own.
