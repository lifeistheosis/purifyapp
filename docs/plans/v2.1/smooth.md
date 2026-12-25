# Smooth: pages open at once and arrive whole (2.1)

His word, 24 December 2026: **"so the app feels clunky in regards to things loading in and pages opening up. a
reoptimization is needed to smooth out the app"**. He had said nearly the same of build 97 (14 November), and that mend
readied pages ahead but left what follows.

## What was wrong, as filmed

Build 116's own files, filmed frame by frame at a phone's size with the processor slowed four times, a tap at a time.
2.0 is the same: the app has carried this all along, and 2.1 did not bring it.

| What he saw | Why | What it is now |
|---|---|---|
| A page opens with holes, and its parts fade in after it: Prayers' words a second late, "Your rule" later still, a saint's icon in 900 ms, the Bible a line at a time | Entrances written on purpose, one after another, behind the page's own | **A page arrives whole**, in one movement. One rule in `app/globals.css` stills every entrance inside a page, and the hundred lines of timing around them are gone |
| The tap is not answered: the tab left stays lit until the next page is drawn, and a tapped card does nothing at all | The bar lit the page on the screen, not the one asked for; cards had no answer | The tapped tab lights at the tap. A tapped card or row dims at once and stays so until its page is there (`lib/nav/going.ts`) |
| Discover's pictures come in two at a time | Asked for as the page opened, and decoded after it | The pictures of the main pages are readied before the tap, and drawn in the page's first frame (`READY_PICTURES`) |
| The first opening of every page is slow | Pages are readied ahead in idle moments, but **the first tap ended it for the visit** | It goes on by itself once the reader has been still for a second and a half (`lib/nav/readyAhead.ts`) |
| The screen stands dimmed and still | The phone was doing work that changed nothing (below) | That work is gone |

## The work that changed nothing

Measured on the way from John 1 to John 2, on Saints and on You, slowed four times:

1. **The colour scheme left the head and came back at every switch**, as a page's own metadata does, and each time the
   whole document was styled again and every word began to fade from its colour to the same one: 1,109 fades on John 1.
   With the next, 1,035 of the 1,524 ms to the next chapter. It is said once now, in the root layout's own head.
2. **The tapped link kept the focus as its page was removed**, so the browser stopped to style both pages at once. It
   lets go a moment earlier (`lib/nav/letGoOfTap.ts`).
3. **Every page's code was put in twice.** The bundler's script elements were not marked the way React looks for them,
   so React added a second copy of each file as the page opened, read and run again: 8 files for You.
4. **The size of the screen was asked for again and again** during a switch, and each asking laid out the page half put
   in (61 ms on You). It is read once, and again when the screen moves (`lib/ui/viewport.ts`).
5. **Saints drew every saint before it showed any**, some 6,800 elements. A page just asked for draws its first
   eighteen rows and the rest a moment after (`lib/ui/useRowsNow.ts`). The website's page, and a step back, are whole
   from the first draw.
6. Smaller: how a page arrives is written at its first draw, so it is styled once; the line under the chapter pill
   counted a chapter's words as it opened; the rope's tile drew a 1,539 px picture 167 px wide.

## Before and after

One sitting as a person has it: the app opens, the first tap two seconds later, then a page every two and a half
seconds. From the tap to the page finished (nothing more changes on the screen), slowed four times, the middle of three
runs of each.

| Page | Build 116 | Now |
|---|---|---|
| Saints | 1,931 ms | 820 ms |
| Prayers | 1,506 ms | 999 ms |
| You | 1,064 ms | 649 ms |
| Settings | 782 ms | 635 ms |
| Morning prayers | 769 ms | 684 ms |
| The Bible | 1,161 ms | 1,109 ms |
| Discover | 903 ms | 924 ms |

Discover is the first tap of the sitting, so nothing is ready yet in either; it takes as long and arrives whole, where
its pictures came in after it. A phone is not this machine slowed four times: the figures say how the two compare, not
how long his phone takes.

## Left for later, with the reason

- **The Bible's chapter is the heaviest page**: John 1 is some 2,800 elements, one for each word, all drawn before the
  page opens. Drawing them lighter touches how a word is tapped, marked and read aloud, so it belongs to the one
  reading screen of 2.3 and not to the last days of 2.1.
- **Today stands outside the frame the other pages share**, so leaving it draws the frame, bar included, again.
- The stylesheet is 704 KB, and 438 of its 7,632 selectors are tried on every element. Written plainly they are 295,
  and styling takes a fifth less. A change to every rule, so not now.

Ruled out, measured: the links' own prefetching, the page transition itself, fonts.

## What holds it

`lib/ui/__tests__/arrivesWhole.test.ts`, `pageSwitchCost.test.ts`, `viewportOnce.test.ts`, `useRowsNow.test.ts`,
`lib/nav/__tests__/readyAhead.test.ts`, and the app walk's section 83 (`scripts/export-walk.mjs`), which opens seven
pages by touch: every check passes now, and build 116 fails 28 of them.

**His to reverse:** the saint's page came in step by step at his own pick of 27 October (the icon, the name, the row,
the doors). It arrives whole with the rest now. One line of the rule brings it back.
