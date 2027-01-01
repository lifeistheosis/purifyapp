# One design system for the whole app

N57 and N14 (`../notes.md`), his first: one shared system, then every page is drawn from it. Underseer of Suggestions, from January 1, 2027. Papers and pictures only: no app code is changed here.

| Part | What | Where | State |
|---|---|---|---|
| 1 | What is there: 22 looks on 13 screens, measured, and the pieces counted | `now.md`, pictures in `now/`, tools in `checks/` | Done, January 1 |
| 2 | The system: one page and its tables, with the real values | `system.md`, `roles.json` | Done, January 1. It waits for his yes |
| 3 | Today, Discover and Reading mode, before and after, in Dark, Light and Roses; N26's one picture | `screens/` (its `README.md` is the short page for him) | Done, January 1. It waits for his yes |

**On his page since January 1, as three cards:** `system` (the colors and the pieces), `system-flowers` (where the flowers and the garland stand), `discover-light` (N26). If he says No to the flowers alone, the colors go on and the flowers keep today's place, without the shadow.

**After his yes, in this order.** Nothing before it.

1. The order for Updates, who build it once: the 22 blocks, the pictures and the signs, the pieces. One page a builder can follow, with the checks it must pass.
2. Today's rest and the first steps, drawn on it (N34, N33's story, N70).
3. Discover with Search and the parishes. Then Settings and You, then Plus and the widgets.

**To mend when the flowers are opened again:** two specks of the old print stand beside the roses, right of the pink one's lowest bud and left of the red one's stem (`screens/flowers.mjs`).

## What part 1 says to the chats at work now

- **The fixes:** the shadow at the foot is `app/globals.css:15731`. The system wants none either, so taking it off now is right, and nothing has to come back. The same fade stands behind the reader's bar in every look: `app/globals.css:1897`.
- **Every chat that draws:** `checkMock` passes a screen whose words lie under something. Run `checks/seen.mjs` beside it.

## What was checked

On the drawing itself: the app's own export with `screens/system.patch` on `dbd43f471`, at his phone's size, in all 22 looks.

| The check | What it says |
|---|---|
| `checks/prove.mjs`: every pair of colors the system allows | Holds in all 22 |
| `checks/mock.mjs`: `checkMock` with pixels, on the three screens | No fault in any of the 22, nothing left unmeasured. Allowed by name: one play mark, which points right in every language |
| `checks/seen.mjs`: the words as they are seen, with what lies over them | 3,058 words on the three screens in all 22: none under the rule. Today's app has 1,241 of 17,088 under it on part 1's 13 screens |
| `checks/slow.mjs`: a finger's sweep with the processor slowed six times, beside today's app | Half the frames come in 16 ms and 19 in 20 within 19 ms, before and after, on Today (Dark, Light, Roses) and Discover (Dark, Light) |
| `checks/paint.mjs`: the processor's time spent on painting, beside today's app | Today: Dark 128 ms against 122, Light 130 against 129, Roses 122 against 144. Discover: Dark 102 against 94, Light 88 against 93. Three runs of one build differ by as much. Discover's pictures take longer to open in Light: 193 ms against 143, for all of them together |
| By eye | The three screens in Dark, Light and Roses; 2026 Christmas and Linen; the evening; a feast day, its icon in its own colors; Arabic; letters a third larger; strong contrast; less motion, where nothing moves; a WebView that cannot print a drawing |
| The drawing's code | `tsc` and lint pass. `screens/system.patch` applies on its base and on the branch as it was at 15:24 UTC, and gives the same files |

**Not checked, since it is a drawing and not a build:** the iPhone, a tablet and a computer; the unit tests; every screen but the three (they change color with it, and part 1's walk is taken again when it is built).

**To look for yourself:** `checks/over.mjs` (a screen in any looks, scrolled, at any day and hour), `checks/ways.mjs` (another language, larger letters), `checks/odd.mjs` (an old WebView, strong contrast), `checks/calm.mjs` (less motion), `checks/at.mjs` (what stands at a point). Each says at its top how it is called.
