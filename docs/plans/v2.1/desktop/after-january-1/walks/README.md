# The walks of January 2's checker

What looked at the trees of `../check.md`, kept for the next one. Beside them stand those of January 1 (`../../before-january/walks/`), which also weigh and time a page.

**To use them.** They name one room, `/home/user/checker`. Copy `../../made-up-house/` there as `house` and both folders of walks as `tests`, link `tests/node_modules` to a built tree's, and start the house by its own page. Two trees are built twice: as the live website is (`scripts/gate/website.mjs`, ports 3100 and 3101) and with the made-up house behind them (`next-h` and `live-h`, ports 3102 and 3103, by `rig/up.sh`). Then:

```
bash tests/setup.sh                     throwaway keys for the stand-in, and the two apps' own code out of their commits
cd rig && node services.mjs &           Google's, Apple's, the browsers' and Stripe's services, played on this machine
export ROUND_PORT=3102 TODAY_PORT=3103 PORT_ON=3100 PORT_OFF=3101
node tests/r11-minute.mjs land default
```

Four phone pages at once at the most, and never beside a build. Nothing in them is real, and a server that `rig/serve.sh` starts can reach nobody. In the notices and his panel they write made-up rows into the made-up house alone.

| Walk | What it says |
|---|---|
| `samefiles.py <tree> <tree before>`, then `alldiff.py` | **Row 1's first step: every file the two builds wrote, held against each other**, with a part's name, its numbers and the build's id evened first. What is left is what changed for a reader |
| `whole.py <port> <port before> <tree> <tree before> <addresses> <out.json> [cookie]` | Every address asked of both servers, and the whole page and its headers held: each tag, label, style and the data written beside it. `cookie` is a language: `purify_locale=de` |
| `drawn.py <port> <port before> <out.json>` | Of the addresses `whole.py` names, which are drawn differently, and which only had their scripts cut otherwise |
| `hyd-text.mjs <lang> <paths>` | The words the server wrote that the browser then changed: Georgian and Nepali dates on Today |
| `pics.py` | Every picture of the site asked of both servers: its answer, its kind and how long it is kept |
| `r11-screens.mjs <paths> <kinds> <looks>` | **Two trees beside each other, screen by screen as a reader scrolls, to the pixel and the word.** A picture of the whole page at once draws Today's picture wrong now and then, on either tree: go by screens. `DAY=2027-01-04` sets the day |
| `r11-minute.mjs <kind> <look> [lang]` | A stranger's first minute in one sitting, by finger or mouse, on both trees. `WORDS=1` keeps each step's words. "at verse 2" under "Where you left off" is where a swipe came to rest |
| `r11-same.mjs`, `r11-hero.mjs` | The same for one page; which of Today's two drawings stands, load after load |
| `r5-lib.mjs` with `r5-day`, `r5-night`, `r5-clocks`, `r5-chatham`, `r5-hand`, `r5-kinds` | **Notices.** One clock for the server and its database, moved at will; made-up phones and browsers; what each was told, by day, by night, across a change of the clocks, by the owner's hand, of every kind the bell holds |
| `r5-browser.mjs`, `r5-open.mjs` | The server's own messages shown by the site's worker in a real browser; what opens when one is tapped |
| `r2-saints`, `r2-places`, `r2-search`, `r2-calendar`, `r2-books`, `r2-letters-open` | A saint's picture wherever it stands, and the Sunday letters (written by `letters.test.ts.txt` of January 1) |
| `r4-eye.mjs <kinds> <days\|pick>` | Today's last card on any day, cut out and measured. `r4-lastcard.test.ts.txt` reckons first which card each day of the year has (take `.txt` off and run it with January 1's `vitest.config.mjs`). `button-over-a-face.jpg` is fault a of `../check.md`. `r4-close`, `r4-under`: what lies under its share button. `r4-button.mjs <kinds> <days> [lang] [look]` measures it against each of the icon's 47 faces on two trees, `r4-sweep.mjs [langs\|all]` at 77 widths, `r4-button.test.ts.txt` by reckoning at 170,850 sizes of card, and `r4-tap.mjs` taps it. `r4-search`: history's pictures in Search |
| `r7-admin.mjs <widths>`, `r7-lang.mjs <widths>` | His panel's Screens beside my own sums (`r7-seed.sql` first), and the languages' count reached by taps |
| `r8-words.mjs`, `r8-welcome.mjs <widths> <langs\|all>` | The Community switch's words wherever they stand, in 21 languages |
| `r9-list.py`, `r9-text.py`, `r9-read.py <from> <to>` | A mended Bible held against its published list, both ways, and read verse by verse |
| `r9-web`, `r9-find`, `r9-compare`, `r9-licence`, `r9-return` | The same Bible in the reader, Search, Compare, on its licence page, and for who read it before |
| `r9-phone.mjs` | **What the apps in readers' hands do with it**: their own code in a real browser, before, on and after the push. Needs `apps/front.mjs` running |
| `r10.py`, `r10-eye.mjs` | A page in all 21 languages: what it says and whether it fits |
| `r12-ask.mjs <path> <times> <width>` | KB without pictures, load after load: links fetched ahead come and go by chance, so go by the middle |
| `sheet.py <out> <columns> <scale> <pictures>` | One sheet of many pictures |

Not here: the walks of rows 3 and 6, and of who may open his panel.
