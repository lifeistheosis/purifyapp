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
| Discover's pictures come in two at a time | Asked for as the page opened, and decoded after it | The pictures of the main pages are made ready first of all, half a second after the app has loaded, and drawn in the page's first frame (`READY_PICTURES`) |
| The first opening of every page is slow | Pages are readied ahead in idle moments, but **the first tap ended it for the visit** | It goes on by itself once the reader has been still for a second and a half (`lib/nav/readyAhead.ts`) |
| The screen stands dimmed and still | The phone was doing work that changed nothing (below) | That work is gone |

The same tap on Prayers, at the same moments: ![Before and now](smooth/prayers.webp)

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
6. **The apps drew the computer's half of a page**, hidden, each time it opened: 276 of the 518 elements of Prayers, 143
   of the 295 of Discover, and with every chapter the list of chapters, the toolbar and two marks on each verse. No app
   shows it at any width. It is left out of the export (`components/platform/NotInApps.tsx`), and the website keeps it.
7. Smaller: how a page arrives is written at its first draw, so it is styled once; the line under the chapter pill
   counted a chapter's words as it opened; the rope's tile drew a 1,539 px picture 167 px wide.

## Before and after

One sitting as a person has it, on a quiet machine: the app opens, the first tap two seconds later, then a page every
two and a half seconds. From the tap to the page finished (nothing more changes on the screen), slowed four times, the
middle of three runs of each.

| Page | Build 116 | Build 118 |
|---|---|---|
| The next chapter (John 1 to John 2) | 2,474 ms | 613 ms |
| Saints, from Discover | 1,293 ms | 720 ms |
| Prayers | 1,264 ms | 718 ms |
| You | 911 ms | 503 ms |
| The Bible (John 1) | 929 ms | 767 ms |
| Discover (the first tap) | 745 ms | 568 ms |
| Settings | 735 ms | 553 ms |
| Today, again | 694 ms | 598 ms |
| Morning prayers | 657 ms | 606 ms |

Measured on build 118's own code, the two builds in turn. A set taken the night before, on the code of that hour, said the
same but for the Bible and Settings, which were no faster then. One of the three sittings on 118 had Prayers at 1,469 ms,
and one of four more, on a busier machine, Discover at 1,370. Twenty openings were traced for a cause and none had anything
holding the processor before the tap, so it is taken for the machine's.

On build 116 the next chapter gave no sign for two of those seconds, and Saints for one. The very first tap of all, from
that earlier set, five runs of each: Prayers 1,243 and 698 ms, You 1,075 and 694, Discover 699 and 666, the Bible 1,060 and 1,052.

A phone is not this machine slowed four times: the figures say how the two compare, not how long his phone takes. Two
sets of figures taken earlier the same night were thrown away: the machine was busy with another build, and in one
Prayers came whole but began to show later than before. Looking for the reason found the two largest savings, the
computer's half of the page and the pictures made ready last.

## The page missing from a frame

Found by the last walk of build 117's gate, the tabs tapped with a chant playing, so 117 was not sent:

- **A blank screen between the bars, one frame long**, as a page switch ended: 5 of 60 taps from Discover to Prayers.
- **The player at the foot see-through for a frame**, as one began: 5 of 40 taps to and from Today.

Neither was seen here on 116 (none of 70). The page itself was whole all the while, asked on every frame; it was missing from
what the screen was given. Traced: our fades said only one of their ends (`from { opacity: 0 }`), and so do the browser's
own. The browser then asks the picture for the other end again on every frame, and begins the fade anew on the screen's own
thread each time, some sixty times in one switch, on 116 too. A beginning that fell in the last frame left the page out.
Why 116 did not show it is not proven; likely its many small entrances kept the engine redrawing through the switch.

**Now every fade of a switch says both ends** (`app/globals.css`, route-leave and its fellows, which also stand in for the
browser's own two). Each begins once. Side by side with the old code: 0 of 60 and 0 of 40. It is less work on every switch,
with a chant or without.

Tried first and taken out: holding the page in a layer of its own as it arrived. It made the blank rarer (3 of 60) and
cured nothing.

The walk's own check of the foot was counting the page's fade in the 4px round the bar; it measures the bar itself now, and
fails on a blink (`scripts/motion-walk.mjs`, `BLINK`).

## Left for later, with the reason

- **The Bible's chapter is the heaviest page**: John 1 is some 2,800 elements, one for each word, all drawn before the
  page opens. Drawing them lighter touches how a word is tapped, marked and read aloud, so it belongs to the one
  reading screen of 2.3 and not to the last days of 2.1.
- **Today stands outside the frame the other pages share**, so leaving it draws the frame, bar included, again.
- The stylesheet is 704 KB, and 438 of its 7,632 selectors are tried on every element. Written plainly they are 295,
  and styling takes a fifth less. A change to every rule, so not now.

Ruled out, measured: the links' own prefetching, the page transition itself, fonts.

## What holds it

`lib/ui/__tests__/arrivesWhole.test.ts`, `bothEnds.test.ts`, `pageSwitchCost.test.ts`, `viewportOnce.test.ts`, `useRowsNow.test.ts`,
`lib/nav/__tests__/readyAhead.test.ts`, `lib/platform/__tests__/notInApps.test.ts`, and the app walk's section 83 (`scripts/export-walk.mjs`), which opens seven
pages by touch: every check passes now, and build 116 fails 28 of them.

**His to reverse:** the saint's page came in step by step at his own pick of 27 October (the icon, the name, the row,
the doors). It arrives whole with the rest now. One line of the rule brings it back.
