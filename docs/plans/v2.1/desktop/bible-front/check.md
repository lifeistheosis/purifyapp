# The checker's word: the Bible's front page

**May this go up: yes.**

Written December 27, 2026, 15:36 UTC, by a fresh checker under Updates, who built none of it and mended nothing.

- **What the yes is for:** `docs/plans/v2.1/suggestions/notes/70-bible-front/held.patch`, blob `685005776726ccad25e6ba5bec96c23db38441f3`. It stays good while that file stays the same.
- **What it cannot go up without: Theology's patch.** The page wears the frame `components/page/frame.css`, and only `../theology-job/theology.patch` brings it. **A no to Theology holds this page as well.** I saw it with `components/page` as the folder `da46d6aad645e06585dcb862c6e990b43b115a8d`: if that changes, look at the page once more. It does not need Job, St. George's letter or Today.
- **Trees walked:** `321999f021bc932021ce363d0ab083e7e7594cba` and, when the round's last mends came, `6f429bfd73d01565f7a04f67191eabc69f5cd64f`. The Bible's own files are the same in both. Set beside round 2 without it, `5a87742faa218ac7463b7c01bde46154b76326b0`. All three built and served here, on a made-up database with made-up readers.

| What | How | Seen | |
|---|---|---|---|
| Not one book lost | Every link counted in the page as the server sends it, before and after | 78 books before, 78 after, the same addresses | Yes |
| Old links | `#ot`, `#nt`, `#sources`, `?q=John 15:26`, `?q=Psalm 50` | All land. `?q=mercy` does nothing, as today. One address leaves the page, `/bible/1-corinthians/13`, with the doors that went (told); three passages are new | Yes |
| A search engine | The same source: title, description, canonical, headings | The same words as before; every book is a plain link before any script runs. One heading more: "Bible" stands twice in the hidden bar of the phone, "The Orthodox Bible." once | Yes |
| Begin | Pressed on a phone and a computer | Epistle, "Next: Gospel", the Gospel, "Done" | Yes |
| A day with six readings | March 24, 2027, at 320, 390 and 1440 | All six are there, and Begin leads through all six | Yes |
| The readings are the Church's | Six days, great feasts and Lent among them, New and Old Calendar, against `/calendar` | The same on all twelve | Yes |
| Where a reader stopped | Nothing read; then Romans 8 read to verse 19 | "John 1, Start here"; then "Romans 8, Continue at v19 of 39", which opens there. It stands in no page's source | Yes |
| As drawn | Beside the drawing at 390 and 1440 | The same. On the drawing's phone the bar is the app's; the website keeps its own | Yes |
| Widths | 320, 360, 390, 768, 1024, 1440, 1920 | Nothing cut, nothing off the page | Yes |
| By finger, mouse and keys | Every control pressed on a phone; the whole page by the keys alone, 18 stops on a phone and 34 on a computer | 43 points high and more, each opens what it says; the keys go in the order the eye reads, always with their mark. Back lands at the same height, from a chapter and from a book | Yes |
| 21 languages | 320, 360 and 1440 for all; 390, 768, 1024, 1920 for the longest and for Arabic and Urdu | Nothing cut, nothing missing. From the right in Arabic and Urdu. The title divides in two of them, 1 below | Yes |
| Larger letters | 1.15 and 1.3 at 360, all 21 | Whole | Yes |
| The seven palettes | The contrast of every word, measured on the picture of the page | The lowest on a phone: 6.7 in Light, 9.5 in Dark, 10.0 in Black, 6.9 to 8.1 in the other four. On a computer none under the measure, which is 4.5 | Yes |
| Weight, first visit | The network's own count, before and after | The page 27.2 to 21.1 KB, its pictures 237 to 105 KB, scripts 3 KB more, styles 2 KB more | Yes |
| Nothing moves as it opens | The browser's own measure, before and after | Two readings: 0, where today it is 0.08 on a phone and 0.14 on a computer. Three: 0.02. Six: 0.04 | Yes |
| The console | Guest and signed in, opened and arrived at from a chapter | Nothing of this page's | Yes |
| The apps in readers' hands | `scripts/apps-compat.mjs`, and what the patch takes away | No route touched, no public file taken away | Yes |
| The tests hold it | 18 guards in nine files, each broken once | **18 of 18 turn red**, each for its own reason | Yes |
| The browser tests | `tablet-shell` and `mobile-shell` on this build | The tablet's all pass, the one this patch changed among them. Two of the phone's are red and both are old: "/account (signed out)" fails on round 2 as well, "a navigation that never answers" fails six times in eight on both | Yes |

## Small, and none of it holds the page

1. **The title divides at a syllable in Georgian** (at every width but 768) **and in German at larger letters.** Nothing is cut, and it is the site's own rule. Theology's headings keep their longest word whole by `--word` (`components/page/FrameHeading.tsx`); this title does not use it yet, and could.
2. On a day with more than two readings the books still move once as a phone first opens the page (0.04 at the most; today 0.05).
3. What its own README says goes with it, and I found nothing beyond that: the numbers of chapters, the six doors "Begin where you stand", and on a phone the Old Testament as one long column.

## Not run

- Types, lint, the whole suite, the website's gate and the apps' export on the joined tree: the Overseer's. I ran the test files of the guards I broke, and the two browser suites named above.
- Not broken: `noSideStripes`, `notInApps`, `noFrozenDay` and `pictureCorners` (only a name or a note left them), `tablet-shell` (run, not broken), and the apps' own walk, `scripts/export-walk.mjs`, section 27.
- A real phone, Safari, Firefox, a screen reader, and the live site. All of the above is Chromium.

## Pictures

`check-beside-the-drawing.jpg`, `check-widths.jpg` (390, 768, 1024, 1920), `check-georgian-arabic-urdu.jpg`, `check-palettes.jpg`, `check-six-readings.jpg`.
