# One design system for the whole app

N57 and N14 (`../notes.md`), his first: one shared system, then every page is drawn from it. Underseer of Suggestions, from January 1, 2027. Papers and pictures only: no app code is changed here.

| Part | What | Where | State |
|---|---|---|---|
| 1 | What is there: 22 looks on 13 screens, measured, and the pieces counted | `now.md`, pictures in `now/`, tools in `checks/` | Done, January 1 |
| 2 | The system: one page and its tables, with the real values | `system.md`, `roles.json` | In work |
| 3 | Today, Discover and Reading mode, before and after, in Dark, Light and a Garden look; N26's one picture | `screens/` | Then |

No other page is drawn before his yes to the system. After it, in this order: Today and the first steps, Discover with Search and the parishes, Settings and You, then Plus and the widgets.

## What part 1 says to the chats at work now

- **The fixes:** the shadow at the foot is `app/globals.css:15731`. The system wants none either, so taking it off now is right, and nothing has to come back. The same fade stands behind the reader's bar in every look: `app/globals.css:1897`.
- **Every chat that draws:** `checkMock` passes a screen whose words lie under something. Run `checks/seen.mjs` beside it.
