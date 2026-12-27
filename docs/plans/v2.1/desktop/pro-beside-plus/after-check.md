# A Pro just bought is never written away, and what else the checker of F-58 left

**State: finished by its builder, December 27, 2026, 05:58 UTC. Waiting for the same checker.** Finding F-60, and the narrow hole of F-58. One patch for the website's server alone, over what is live. No SQL, and nothing the apps call. Nothing of production was read or called: every member, and every answer of RevenueCat, is made up.

- **What a member would have seen:** they step up from Plus to Pro in the App Store, two words of the store cross on the way, and the Pro they just paid for is gone from their account. They keep Plus to the end of the old plan, and then have nothing until Pro renews.
- **What they see now:** nothing. The Pro stays.
- **Two things are Edgar's before the push:** the words of one new email (below), and one line of a rule (`.claude/rules/data.md`, below).

**To lay it on:** `git apply --3way docs/plans/v2.1/desktop/pro-beside-plus/after-check.patch`. It goes on over `main` as it stands (`46d83cb2c`), so it can go up alone. It shares no file with any patch that waits, so in a round's file it can stand anywhere after `pro-beside-plus.patch`. **The fault is live until it is up.**

## What changed

| | Today | With the patch |
|---|---|---|
| **F-60** | The webhook reads the member's row, then writes all of it back. A word about Plus puts back the "no Pro" it read a moment before | It writes only the columns the word speaks for: about Plus, the day and the source of Plus; about Pro, the day of Pro as well. Nothing is read first, so nothing old can be written (`writeGrant`, `lib/billing/webhookGrant.ts`) |
| **The hole in F-58** | A Pro charged for its next month before this one ends read as "they pay for no Pro" in those hours | The next period counts once it is charged for. If it is another product's, the answer is "not known", and he is told |
| **Three guards had no test** | | Each has one: the store Pro was bought in is handed on; a free trial of Pro turns no Plus off; RevenueCat's list is asked for whole |
| **4.** One charge told twice in one instant | The member may read "We will refund it", and he may be asked to refund by hand, though it went back | Words that are true either way |
| **5.** A free trial of Plus begun beside a Pro they pay for, or beside Plus for life | "We refunded a charge", and his phone says "was charged". Nothing was | The trial is turned off before it charges, or in the App Store they are asked to do it, and the words say that nothing was charged |
| **6.** Plus for life that cannot be read when an old Plus renews | Taken for "no": the charge stands and nobody hears | RevenueCat is asked to send the word again, as for the row |

Numbers 4 to 6 are those of the older list in `check.md`. **Number 5 goes one step past words:** there is no charge to give back, so the trial is turned off, which is what his rule does with any Plus that a higher plan replaces. If RevenueCat does not list the trial yet, his phone rings, once.

**How the row is written.** It is changed where it stands. With no row, one is made; if another word made it a moment before, that one is changed; if making it is refused for any other reason, `upsert_entitlement` writes it, as today. One upsert would be shorter and wrong: the table's two guards (Plus for life, the free week) read the day of Pro off the row they are handed, an upsert hands them the new values alone, and a free week that waits for a plan to end would begin while Pro runs.

**One thing differs from today, in a corner:** when a free week takes over a row that was marked a comp, `auto_renew` is cleared, as the week's own rule says. Today's write goes through that rule twice and misses it. No day differs.

## The rule that names one function

`.claude/rules/data.md` says "Entitlements are written by the service role alone, through `upsert_entitlement`." That function writes every column it takes, so it cannot write only some. This patch writes the row directly, with the service role, as three places on `main` do already: the comp, renewal on or off, and the length of Pro. **The rule is Edgar's to change.** Proposed: "Entitlements are written by the service role alone. An event or a grant writes only the columns it speaks for." The other way is a new database function, which is SQL and gives nothing more.

## The new words

**A new email,** when somebody who has Plus through a higher plan begins a free trial of Plus. It is built like the others beside it: one heading, a quiet line or two, one button.

![The new email, turned off for them and theirs to cancel, and the changed sentence](after-check-emails.jpg)

> **Subject:** About your free trial of Plus
> **Heading:** You already have Plus
> You began a free trial of Plus on the website (in Google Play, in the App Store), though you already have Purify Plus. Nothing was charged.
> We have turned it off, so it will not charge you. Your Plus carries on, and there is nothing you need to do.
> **Button:** Your account

In the App Store, and in Google Play if it could not be turned off, the second line is: "Please cancel it in the App Store before the trial ends, so that it does not charge you. Your Plus carries on either way." The button opens that store. On the website, if it could not be turned off, it is "We will turn it off, so it will not charge you", and his phone has rung.

**One sentence changed,** in "You were charged for Plus you already have", when RevenueCat has not confirmed the refund: "The money goes back to you, and that subscription ends. There is nothing you need to do." It was "We will refund it and end that subscription; there is nothing you need to do."

**On his phone:** "A member who already has Plus was charged on Google Play, and RevenueCat has not confirmed a refund. It may have gone back already: look there, and refund it if it has not. The audit log names the account." Of a trial nobody could check: "A member who has Pro began a free trial of Plus, and RevenueCat could not say whether they pay for that Pro. Nothing was charged yet, and nothing ended. If they do, turn the trial off there; the audit log names the account."

## Proof

Each on the final code, laid over the live tree, December 27.

| What | How it went |
|---|---|
| Types, lint, the whole unit suite | 0 errors, 0 errors, 18,947 pass. After that run only three test files changed; they, and every test of money, mail, gifts and the admin, ran again |
| The new tests on today's live code | They fail where they should: 15 of 86, 6 of 7, 13 of 18, 2 of 8 and 5 of 37. The one that crosses the two words does it in every order their steps can fall |
| Each guard broken once, by hand | 50 breaks, and each turns a test red |
| The checker's bench: a real database with every migration, the real webhook, a made-up RevenueCat | 32, 56 and 32 pass, none fails. **The step up from Plus to Pro, the payment's word first: the Pro is lost 0 times of 12 at each of eight distances.** `check.md` had 142 of 144 |
| `same.mjs`: the write as it is today against the new one, on made-up twins in every state that a row, a free week and Plus for life can be in | 1,500 of them and their twins, 3,767 events: the same days, the same source, the same free week and the same answer, every time, and each row put back alike when the weeks end. 11 times it met the corner named above |
| `for-life.mjs`: Plus for life, this tree against today's | Asked 747,450 times, and never a different answer |
| The website's build | It builds |
| `scripts/apps-compat.mjs` on `main` with this patch | It passes for 1.9 and 2.0: nothing they stream or call is lost |
| Laid over `main`, over the branch, over `two-small.json` and over `round-2.json` (each as at 05:40 UTC) | It goes on clean. On both rounds the types are clean and every test of money, mail, gifts, the shop and the admin passes |

**Not checked:** the real RevenueCat. How near two words of one member land in life. Whether the live database lets the service role make a row directly; if not, the function does it, as today, and only two first plans bought in the same instant could still cross. Whether anybody has lost a Pro this way: the question that finds them is the last row of `../gift-days/what-the-stores-say.sql`, for him alone. The apps' export was not built, since no page, style or code of theirs is touched.

## For the checker

Your own files were not touched. On this patch they need five small changes, tried here in a copy:

1. `breaking.mjs`, part "refused": the write is now `{ method: "PATCH", path: "/rest/v1/entitlements$" }`, in place of `POST /rpc/upsert_entitlement$` (three times), and the line "cannot be read" goes, since nothing is read before the write.
2. In it, the case of number 6 must send the word again after the 500, as RevenueCat does.
3. In it, the count of wrong words looks at the subject, "You were charged for Plus you already have". That stays, and is true. The body and the ring are what changed.
4. `for-life.mjs`: `plusTrialOffEmail` joins the stand-in names of `@/lib/email/templates/account`.
5. `same.mjs`, beside this file, holds the live write against the new one on twins, on your bench: copy it into `../gift/check/`, and run it with `OLD=<a tree of today's code>`.

## Seen, and left

Each has its own number in `docs/audit/findings.yaml`. All are older than both mends, and live.

- **F-61, and I would mend this next.** Somebody who has paid for a year of Plus and takes a month of Pro on top loses the rest of the year when Pro ends, though our own email told them "The time you paid for still runs". The same after a free week of Pro they do not go on with. There is a cure without SQL.
- **F-64.** Somebody who steps up to Pro is asked by email why they are leaving, and later told that their Pro ends, though it renews.
- **F-62 and F-63,** numbers 2 and 3 of the older list: a late word of a failed card takes paid days away; a late renewal says that a plan renews which was turned off. One comparison cures both, but it stands before every write, so it wants a patch of its own.
- **F-65.** A Plus that is charged a day ahead, or is set to become a year, is not seen as one that will charge. It is caught when it does.
- Without a number: at a step up, word of the change that comes first, with a day already past, can begin a free week that was waiting, so that it runs beside Pro.

`next-tests.patch` lays two tests over this patch, for F-61 and F-64, eight cases in all. They fail until those are mended.

**The mend of F-53 lies over this one.** It changes the same write, for members with an opened gift (`../gift-days/README.md`).
