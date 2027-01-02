# One design system for the whole app

N57 and N14 (`../notes.md`), his first: one shared system, then every page is drawn from it. Underseer of Suggestions, from January 1, 2027. Papers and pictures only: no app code is changed here.

| Part | What | Where | State |
|---|---|---|---|
| 1 | What is there: 22 looks on 13 screens, measured, and the pieces counted | `now.md`, pictures in `now/`, tools in `checks/` | Done, January 1 |
| 2 | The system: one page and its tables, with the real values | `system.md`, `lib/looks/roles.json` | **His Yes, January 1, 15:55 UTC** |
| 3 | Today, Discover and Reading mode, before and after, in Dark, Light and Roses; N26's one picture | `screens/` (its `README.md` is the short page for him) | **His Yes, the same minute:** the system, the flowers at each page's end, Discover's light |
| 4 | The order for the builder: the files, six steps, what goes and what it was for, what must not change, what proves it | `build.md` | Done, January 1 |
| 5 | How every other chat draws its page on the system, with the pieces by name | `draw.md`, `screens/kit.webp` | Done, January 1 |
| 6 | Today whole: what stands under the picture and the readings (N33, N34, N5, N21, N32), and the streak's flame with its three movements | `today/` (its `README.md` says how each note stands), `flame/` | **His Yes, January 1:** the page, 20:18 UTC; a verse to learn and the streak, 22:02 UTC; the saint's story, 23:54 UTC. **In the app since January 2** |

**After it, in the app at once** (`../all-in.md`, January 2: the build in his hand is how he sees a design):

| What | Notes | Whose |
|---|---|---|
| The sheet "What will you learn?", then the first steps | N32, N70 | This chat |
| Settings whole, with Security; the two notes this system answers | N10, N11, N40; N14, N57 | The builder of the one design |
| Discover with Search, the parishes, the page for a friend | N18, N26, N28, N29, N30 | Suggestions: Discover |
| A reader's own pages: the journal, the Florilegium, Plus, what was kept | N12, N13, N72, N86 | Suggestions: own pages |
| The widgets, with the verse to learn's | N71, N73, N32's widget | The fixes |

**Mended since he saw it:** the specks beside the roses are gone (`screens/flowers.mjs`); in Dark, True black and Candlelight the top bar, the tab bar and Today's first screen are today's own to the pixel; the first week's card, which got his Yes the same day, wears the system; a drawing's print takes the sharper of its two files; on a tablet, a computer and a phone's side, Today's picture and Reading mode's page stand as they should (`screens/wide-pages.patch`, for the builder; `screens/wide-pages.webp`).

## What part 1 says to the chats at work now

- **The fixes:** the shadow at the foot is `app/globals.css:15731`. The system wants none either, so taking it off now is right, and nothing has to come back. The same fade stands behind the reader's bar in every look: `app/globals.css:1897`.
- **Every chat that draws:** `checkMock` passes a screen whose words lie under something. Run `checks/seen.mjs` beside it.

## What was checked

On the drawing itself: the app's own export with `screens/system.patch` on its base, at his phone's size, in all 22 looks.

| The check | What it says |
|---|---|
| `checks/prove.mjs`: every pair of colors the system allows | Holds in all 22 |
| `checks/mock.mjs`: `checkMock` with pixels, on the three screens, and on the first week's card in five of its states | No fault in any of the 22, nothing left unmeasured. Allowed by name: one play mark, which points right in every language, and a look's tile, which wears its own colors |
| `checks/seen.mjs`: the words as they are seen, with what lies over them | 5,456 words on the three screens and their ends, in all 22: none under the rule. Today's app has 1,241 of 17,088 under it on part 1's 13 screens |
| `checks/same.mjs`: pixel by pixel beside today's app | Today's first screen, the top bar and the tab bar in Dark, True black and Candlelight: 0 differences. In Dark and True black also in the evening, on January 6, in Arabic and with letters a third larger |
| `checks/slow.mjs`: a finger's sweep with the processor slowed six times, beside today's app | Half the frames come in 16 ms and 19 in 20 within 19 ms, before and after, on Today (Dark, Light, Roses) and Discover (Dark, Light) |
| `checks/paint.mjs`: the processor's time spent on painting, beside today's app | As today, within what runs of one build differ by: Today in Dark 128 ms against 122, Discover in Dark 76 against 70, in Light 80 against 93. Discover's pictures open in 140 ms against 132, for all of them together: a print and its picture are one file now |
| `checks/wk.mjs`: the iPhone's engine, as Ubuntu builds it | A drawing is printed there as here: Today and Discover in Dark, Light, Roses and 2026 Christmas (`screens/iphone-engine.webp`) |
| `checks/kit.mjs`: the pieces by name, on one page | No fault in any of the 22 |
| By eye | The three screens in Dark, Light and Roses; 2026 Christmas and Linen; the evening; a feast day, its icon in its own colors; Arabic; letters a third larger; strong contrast; less motion, where nothing moves; a WebView that cannot print a drawing |
| The drawing's code | `tsc` and lint pass. 15 of the app's tests fail on it, each for a thing his yes changes (`build.md`) |

**Not checked, since it is a drawing and not a build:** Ven's own iPhone, a real tablet, a real computer (their sizes were looked at in a browser); every screen but the three. `build.md` says who looks, and when.

**To look for yourself:** `checks/over.mjs` (a screen in any looks, scrolled, at any day and hour), `checks/ways.mjs` (another language, larger letters), `checks/odd.mjs` (an old WebView, strong contrast), `checks/calm.mjs` (less motion), `checks/at.mjs` (what stands at a point), `checks/sheet.mjs` (pictures in rows with their words, as one file). For a story: `checks/story.mjs` (its cards in any look, size and language, with or without a connection), `checks/turn.mjs` (a turn slowed ten times, frame by frame), `checks/slow-story.mjs` (the frames an older phone loses), `checks/wk-story.mjs` (the iPhone's engine). `checks/old.mjs` shows any screen as an iPhone on iOS 15 draws it, beside a phone of today. Each takes any address of the app, and says at its top how it is called.
