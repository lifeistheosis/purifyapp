# What is built

One part for each step of `build.md`: its commit, its proof, and what was not looked at. The newest is last.

## Step 1. Every look as eleven colors, each with one job

**Commit:** `fd3f70b4` (the step), `5b2a372f` (with the branch as it stood). January 1, 2027.

**What stands now**

- `lib/looks/roles.json`: the 22 looks. The one place a color is written. `scripts/looks-css.mjs` writes `app/looks.css` from it, and the test refuses a file written by hand.
- `app/pieces.css`: the pieces by name (`ui-row`, `ui-card`, `ui-full`), worn by nothing yet.
- The app's older names that stood in the way of the eleven have moved aside (`--color-old-*`, `--filled`, `--nth`, `--row`, `--second`).
- `Badge`, `Card` and `Divider` are gone. Nothing used them.

**Nothing changes to the eye.** That is the step's whole proof:

| Looked at | Result |
|---|---|
| 294 pictures of the app in every look, before and after (`checks/shoot.mjs`, `same.mjs`) | The same. 17 to 53 pixels differ at the rim of the picture on You, as they do between two takes of the *before* |
| The website's front page, 4 widths, no look and Roses (`front.mjs`) | 8 of 8 the same |
| `prove.mjs` on `app/looks.css` | Every pair of colors holds in every look |
| Types, lint | 0 errors |
| The whole unit suite | 20,209 passed, 0 failed, 10 skipped as before |
| The app's export, the website's build | Both pass |
| `scripts/apps-compat.mjs` | The website still serves the store builds, 1.9 and 2.0 |

**Not looked at:** a phone. The commits of other chats that came in with the last merge were run through the push guard (types, lint, the tests near them), not through a new export.
