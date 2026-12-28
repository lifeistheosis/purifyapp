# Pulling a sheet up and down

**His word, December 28, 2026, 03:06 UTC, on Android 121 (his own phone, 1220 by 2712), of the bell's sheet:** "pulling this up and down is buggy can you fix this". The first no of his walk. It goes into 2.1, before any build goes to a store: **121 and 42 are not submitted.**

Found by the Overseer on build 121's own files, at 407 by 904 (his phone is 434 by 964 at 2.8125, with a foot of 24: known since 03:36 UTC from his next picture, so prove the mend there), under a real finger. Not mended here: Updates' chat mends it, the last checker looks.

## What is wrong

**1. The whole page is restyled at each move of the finger. This is the lag.** At a quarter of this processor one pull asks 178 restyles of 404 elements each, 21 ms the middle one, 3,715 ms in all. With the cause taken out: 16 elements, 0.9 ms, 169 ms in all. It is not the sheet's own fault, and not the sheet's alone: on Today, with no sheet open, one element moved by one pixel costs 18 ms, in a chapter of the Bible 85 ms (2,842 elements), and about 0 on both without the cause. So everything that moves by an inline style pays it: a sheet, a row that is swiped, a bar that fills.

Two things together, and each is to go:

- **`style` is asked inside `:has()`** by three rules of `app/globals.css`: `.cover-head`, `.rule-head` and `.reader-who`, each `:has(...[style*="view-transition-name"])`. While one such rule stands, every change of any element's inline style makes the browser ask every `:has()` rule of the page's root again. Give the picture a mark of its own in the step that gives it its name (`lib/ui/routeMotion.ts`, where `view-transition-name` is set and where it is taken away), and let the three rules ask that mark.
- **A rule with `:has()` whose last part names nothing** makes each such asking restyle the whole page and not the parts it dresses. Today's one: `html.is-native .fs-from > div:not(:has(.ob-says)) > :last-child` (the first steps, 34ef244ed). Build 120 had it from Tailwind's `group-has-`, mended in 08b2fbbd8; this one brought it back the same night. Its last part gets a name of its own. With this alone: 117 elements, 6.3 ms.

A test holds both out: no `[style` inside any `:has()`, and no selector with a `:has()` before its last part whose last part has no tag, class, id or attribute (`lib/ui/__tests__/cheapHas.test.ts`; it asks the source and, where it can, the built stylesheet).

**2. Caught while it still moves, it jumps.** A finger laid on it 70 ms after it was let go: 56 px on the way up, 47 px on the way down, in one frame. `begin` in `lib/ui/useDraggableSheet.ts` starts from `offset.current`, which is where the sheet is going, and stops the motion. It should start from where the sheet is drawn, the scrim with it.

**3. Pulled past its top, it comes off the foot of the screen,** and the page behind shows under it, sharp and undimmed (`lifts-off.jpg`, at the right: "Begin"). Held 147 px past its top it stands 44 px off the foot. The tug may stay; its own ground must reach the foot, on every sheet that stands on the edge.

**Not faults, looked at:** a slow pull starts under the finger with no step; a pull by its picture or its rows starts where the sheet takes it; short pulls come back to rest; nothing moves behind it.

**Not looked at:** an iPhone. The same code runs there. Safari's own scroll may begin before the sheet takes a finger in the list (`onMove` lets the first 6 px go by without `preventDefault`): read it, and mend it only if it is plain.

## What must stay

- His own words on this sheet are in the head of the hook, and each has a test: it follows the finger, its scrim comes in step with it, a window that scrolls inside keeps its gesture, a flick leaves at the finger's speed, the scrim's strip as the keyboard comes.
- The carried pictures look as they do now: Your rule's head, a collection's or a plan's head, the reader's name from You to Profile. Seen in motion, there and back.
- The first steps' button stays whole (`export-walk`, section 86).
- The least visible change that passes. Every sheet uses this hook: the word's card, the commentary, the profile, the questions, the Plus sheet, the journal, the admin's menu.

## What proves it

On a new export, at his phone's measure: `node moves.mjs <web>` (no jump when it is caught, none at the start), `node costs.mjs <web> 4 "as built"` (tens of elements, about 1 ms, not hundreds), `node touch-one.mjs <web> /today /bible/john/1`, and the sheet held past its top with nothing under it. `<web>` is the export, or a built app's `assets/public`. Each takes under a minute.

## Mended (Updates' builder, December 28; commits 345780080, aa42e3abe, c579b615c)

**What changed**
- **The lag.** The three `:has()` rules ask the picture's own mark, `data-carrying`, which `lib/ui/routeMotion.ts` already set and took away with the name. The first steps' button has a name, `ob-wf-on`.
- **The jump.** `begin` reads where the sheet is drawn before it stops the motion, and starts there, the scrim with it. Let go without a pull, it goes on where it was going. Caught and pulled up, it is never sent away.
- **The foot.** A sheet that stands on the screen's edge has its own ground under it (`data-sheet-grounded`, one rule in `app/globals.css`). The profile's card cuts what leaves it, so its ground is a shadow. A coloured profile and a question say which colour they end in.
- **The thumb's roll.** A flick leaves at the speed the finger had before it rolled back, up to 8 px.

**The numbers, at his phone's measure (434 by 964, a foot of 24), a quarter of this processor**

| | Build 121 | Now |
|---|---|---|
| One pull, restyling in all | 5,614 ms | 266 ms |
| One move of the finger | 31.5 ms, 404 elements | 1.8 ms, 19 elements |
| One element moved by 1 px, on Today and in John 1 | 25 and 112 ms | 0 and 0 ms |
| Caught on its way, in the same event (section 88, at 407 by 904) | 41 and 45 px off | 0 px |
| Flicks of 60 px in 60, 80 and 100 ms, the thumb rolling back 0, 4 and 8 px | 1 of 9 leaves | 26 of 27 leave |

60 px in 100 ms is at the very limit of a flick, so there the machine decides: in one busier run three of nine stayed. With 60 and 80 ms all leave on a quiet one.

`moves.mjs` still shows 10 to 21 px at a catch: that is the sheet's own way between the tool's two readings. Section 88 reads both in one event: 0. The scripts stand at his measure now, and `flicks.mjs` is new.

**The patron saint's sheet (the fresh checker's find, same day; `2d59c71e2`).** The lag had one more root, with no `:has()` in it: a rule of the website's front page asked for the page's lock by its inline style and ended in a bare `> span`, so whatever changed any inline style restyled every span under it. That list has 2,532 of them. The lock marks the page now (`data-scroll-locked`, `lib/ui/overlay.ts`), and the spans have a name. The front page's mist and title still stand still under a sheet, and go on after it (seen in a browser).

| Its sheet, pulled by the handle, at a quarter | Build 121 | Before this | Now |
|---|---|---|---|
| One move of the finger | 321 ms, 7,402 elements | 81 ms, 2,537 | 1.4 ms, 6 |
| A flick of 60 px in 60 ms, the thumb rolling back 0, 4 and 8 px | comes back, all three | comes back, all three | leaves, all three |

`scripts/lib/dear-selectors.mjs` refuses that kind too, in the source and in the built stylesheet.

**Two more under a thumb (the same checker; both were so in 2.0).** *Every slider in a sheet:* a thumb sinks as it draws one, and after 6 px down the sheet took the finger. Drawn to stop 12 of the centuries, sinking 8 and 16 px, it stopped at 9 and at 4 and the sheet moved up to 10 px; now it reaches 12 and the sheet stands, at 0, 8, 16 and -12 px (`OWN_PULL`, `lib/ui/useDraggableSheet.ts`, holds for all sliders alike). *The card on a saint's web:* the little bar at its top moved nothing. It pulls the card down now as his name does, on a small phone with its words scrolled as well. Section 88 of the walk draws both, and says No to both on the export before. Tried on the website's own code in a browser; the photo's Zoom, the Text size and the Volume were not drawn by me, the checker tried them on its copy.

**Held by** `cheapHas.test.ts`, `sheetHeld.test.ts` and `export-walk` section 88 (in the gate's `exportwalk-4`). On 121 the section says No in the four places it should.

**What had to stay, looked at**
- Pulled past its top by a finger: the bell (Night and Light), the Bibles' list, the commentary, a sheet on a tablet, the word's card. The foot is the sheet's own in each. The profile and a question: their own classes in the built stylesheet, drawn up by hand, not by a finger.
- The carried pictures, stopped in their flight at 120 ms, there and back, beside 121: a plan's head, a collection's head, the reader from You to Profile. The same parts in the same times, and the same picture. **Your rule's head has no tile that carries into it today,** so there is no flight to see: at rest it is the same to a pixel, and its words answer the mark as they did.
- The first steps' button: sections 46, 53, 86 and 87 pass.
- `route-motion.mjs`: 39 of 50, and the same 11 No's word for word on 121's app code: old lines of the walk (it looks for the Hours where evening prayers stand now, and for Your rule's tiles). `profile-open-walk --check`: three No's, each also on 121, which has a fourth. The card stands ready some 0.7 s sooner.

**Not looked at:** a real phone. An iPhone: read, and left. `onMove` lets the first 6 px by, so Safari may begin its own scroll; to stop it sooner would also stop the rows that go sideways, and it cannot be tried here. **For his iPhone walk: pull the bell's list down from its middle.** The Plus sheet, the journal's and the admin's menu were not opened; the first two are the bell's own component.
