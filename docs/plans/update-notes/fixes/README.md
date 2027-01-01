# The fixes: his notes mended for the pair Android 123 and iPhone 44

Begun January 1, 2027. His words: `../notes.md`. Each mend is the least that takes the fault away, and each has a test that fails on the code before it. Seen in the app's own export at his phone's size (434 by 964 at 2.8125, a status bar of 46, a gesture bar of 24), frame by frame, and in WebKit where the note is his iPhone's.

| Note | The cause, in one sentence | The mend | The test | Not seen on a real phone |
|---|---|---|---|---|
| N6 | A picture that travels from page to page is cut to its own box, and a frame stands a fifth past the picture on every side, so the wreath was four corners of a square until it landed. | A face travels by a name of its own, `carried-face`, which nothing cuts. | `lib/ui/__tests__/routeMotion.test.ts` | The landing on his Android. |
| N7 | A page's ground asked for the whole screen's height while it stands under a top bar and over the tab bar's room, so 42 pages that fitted scrolled over nothing: Profile by 129px, each part of Settings by 201. | In the apps a page's ground is as tall as what stands on it. | `lib/ui/__tests__/shortPagesHoldStill.test.ts` | The pull at the end of a short page (Android's own stretch). |

`frames/` has the pictures, `walks/` the scripts that took them.
