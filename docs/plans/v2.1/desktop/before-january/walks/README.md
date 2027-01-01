# The walks of January 1's checker

What looked at the tree of `../check-january-1.md`, kept for the next one. The first to need them: the push that mends St. John at the end of a day's page (`john-at-the-days-end.jpg`). `david-under-325.jpg` is the eye that was mended before it.

**To use them.** They were written for one room, `/home/user/checker`, and name it. Copy `../../made-up-house/` there as `house`, this folder as `tests`, and start the house by its own page. Link `tests/node_modules` to the tree's. Then:

```
export TREE=<the tree> ROUND_PORT=3103 OUT=<a name for its pictures>
node tests/week-walk.mjs 360,434,820,1440     every card of a first week; pictures go to shots/week/<OUT>/<width>
ONLY="psalter|gospelJohn" node tests/week-walk.mjs 320,z300,z289,z260     some of them, on narrow pages
```

Four pages at once at the most, and never beside a build. Nothing in them is real: made-up readers, this machine's own addresses. Nothing is sent.

| Tool | What it says |
|---|---|
| `faces-walk.mjs 360,390` | **Every saint's face in the three places the card stands, across as well as down**: cut, in the dark of the fade, under the X. `LANGS=en,fr,uk` asks it in other languages: their longer words make the card taller, and a face moves with it. `AT=3` keeps the fourth day, `PLACES`, `ONLY` and `PAGES` choose some, `ALL=1` prints each |
| `shown.mjs` | The measure behind the card's other walks, which looks down a face and not across: for each picture, where the face is from the crown to the beard, where the eyes are, where the cross begins. It says what is cut, and how far each eye is from the round of the X. **A new picture needs its own line here** |
| `week-walk.mjs` | All 43 cards a first week can hold: place, picture, words, door, faces, crosses, what moved. Widths: `320` to `1440`, `964` is a phone on its side, `z289` is a 434 phone at 150%; `-ar`, `-light`, `-rose` after a width |
| `ends-walk.mjs` | The same card at the end of a day's own page |
| `week-life.mjs finger\|mouse\|keys` | A day opened, kept, put away, and the days after it |
| `hold-walk.mjs` | Whether Today moves on a second visit |
| `letters-walk.mjs 390x1.5 434xz1.5` | Larger letters, and a larger page (`z`): what is cut or runs over |
| `contrast.mjs`, `scroll-card.mjs` | How well a name reads over its picture; whether the card can be scrolled inside |
| `no-week.mjs 434,1440 dark` | Who has no first week meets the Today of another tree, to the pixel (`TODAY_PORT`) |
| `newcomer-all.mjs 1440`, `first-day-end.mjs` | The newcomer's whole way from the front page to the card. `SEED_KEY=purify:ab.seed SEED=made-up-a` meets the first steps, `made-up-d` the older welcome |
| `same.sh`, `week-sheets.sh` | Two folders of cards held against each other; contact sheets |
| `share-walk.mjs`, `share-api.mjs <site>` | A journal page shared, opened and taken back, by hand and as each store build asks it; what must be refused |
| `saints-walk.mjs`, `calendar-walk.mjs`, `midnight.mjs` | The saints' pages, their days in the calendar, and a server whose clock runs over midnight |
| `start-walk.mjs`, `german-walk.mjs`, `german-source.mjs`, `language-walk.mjs` | Start here's seven steps, the German lines, both language menus |
| `brief.test.ts.txt`, `letters.test.ts.txt`, `brief-open.mjs`, `letters-open.mjs` | His daily email and the Sunday letters, written by the tree from made-up rows and opened. Take `.txt` off to run them with `vitest.config.mjs`: a `.ts` file here would be read with the site's own types |
| `panel-walk.mjs` | The notification panel, with its sending stopped |
| `weigh.mjs`, `weight-week.mjs`, `paint.mjs`, `front-moves.mjs` | Weight, how soon a page stands, and what moves, beside the live website's tree (`PORT_ON`, `PORT_OFF`, both served by `scripts/gate/website.mjs`) |
| `plus-moves.mjs`, `rose-moves.mjs`, `hero-probe.mjs`, `newcomer.mjs` | Small probes |
