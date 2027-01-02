# The walks of January 2's checker

What looked at the trees of `../check.md`, kept for the next one. Beside them stand those of January 1 (`../../before-january/walks/`), which also weigh and time a page.

**To use them.** They name one room, `/home/user/checker`. Lay `../../made-up-house/` at `/home/user/house` and link it into the room as `house`, copy both folders of walks there as `tests`, link `tests/node_modules` to a built tree's, and start the house by its own page. Two trees are built twice: as the live website is (`scripts/gate/website.mjs`, ports 3100 and 3101) and with the made-up house behind them (`next-h` and `live-h`, ports 3102 and 3103, by `rig/up.sh`). Then:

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

## The members who pay: `money/`

A small RevenueCat on this machine. `sim.ts.txt` is written from RevenueCat's own pages and not from our code: a made-up member's plans, what the store gives them and until when, and the words RevenueCat says of it. `go.sh` makes a database from a tree's own migrations, with a clock of its own, tells that tree's own route every word in the order of time, and runs the letters' job of every morning. Then each row, hour by hour, and each letter are held against what the store gave.

It wants the made-up house's files at `/home/user/house`, PostgREST at `/home/user/tools/postgrest/postgrest`, and `libfaketime` (apt). It reaches nobody, stops nothing and takes nothing away: give each run a new name and three free ports.

```
cd docs/plans/v2.1/desktop/after-january-1/walks/money && HERE=$PWD
STORIES=1 bash go.sh live1 /home/user/live 54350 &        the live tree, the first set
STORIES=1 bash go.sh new1 /home/user/next 54360           the new tree, the same lives
cd /home/user/checker/money                               what they held lies here, in out/
python3 $HERE/own.py live1 new1                           both judged, and set beside each other
python3 $HERE/show.py out/live1.json out/new1.json 'to a year' 3      three lives, line by line
```

| `STORIES` | Made-up lives | What happens in them | Takes |
|---|---|---|---|
| 1 | 4,466 | A charge that fails, its words in every order; renewals told late; trials; money given back; Pro alone and over Plus | 4 min |
| 2 | 1,644 | In the days of grace: another plan, two plans at once, a gift, a trial of Pro | 2 min |
| 3 | 2,070 | The end told late, twice, or after they came back; in the days of grace a word about what comes next | 3 min |
| 4 | 3,500 | Random lives, others with `SEED=<n>`: A in the stores' own orders, B with late words, C with gifts, D with a second plan | 8 min |
| 5 | 1,020 | Changes of plan, and renewal off and on, where no card failed | 1 min |

**The hour of a push.** The live code answers until then and the new one after it, over one database: 2,125 of the first set's lives, in the middle of their plans, in 2 min. `SHIFT` moves them back in days; the lives that `ONLY` leaves out would begin before their accounts do.

```
BEFORE=/home/user/live SWITCH=2027-01-02T13:30:00Z SHIFT=-18 ONLY='^(?!Plus for life|E Plus given).*\| week$' bash go.sh push1 /home/user/next 54370
```

**Good to know.** Two words in the same second are a coin toss on either tree. A run ends 40 days after its last word, so a part of a set (`ONLY=<regex>`) hears fewer late letters than the whole. `own.py` goes by a life's own name; `read.py`, `show.py`, `asks.py` and `groups.py` (set 4's four kinds apart) go by its number and want the same set on both sides. The lives stand around the free week of Christmas 2026: for another season its days are in `run.test.ts.txt` and at the top of each set.

`http.mjs`, `norow.mjs` and `digest.mjs` ask two built sites with the made-up house behind them, the live one on 3104 and the new one on 3105: the same words at the real address with what `/plan` then shows, the first word about a member without a row, and the two counts of the owner's digest beside the database's own. Serve the two by `rig/serve.sh`, with these before it:

```
export REVENUECAT_WEBHOOK_SECRET=made-up OWNER_DIGEST_TOKEN=made-up-made-up-made-up-made-up-made-up-made-up-
```

Not here: some walks, those of rows 3 and 6 and of who may open his panel among them.
