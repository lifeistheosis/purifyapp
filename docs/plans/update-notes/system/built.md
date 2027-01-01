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

## Step 2. One look on every page, and two voices for words

**Commit:** `501c19396` (the step), `8c7ea6c59` (with the branch as it stood). January 1, 2027.

**What stands now**

- A page, a card, a line and a word take their color from `app/looks.css` and from nowhere else, in all 22 looks. The older names (`--color-night`, `--color-paper` and the rest) point at the eleven.
- Words have two voices, ink and quiet, in place of a dozen shares of the ink. A word that lies on a picture is ink.
- The shadow at the foot of Dark's pages and the pictures behind the light looks are gone. The bars stand on the page's own color, and nothing is blurred behind them.
- Groups B and C of `build.md` are empty, and A holds one rule (the phone's own color scheme). What was found on the way is under "Found while building, and done here" in `build.md`; what waits for a drawing is in `left.md`.

**How it was proved**

| Looked at | Result |
|---|---|
| Every word on the 13 screens, and on 29 more addresses, in 22 looks (`checks/seen.mjs`: the word's own pixels beside the ground it stands on) | Every word holds its 4.5:1, but for three things that were so before: the words in the fade behind the floating buttons (step 3 takes the fade away), the two places in `left.md`, and Candlelight's "Prayers" in the top bar, 4.14, a bar that must not change |
| `checks/mock.mjs` on 12 of the 13 screens in 22 looks | 0 faults on eleven. Community has two that it had before and that are not about color: its profile button is 36px where 44 is asked, and "Start a discussion" keeps its words at the left in Arabic. Both wait for step 5, where those pieces are made once |
| Today's first screen and its two bars in Dark, True black and Candlelight, morning, evening, January 6, Arabic and large letters (`same.mjs`) | 11 of 11 the same, to the pixel |
| The website's front page, 4 widths, no look and Roses (`front.mjs`) | 8 of 8 the same. One section turns as the page goes down and was caught mid-turn in one picture; taken again, it is the same |
| By eye: Today, Discover, You, Settings, Community, Plus; 600 to 1920 wide, a phone on its side, Arabic, letters a third larger (`checks/wide.mjs`, new) | Nothing cut, nothing over anything |
| Types, lint | 0 errors |
| The whole unit suite, at `70a94cc63` | 20,177 passed, 0 failed, 10 skipped as before |
| The app's export, the website's build | Both pass |
| `scripts/apps-compat.mjs` | The website still serves the store builds, 1.9 and 2.0 |

**Tests:** the ones that held a look's own share of the ink now hold the two voices, through one helper (`lib/looks/__tests__/asWorn.ts`) that reads a look as a page wears it. `premiumPlanCardEarned.test.ts` went with the one rule it held.

**Not looked at:** a phone. `checks/mock.mjs` on the Reading mode page: its rows of small Bible pages did not finish in a quarter of an hour, and step 3 draws them another way, so it is measured then (`seen.mjs` did read its words in all 22). The first week's card as another chat changed it in the last merge went through its own tests and the push guard, not through a new export.
