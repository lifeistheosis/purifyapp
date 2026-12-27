# Hand-over: Admin, 2026-12-27

Written by the chat that built the gift's email and box, and Traffic on a phone (session_01VuYTwdjzxUSLd4AhtedL78). **Its app code is on the branch as patches alone**: it is held until 2.1's commit is named (`docs/NOW.md`). No email was sent and no gift was given.

## Done

- **The gift of Plus, its box and its email** (note 6): `docs/plans/v2.1/desktop/gift/`, `gift.patch` and then `after-check.patch`. Before he sends one, he reads what the reader gets, or why no email goes. Its checker's yes, with the mends: `gift/check.md`.
- **Traffic on a phone, and the bar on all 15 pages:** `docs/plans/v2.1/desktop/traffic/`, `traffic.patch`. Its checker's yes: `traffic/check.md`. What changes on a computer is in its README.
- Both stand in round 2 (`docs/plans/v2.1/desktop/round-2.json`), not live. The round goes up at his "put it live".
- **They take the place of the older drafts** in `docs/plans/v2.1/`: `gift-email/`, `gift-box/`, `traffic-phone/`. Never lay those as well.

## Open

**To build, each at its own yes.** Each lies clean on round 2 with Traffic (tried on December 27, one at a time; neither was built there). Then every check of `docs/OPERATIONS.md`, "Done means proved", and a look by a chat that did not build it.

| What | His yes | The next step |
|---|---|---|
| Why members leave (note 8) | To the drawing: given, December 26. Its SQL waits for his typed yes, in the Overseer's chat | `docs/plans/v2.1/leave-reasons/`: `draft.patch`, and `reasons.sql` into the migrations' folder |
| The leaderboard (note 36) | The same | `docs/plans/v2.1/leaderboard/`: the recording first, since a day not recorded cannot be had later. Then `draft.patch` |

**The rest:**

| What | Whose | The next step |
|---|---|---|
| Money: a gift lost to one who pays (F-53), and F-60, F-61 | Another chat's: the row "Admin" in `docs/NOW.md` | `docs/plans/v2.1/desktop/gift-days/`, `pro-beside-plus/`. Once F-53 is mended, the line `pays` goes from `lib/gifts/noLetter.ts` and `letter.ts`. **Who reads that mend: the last section here** |
| Pro given to one with Plus for life whose old Plus still renews: the email says that nothing is charged | This section, after 2.1 | `docs/plans/v2.1/after.md`. Say it in the email, or to him before it goes |
| Traffic: five small points, a word past the edge at 320 and 330 wide first | This section, after 2.1 | `traffic/check.md`, "Small points, for later" |
| The old box and its bell | This section, the day round 2 is live | To the Vault: `gift/kept/README.md` |
| New readers and In use | This section, after Traffic is live | A drawing for each. Until then they keep today's insides |
| Money, Revenue: with "All the money by month" open, the page is 404 wide on a phone | This section, not begun | A small mend. Live today |
| The eye leaves some figures readable | This section, not begun | Traffic is done. Onboarding and Screens are not; Content and the shop were not looked at. "BLUR FOR EVERYTHING" in `admin-theme.css` misses text in a button or a bare span: `SENSITIVE` (`lib/admin/streamer`) hides anything |
| The panel's older halo (`--adm-lit`, `--adm-glow`, `--adm-heat-hot`; `.lit` in `needed.module.css`) | His word | His pick of 2026-10-30, and "No spotlight, no glow" is newer. A test holds it (`dailyParts.test.ts`) |
| Small: Messages quotes our whole letter under a reply by email, and shows a request's number twice on a phone; three pairs of text sizes half a pixel apart in `components/admin/parts.tsx`; the search finds only the side he is on | This section, not begun | With the next page drawn |

**For other sections, seen on December 26:**

- **Any new table names the server's rights in its SQL** (`grant ... to service_role`): `leave-reasons/reasons.sql`, `prove.sh`.
- **The App Store does not find Purify** for fifteen words in five languages: the leaderboard's README.
- **The kit's own check fails** (`node docs/brand/kit/check.mjs`): its page template is behind, and `email/brief.html` uses three colours that are not the app's.
- **"Your plan" is faint over the icon's scroll** in the app, about 4 to 1.

## What misleads

- **The admin is not in the app's export.** Draw it on `next dev` at `/admin/shell-preview`, with made-up figures (`sample.mjs`). A real figure never goes into a picture, nor another app's name.
- **To try it with a database:** `gift/check/run.mjs <tree> <walk> --built`. The build wants `NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321`. The checkers' Traffic walks want a run each: two in one run fail on "schema already exists". Three of them ask for what was right before the mends (`traffic/check.md`).
- **Vitest does not see a type error.** A test can pass and stop the build: run the typecheck after the last test is written.
- After `next dev` or a build, and in a new tree, run `rm -rf .next && npx next typegen` before the types.
- **An older tree's build lacks the classes a patch took out.** Laid on by hand to compare, they do nothing.
- **A reply by email quotes our whole letter.** Never look for a word in it.
- **A patch that reads a new table fails `tablesInFolder.test.ts`** until its SQL stands in the migrations' folder.
- **A smaller control for a computer is written `lg:pointer-fine:`,** never `lg:` alone.
- **The map tells a double tap by the clock.** Let a frozen clock run (`page.clock.install`).
- `.adm-topbar` and the admin's headings have rules that beat a class. Measure what is drawn.
- An owner's page belongs in a branch of its own in `AdminShell.tsx`, never in `COMPONENTS` (`rail.test.ts`).
- **Apple's search feed refuses quick questions.** One at each heartbeat is safe.
- **A link in an email goes through `/go/`** (`lib/links/go.ts`).

More: `docs/handoffs/admin-panel.md`, `docs/plans/v2.1/admin-next/`.

## For whoever reads the lost gifts' mend (F-53)

To be read on or after January 1. Written on December 27 by the chat that checked the gift and the money mends. **It is no word on the mend:** I proved that these measures run, and found one small fault on the way. Read the code before its builder's record (`docs/plans/v2.1/desktop/gift-days/`).

**Put `GIFT_DAYS=2026-01-01` before every run.** The bench lets days go by by moving each date into the past, and the mend leaves alone a gift that was taken before December 27 (`COUNTS_FROM`). Without it 28 lines fail that are right. The switch, and that day itself, want trials of their own.

`GIFT_DAYS=2026-01-01 CRON_SECRET=rehearsal node docs/plans/v2.1/desktop/gift/check/run.mjs <the tree> <trial>`, on the last tree (`d687d531`) with both halves on it, where they lie clean:

| Trial | It asks | With the mend | Without |
|---|---|---|---|
| `a-paying-member`, a minute | Are all of a payer's gift days there once the plan is over? | 31 of 31 | 3 of 31, with `GIFT_DAYS=off` too |
| `lives:gifts`, with `LIVES=60 DAYS=45 SEED=61` before it, five minutes | The same, every evening of made-up lives | 60 of 60 | 20 of 60 |
| `box-day`, a minute | Is the day that the box names the day that stands? | 35 of 36: below | |

The list of guards to break: `node docs/plans/v2.1/desktop/gift/check/breaks.mjs ../../../gift-days/trial/breaks <the tree>`. There are 128, about 20 seconds each. I broke one, and it was noticed.

**The fault, told to its builder.** Pro is turned off and still runs, an older Plus in another store is over, and they open a gift of Plus. The box says "until 30 days from now", though Pro alone runs 52 days more. Within the hour the row has it right, 82. No day is lost; the box says what is not so. An older app's box says it beside a Pro that renews, too. One line in `computeGiftGrant` (`lib/gifts/grant.ts`) mends both: a given Plus counts from the later of the two days, Plus's and Pro's. Tried in a copy: 36 of 36, and the 917 tests beside it pass. See that it went in.

- **With the mend, nobody has tried on a true Postgres,** beside an opened gift: a free week, a plan moved between two accounts, two plans of one kind (F-69), a product whose name says neither Plus nor Pro, a word that could not be kept. Its builder's tests hold them on a made-up database in memory (`daysWebhook.test.ts`).
- **It touches every member, gift or not:** the webhook keeps each word before it answers, and passes over a late one (F-62, F-63). So the older trials run again, held against the `main` of that day: `lives:well`, `:crossed`, `:silent`, `:weeks`, `:forever`, `:stays`, then `pro-beside-plus`, `plan-ends`, `two-words`, `cannot-say`, `breaking`, `who`, `once`, `none`, `keeps`. What they gave: `docs/plans/v2.1/desktop/pro-beside-plus/check.md`.
- **A Plus bought beside a paid Pro is given back by the website itself.** A trial that sells one must also tell the store's word of the refund, or it finds a fault that is none. I did.
- **The bench:** one run at a time, some seconds apart. It is kinder than the true PostgREST in one thing: an upsert that names no conflict passes over every unique index. `docs/plans/v2.1/saved-places/check/run.sh` starts the true one.
- What `gift-days/trial/README.md` asks of `a-paying-member` and its clock is done.
