# Back replays the page, and a book opens on the wrong outline

Ven's report, 2026-12-19, from his phone's browser on purifyapp.net (a screen
recording, 8 s): "going back on a screen on here bugs and reshows the screen
that we were just on. also clicking on a new book starts on this wrong screen".

`frames.png` is the two faults in order; `back-every-frame.png` is every frame
of the step back, each marked with its time in the recording.

## 1. Back from a book replays the page just left

He swiped back from the edge of the screen, on Homily 20 of St John's homilies
on Ephesians.

| Time | On screen |
|---|---|
| 1.20 s | Homily 20 |
| 1.28 to 1.40 s | The browser's own slide back, its arrow at the edge |
| 1.41 to 1.58 s | The Reading library |
| 1.60 to 1.85 s | Homily 20 fades back in, its cover travelling back up |
| 1.85 s | The screen dips dark |
| 1.88 to 1.93 s | The library fades in again |

The browser draws its own slide for a swipe back, and then the app pictures
the same step again, starting from the page being left. `lib/ui/routeMotion.ts`
already says the browser's own Back is to be left alone, and names
`hasUAVisualTransition` as the reason, but nothing reads it: a browser step
back still starts a transition (the cover's travel, then the dissolve), and
the picture of the old page taken at its start is the homily coming back.

Asked: when a step back already had the browser's own animation
(`PopStateEvent.hasUAVisualTransition`), no transition of the app's runs for
it, the cover's travel included, and the page behind shows at once. Where a
browser does not report it, its own swipe is not doubled either.

## 2. A book from the Reading library opens on two wrong outlines

| Time | On screen |
|---|---|
| 3.90 s | He taps Homilies on the Second Epistle to the Thessalonians |
| 4.10 s | The saints list's outline, with the website's top bar and footer |
| 4.50 s | A saint page's outline, the same bar and footer |
| 5.10 s | The reader, Homily 5 |

Every book opens at `/saints/<saint>/<work>` (`lib/reading/workHref.ts`), and
`app/(app)/saints/[slug]/[work]/` has no `loading.tsx` of its own. It borrows
the two above it: `app/(app)/saints/loading.tsx` (the saints list) and then
`app/(app)/saints/[slug]/loading.tsx` (a saint's page), both drawn inside the
site's top bar and footer, which the reader itself does not show.

Asked: the reader opens on its own outline, drawn as the reader is (no site
bar, no footer), and the saints list's and saint page's outlines stay on
their own pages. Every other door from Reading and Discover checked for the
same borrowing.

Both are the website's (the Updates chat's lane), and ride the round's push
at his word in that chat. Whether the apps show either one is not checked
yet: Android's Back button runs the app's own transition, so the double is
likely the browser's alone, but the outlines are the same routes in the
export, and the fixing chat walks the export too.

## Fixed (2026-12-19, the Updates chat; dev ab382a470, 483dc841f's merge, 63eaf6495)

1. **Back.** A step the browser takes itself (its Back or Forward, a swipe it slides itself) is noted from
   popstate (`noteBrowserStep`, lib/ui/routeMotion.ts), and until the page it brings has committed nothing of the
   app's is pictured: `canMove()` is false, so React's `<ViewTransition>` for the route asks for none and the
   cover's travel does not start. The note is freed by the commit, by the reader's next tap, or after `NOTE_MS`.
   A browser that does not report `hasUAVisualTransition` is treated the same, since the app pictures none of the
   browser's own steps. The app's own Back (the bar's chevron, Android's button) is pictured as before.
2. **The outlines.** Every loading.tsx under /saints draws the outline of the page on its way
   (components/saints/SaintsOutlines.tsx: the list, a saint, his web, and a work in the reader's own shape, with
   its bar of plates, so the website's bar steps aside). Checked the other doors from Reading and Discover: the
   councils' outline was borrowed by every council and its documents, Prayers' by every prayer page below it, the
   Bible's by /bible/multi. Each is now drawn only for its own page (components/ui/OwnOutline.tsx), and the pages
   below wait on their own ground. lib/ui/__tests__/ownOutlines.test.ts fails any loading.tsx with pages below it
   that draws one shape for all of them (the account screens' shared outline is named there, with its reason).

Walked on the round's production build (`keep/seo-fixes`), a phone of 390 by 844, against the live site:

| | Live (before) | Fixed |
|---|---|---|
| The browser's Back from a book to Reading | (not reproducible headless) | no picture of the app's started |
| The bar's own Back | pictured | pictured (1) |
| A book from Reading on a slow line | Reading, then a saint page's outline, then the book | Reading, then the reader's outline, then the book |

`book-outline-before-after.jpg` is the outline each shows. A headless browser's Back starts no transition on the
live site either, so the double he saw (Safari's or Chrome's own slide, then the app's) is held by the unit tests
of `canMove` and the bridge's wiring (lib/ui/__tests__/routeMotion.test.ts) rather than filmed here. The apps: the
outlines are the same routes in the export, and ride the next 2.1 test build's gate walk.
