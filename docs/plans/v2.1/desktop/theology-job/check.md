# The fresh checker's word: Theology, Walking with Job, St. George

**May this go up: yes.** All three, in this order:

| Patch | Blob |
|---|---|
| `theology.patch` | `35c35879a` |
| `job.patch` | `f5db04594` |
| `saint-george.patch` | `fc8299b6a` |

The yes stays good while these three files stay the same.

December 27, 2026, by a fresh chat that built none of it and mended nothing. Two faults were found, both were mended by the builder, and both mends were seen working. The pages were walked on two builds of the website, with a made-up house behind them: round 3 as it was first (`321999f0`), and with the mends (`6f429bfd`). On both builds the two pages are the same to the dot, new and begun, at 360, 390, 768, 1024, 1440 and 1920 wide (24 looks), so what was seen on the first stands for the second. What the mends touch was walked again on the second.

At 15:46 UTC the round had become `c6346f2d`. Nothing of these pages, the letter, the public files or the routes differs from `6f429bfd`. Of what they share, one thing does: the website's menu on a phone, once it is opened (`components/nav/AppNav.tsx`), which has its own checker. The yes covers that tree as well.

| What | How | Seen | |
|---|---|---|---|
| The code | Every line of the three patches, then of the two mends | What the README says, and nothing more | Yes |
| What else uses the changed files | Those pages beside the live site | The councils, the Creed, a chapter of Job and its Chapters sheet: not a dot differs. Foundations, Christ's own page and Theology on a phone: Christ's sharper picture alone. The Bible's front page stands well in the shared frame at five widths | Yes |
| As drawn | Each page laid over its drawing at six widths, new and begun; Job also with 37 and 42 chapters walked | Job: not a dot differs. Theology: Christ's sharper picture alone, which the README names. No word added, none lost (`check-theology.jpg`, `check-job.jpg`: the drawing first, then the build) | Yes |
| Other widths | Twenty more, from 320 to 2560, in four languages | Nothing cut, nothing off the page. The one exception is the live site's own: on a phone of 320 or 340 the Georgian name of Theology is cut | Yes |
| Theology's doors | All 31 on a computer, by mouse, by touch and by the keys; all 37 on a phone by touch | Each opens its own page at its top, and Back returns to the place. None on the computer's page is under 44 | Yes |
| `/theology#go-deeper` | By its address, by Next at the end of the ninth step, and by the button of one who has walked all nine; at 1024, 1440 and 390, and the address at 1920 and 768 | **On a computer it led nowhere. Mended:** Go deeper stands 174 px from the top, 175 on a phone, 185 on a tablet, and Back returns (`check-go-deeper.jpg`, before and after). On a slow computer too, and a reader who has already moved is left where they are | Yes |
| Every road to Job | Discover's tile, the bar's menu, the foot, Search's two rows; on a phone and a computer | All end at Job's page at its top, and Back returns | Yes |
| Job's ten parts | Opened and closed by touch, by mouse, by the keys, and with less motion | Each opens and closes. The columns stay, and closing moves nothing | Yes |
| His 42 chapters | Every address opened; chapter 1 walked to its end by a finger | Each opens with its own name as its one heading. The walk is kept: the count, the line in the ledger, "Continue with chapter 2". A chapter that is not there answers so | Yes |
| Without a script | Both pages, on a phone and on a computer | **40 of the 42 chapters could not be seen. Mended:** all 42 are seen, nothing lies over them, and a press opens one (`check-no-script.jpg`, before and after). With a script the parts are closed from the first frame, and nothing moves for a new reader. Theology has every word | Yes |
| Less motion | Every part opened and closed | Nothing glides: what opens is there at once. The pressed button fades for 90 ms | Yes |
| 21 languages | Both pages at 360, 390, 1024 and 1440, in four states: 336 looks | No word cut, missing, over another, or left in English unmarked. Arabic and Urdu run from the right, order and arrows too; no picture is turned (`check-right-to-left.jpg`) | Yes |
| Larger letters | 1.15 and 1.3 at 360, all 21 languages | Job is whole, his button clear of the tab bar (`check-letters.jpg`). Theology at 1.3 cuts three lines, the same three as on the live site | Yes |
| The seven palettes | Twelve looks on all seven, words over pictures measured by their dots | No word fails. The least over a picture: 10.1 on Light, 6.8 on Candlelight; the measure is 4.5 (`check-light.jpg`). The rules for readers who see poorly (WCAG 2.1 AA) pass on eight looks | Yes |
| Search engines | Titles, true addresses, headings, the sitemap, old links | Titles and true addresses as on the live site. `/walkthroughs` still answers and names Job's page as the true one; Job and his 42 chapters are in the sitemap | Yes |
| The apps in readers' hands | `scripts/apps-compat.mjs`, with the patches and without | No file they stream is missing or changed, and no address. The old Christ stays beside the new. The mends touch no public file and no route | Yes |
| The pictures' rights | Each file's own page on Wikimedia Commons, read | Job's icon, Christ of Sinai, five more of the nine subjects, the seven councils, the History mosaic, the six Fathers and St. George's board: all public domain. The other three subjects are live today and have no page recorded, 7 below | Yes |
| The tests hold it | Each new guard broken once, the mends' own too | Red each time, but for one place no test holds, 1 below | Yes |
| St. George in the Sunday letter | The cards of all 361 saints and the letters of 732 days, made before and after | Only his card changed, and in it only the picture. The live site answers its full address with the very file. The board of 1497 is public domain (`check-st-george.jpg`: before, after, and another saint) | Yes |

## Named, and none of them holds it back

1. **One place no test holds:** the button of a reader who has walked all nine (`components/theology/TheologyWall.tsx:62`). Pointed at nothing, all 241 Theology tests stay green. By hand it works. For another day: a mend now would change the file this yes is for.
2. **On a slow computer the address shows the page's top first,** then goes to Go deeper: after two and a half seconds on a processor six times slower. Without any script it stays at the top, as the README says.
3. **If the page comes and its scripts never do** (a bad line), 40 of Job's chapters stay behind their closed parts. Begin and the first two open. On the live site all 42 can be seen then.
4. **One who has begun, and opens a page by its address on a computer,** sees a new reader's page for a moment, and then it settles: a shift of 0.07 to 0.10 at 1440, 0.11 to 0.17 at 1024. It is 0 for a new reader and from inside the site. The note names it.
5. **Weight.** Christ's sharper picture adds 172 KB to a first visit on a phone. A computer loads four small faces of the phone's shelf that it never shows, 140 KB.
6. **Headings.** Theology has three `h1` in its source, and one is seen at each width. The live page has two.
7. **Rights, older than this:** the pictures of Pentecost, the Anastasis and the Three Hierarchs have no page recorded where theirs can be read.
8. **Georgian.** On a computer the name of Theology is divided at a syllable, by choice (`components/page/frame.css`). One word in a door's line ends 3 px past its column at 1024.
9. **Where a part's chapters do not fit below it,** the page rises with it as it opens. It is the app's own rule.
10. **The same on the live site today:** a chapter's own arrow opens Job's page at its top; after Escape closes the search, the keys begin again at the page's top; on a phone the councils' heading is 22 px high; History's line is cut in eight languages on the phone's Theology; the Ukrainian top bar is 4 px too wide for a moment.
11. **Outside these patches:** a reader's picture on Discord still shows St. George's own icon (`lib/desktop/artRender.ts`).

## What was not run

- Types, lint, the whole suite, the website's build as a proof, and the apps' export. They are the Overseer's.
- A real phone or tablet, Safari, Firefox, a screen reader, a mail program, and a native reader of any language. All of this is Chromium.
- The languages, the palettes and the larger letters were measured on the first build only. The mends change no word, no colour and no size.
- The live site with these pages: nothing of it is live.
