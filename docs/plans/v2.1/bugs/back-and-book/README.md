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
