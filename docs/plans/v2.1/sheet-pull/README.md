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
