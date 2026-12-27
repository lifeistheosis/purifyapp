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

To be read on or after January 1. Written on December 27 by the chat that checked the gift and the money mends. **It is no word on the mend.** Read the code first, then its builder's record, which has every command: `docs/plans/v2.1/desktop/gift-days/built.md`. Here is only what stands nowhere else.

- **Its two numbers for my measures are right.** I ran both myself on this very code, both halves on the last tree: `a-paying-member` 31 of 31, and 3 of 31 with `GIFT_DAYS=off`, as without the mend; `lives:gifts` 60 of 60.
- **Not run by anybody with the mend:** the lives of members without a gift, `lives:well`, `:crossed`, `:silent`, `:weeks`, `:forever` and `:stays`. They matter most: the webhook now keeps every member's word before it answers, and passes over a late one. The commands, and what they gave without the mend: `docs/plans/v2.1/desktop/pro-beside-plus/check.md`. Hold them against the `main` of that day.
- **Tried in memory alone, never on a true Postgres,** beside an opened gift: a free week, a plan moved between two accounts, two plans of one kind (F-69), a product whose name says neither Plus nor Pro, a word that could not be kept. And what becomes of a gift taken before December 27 (`takenBefore`): on the bench the counting day is always set back to 2020.
- **My measures count days and never hear what the reader is told.** So there is a third, `box-day`: is the day that the box names the day that stands two hours later? `GIFT_DAYS=2020-01-01 CRON_SECRET=rehearsal node docs/plans/v2.1/desktop/gift/check/run.mjs <the tree> box-day`, a minute. Both halves: 35 of 36. Part 1 alone: 34.
- **What fails there is one small fault, told to its builder.** They stepped up from Plus to Pro in another store, the old Plus is over, and with 52 days of Pro left they open 30 days of Plus. The box says "until 30 days from now". Within the hour the row says 82, so no day is lost. `computeGiftGrant` (`lib/gifts/grant.ts`) counts a given Plus from Plus's day alone; from the later of Plus's and Pro's it is 36 of 36, and the 917 tests beside it pass (in a copy). See that it went in, with part 1 if that goes alone. Without the mend, as live today, those 30 days are spent under the Pro. `who-lost-one.sql` names such a person and counts the gift whole.
- **A Plus bought beside a paid Pro is given back by the website itself.** A trial that sells one must also tell the store's word of the refund, or it finds a fault that is none. I did.
- **One run at a time, some seconds apart.** The bench is kinder than the true PostgREST in one thing: an upsert that names no conflict passes over every unique index. `docs/plans/v2.1/saved-places/check/run.sh` starts the true one.
