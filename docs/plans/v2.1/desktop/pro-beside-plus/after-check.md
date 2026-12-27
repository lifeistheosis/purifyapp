# A Pro just bought is never written away, and what else the checker of F-58 left

**State: the checker's yes, December 27, 2026, 06:58 UTC, and again at 08:01 UTC with its three small wishes in: nothing is left of what it had found (`check.md`).** Finding F-60, and the narrow hole of F-58. One patch for the website's server alone, over what is live. No SQL, and nothing the apps call. Nothing of production was read or called: every member, and every answer of RevenueCat, is made up.

- **What a member would have seen:** they step up from Plus to Pro in the App Store, two words of the store cross on the way, and the Pro they just paid for is gone from their account. They keep Plus to the end of the old plan, and then have nothing until Pro renews.
- **What they see now:** nothing. The Pro stays.
- **Two things are Edgar's before the push:** the words of one new email (below), and one line of a rule (`.claude/rules/data.md`, below).

**To lay it on:** `git apply --3way docs/plans/v2.1/desktop/pro-beside-plus/after-check.patch`. It goes on over `main` as it stands (`711110531`), so it can go up alone. It shares no file with any patch that waits, so in a round's file it can stand anywhere after `pro-beside-plus.patch`. **The fault is live until it is up.**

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

**How the row is written.** It is changed where it stands. With no row, one is made; if another word made it a moment before, that one is changed. If making it is refused for any other reason, nothing is written in another way: RevenueCat is answered with an error and sends the word again, for more than an hour. One upsert would be shorter and wrong: the table's two guards (Plus for life, the free week) read the day of Pro off the row they are handed, an upsert hands them the new values alone, and a free week that waits for a plan to end would begin while Pro runs.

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

## After the checker's word

Its yes was over tree `0f002134`. Five files differ from what it read, none by more than a few lines:

| It said | Now |
|---|---|
| **1.** A member's very first plan can still lose its Pro: when making the row fails, or its answer is lost, the table's own function wrote the whole row, "no Pro" with it (46 of 120) | The function is out of `writeGrant` (`lib/billing/webhookGrant.ts`), as it tried in a copy. The word comes again and then the row is there. **On its own bench 270 of 270**, wherever a row can be made at all. In the 60 where none ever can, nothing is lost: the word waits at RevenueCat. (That is why six lines of its part `cross` now say 45 of 55, as it foretold.) |
| **2.** A trial of Pro whose next period is charged already, and is Plus's, read as "they pay" | "Not known", so he is told (`paysForPro`, `lib/premium/lifetimeBilling.ts`). Of a trial, the next period alone is paid |
| **3.** No test saw the new email's button, or the line in his log | Both are held (`givenPro.test.ts`) |

The three test files are `webhookGrant.test.ts`, `lifetimeBilling.test.ts` and `givenPro.test.ts`. The tree over `main` is now `5be162f865b7755bd6396c0ec26658b81894a9dd`, and round 2 with it `e710f741070ac651b5562d426e7ea224b81dccb2`.

## Proof

Each on the final code, laid over the live tree, December 27.

| What | How it went |
|---|---|
| Types, lint, the whole unit suite | 0 errors, 0 errors, 18,980 pass and none fails. After that run two test files gained a line each; they ran again, and pass |
| The new tests on today's live code | They fail where they should: 15 of 86, 8 of 9, 13 of 18, 2 of 8 and 5 of 37. The one that crosses the two words does it in every order their steps can fall |
| Each guard broken once, by hand | 54 breaks: 53 turn a test red. The other changes a value that nothing reads (Pro's day, handed back for a row that a word about Pro has just made) |
| The checker's bench: a real database with every migration, the real webhook, a made-up RevenueCat | `pro-beside-plus` 32, `cannot-say` 56, `breaking` 32, and of `two-words` the parts `trial` 15, `unread` 24 and `ahead` 7: all pass. `cross`: 330 of 330 with a row, 270 of 270 for a first plan |
| `same.mjs`: the write as it is today against the new one, on made-up twins in every state that a row, a free week and Plus for life can be in | 1,500 of them and their twins, 3,753 events: the same days, the same source, the same free week and the same answer, every time, and each row put back alike when the weeks end. 21 times it met the corner named above |
| `for-life.mjs`: Plus for life, this tree against today's | Asked 747,450 times, and never a different answer |
| The website's build | It builds |
| `scripts/apps-compat.mjs` on `main` with this patch, and on round 2 with it | It passes for 1.9 and 2.0: nothing they stream or call is lost |
| Laid over `main` and over `round-2.json` (as at 07:30 UTC) | It goes on clean, and so does every patch of the round after it. On the round's own tree the types are clean |

**Not checked:** the real RevenueCat. How near two words of one member land in life. Whether anybody has lost a Pro this way: the last rows of `../gift-days/what-the-stores-say.sql` count them, for him alone, and `give-back.sql` puts them right at a typed yes of its own (`longer-plus.md`, "Those who were hit before it is live"). The apps' export was not built, since no page, style or code of theirs is touched.

**`same.mjs`** runs on the checker's bench: copy it into `../gift/check/`, and run it with `OLD=<a tree of today's code>`.

## Seen, and left

Each has its own number in `docs/audit/findings.yaml`. All are older than both mends, and live.

- **F-61, mended since, in the patch over this one (`longer-plus.md`).** Somebody who has paid for a year of Plus and takes a month of Pro on top loses the rest of the year when Pro ends, though our own email told them "The time you paid for still runs". The same after a free week of Pro they do not go on with.
- **F-66, this fault by another door, mended too (`gift-door.md`):** a gift that is opened in the same moment writes off a Pro just bought. The gift's checker found it.
- **F-64.** Somebody who steps up to Pro is asked by email why they are leaving, and later told that their Pro ends, though it renews.
- **F-62 and F-63,** numbers 2 and 3 of the older list: a late word of a failed card takes paid days away; a late renewal says that a plan renews which was turned off. One comparison cures both, but it stands before every write, so it wants a patch of its own.
- **F-65.** A Plus that is charged a day ahead, or is set to become a year, is not seen as one that will charge. It is caught when it does.
- Without a number: at a step up, word of the change that comes first, with a day already past, can begin a free week that was waiting, so that it runs beside Pro.

`next-tests.patch` lays one test over `longer-plus.patch`, for F-64, two cases. They fail until it is mended.

**The mend of F-53 lies over this one.** It changes the same write, for members with an opened gift (`../gift-days/README.md`).
