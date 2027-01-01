# How to draw a page on the system

For every chat that draws: Commentaries, Theology, Community and the rest. A page is drawn in the app itself, with its real words, never by hand. It goes to Ven through the Overseer, one way and not three, before anything is built.

**1. Open the drawing.** BASE is the commit that `screens/README.md` names.

```
git worktree add <your scratchpad>/sys BASE && cd <your scratchpad>/sys && npm ci
node scripts/gate/export.mjs --platform android --allow-dirty     # three minutes: today's app, your "before". Move its out/ away
git apply <this folder>/screens/system.patch && git add -A && git commit -m "the system"     # never pushed
node scripts/gate/export.mjs --platform android --allow-dirty     # the app on the system. Draw your page here, then build again
```

Every tool below reads `APP_TREE` (that tree), `APP_OUT` (the "before", when you want it) and `PICS` (where pictures go).

**2. Draw with what is there.**

- A color is one of ten names: `--page --card --fill --line --ink --quiet --accent --on --red --green`. Never a share of one, never a number.
- The pieces by name, all on one page: `screens/kit.webp`. Their markup is in `checks/kit.mjs`, their values in `app/system-pieces.css`, part 9b.

| Name | Piece |
|---|---|
| `ui-heading`, `ui-line`, `ui-text`, `ui-caption` | A section's name, its one quiet line, text, a caption |
| `ui-card`; `ui-group` with `ui-row`, `ui-words`, `<small>` | A card. Rows, with an icon, a `ui-plate` or a `ui-face` before the words |
| `ui-full`, `ui-quiet`, `ui-icon` | The one full button of a screen, a quiet one, an icon alone (`data-over` on a picture) |
| `ui-choice`, `ui-chip`, `ui-switch`, `ui-check`, `ui-field`, `ui-track` | One of a few, a filter, on and off, chosen, a field, how far along |
| `ui-sheet` | What comes up from below. No blur |
| `<Print>` beside an `<img className="printed">` | Our own drawings, in the look's colors. Never an icon, a painting or a photograph |

- Your page's own styles go in one file of its own. The top bar and the tab bar stay as they are. What no piece can do, say in one line to the chat of the system, before you make a new one.

**3. What it must pass.** Each takes your page's address, `/bible/` here.

| Command | It passes when |
|---|---|
| `node checks/mock.mjs a.json /bible/` | No fault in any of the 22 looks |
| `node checks/seen.mjs b.json /bible/` | No word under the rule, with all that lies over it |
| `node checks/ways.mjs ar ar 1 default,rose /bible/` and `... big en 1.35 ...` | In Arabic, and with letters a third larger, nothing is cut and nothing lies on another |
| `node checks/cut.mjs /bible/`; a card or a sheet with what opens it | On the narrowest phone, with the phone's largest letters, no word runs off the screen |
| `node checks/odd.mjs /bible/`, `node checks/calm.mjs /bible/` | Strong contrast, an old phone and less motion each give a whole page |
| From a tree with its `node_modules`, alone: `node scripts/slow-phone.mjs /bible/ --out <after> --against <before> --times 4 --with docs/plans/update-notes/system/checks/reader.mjs`; a sheet or a card by `--tap` | It moves as evenly as today, the processor slowed six times |
| By eye | Dark, Light, Roses, 2026 Christmas; 768 and 834 wide and a phone on its side; each state a card can have (waiting, kept, put away) |

**4. Show it** in Dark and one light look: `node checks/shoot.mjs before /bible/ default,parchment 2.8125` on the "before", the same with `after`, then `node checks/beside.mjs <your folder> bible /bible/`. That is one sheet, and the halves for the slider on his page. A few words with it: what changes, why, what he gives up.

**5. Save it before each turn ends:** `git add -N . && git diff --binary HEAD > <your folder>/<page>.patch`, pushed. It holds your page alone, since the system is committed under it.
