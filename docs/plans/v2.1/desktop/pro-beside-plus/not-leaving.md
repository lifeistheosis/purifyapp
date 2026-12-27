# Who steps up to Pro is not leaving

**State: its checker's yes, December 27, 2026, 13:17 UTC (`check.md`), for round 2 as it stands then, tree `5a87742faa21`.** Not live: it waits for Edgar's typed yes. Finding F-64, and the safe half of F-65. One patch for the website's server alone: no SQL, no new word for a reader, nothing the apps call. Nothing of production was read or called: every member, and every answer of RevenueCat, is made up.

- **What a member sees today:** they have Plus and step up to Pro, so we turn that Plus off for them. Within a day an email asks "Would you tell us why?", since their membership "is set to end". Three days before Pro renews, a second one says that it ends. In the admin they count as leaving.
- **What they see with it:** neither. When they do turn Pro off, both come, as they should.
- **Before the push it wants Edgar's typed yes.** There is nothing in it for him to look at: two emails that go to the wrong people stay away.

**To lay it on:** `git apply --3way docs/plans/v2.1/desktop/pro-beside-plus/not-leaving.patch`. **It needs `after-check.patch` and `longer-plus.patch`.** It goes on with `gift-door.patch` under it or without.

## The fault

The row has one place for "it renews" and one for "their card failed". Once they have Pro, it speaks of Pro. The store's word that the old Plus will not renew was written there all the same.

## The mend

**1. While a Pro they bought runs, a word about Plus writes neither of the two** (`boughtPro`, `lib/premium/lifetimeBilling.server.ts`).

- **Bought or given** is told by the words we keep of every store (`plus_events`): a Pro that was bought runs to a day that a store named, and no store knows the day of a gift. Beside a given Pro the Plus is their own, so its words are written as today. So are they beside a Pro granted in RevenueCat's own dashboard, or bought with test money.
- **RevenueCat is not asked.** Its list can come an hour behind its own events, and this is written before it has our answer.
- **In Pro's last day** a word about Plus counts as Plus's own: the App Store charges for a step down up to a day early.
- Where the kept words can not be read, it is written as today.
- **When Pro is over** and the Plus beneath it runs on, F-61's mend writes whether that one renews.

**2. Whoever has Plus for life is not asked why they leave** (`lib/email/lifecyclePlan.ts`). They turn off the plan it took the place of, and the question names December 31, 2999 as its end. The word itself is still written for them: if they are ever given their money back, they are on the old plan until its last day, and the row then says rightly that it does not renew.

**3. A Plus that was charged a day early is turned off too** (F-65, `willCharge`). The App Store may charge for the next month up to a day before it begins, and RevenueCat then has another word for "it renews". Whoever bought Pro or Plus for life in that day was not told to cancel their Plus. Now they are, with the day of the charge after that one. The other half of F-65, a plan set to become another plan, is left on purpose: it may be the very Pro they chose.

## What stays as it was

- **Who stepped up before this is live keeps the wrong mark until Pro's next word,** at the latest its next renewal. On a yearly Pro that is one wrong "ends in three days" within the year. I left it: a statement that writes needs a yes of its own, and this is one email.
- **Three small things that the checker saw beside it,** all older: an end that is not told inside the App Store, a failed card that outlives its Pro, and one "why?" after money given back (F-73). With the store's name (F-71) and the plan's name in that email (F-72) they are one small patch, after round 2.
- **His counts of who is leaving** still take in whoever has Plus for life once the old plan is off (F-70, in the admin's own code).
- **A Pro bought before we kept the stores' words** (November 2026) has no word of its own yet, so it is taken for a given one until its next renewal, and a word about the Plus beneath it is written as today. A Pro on a free trial counts as bought: they chose it.

## Looked at with it, and not built

**F-62 and F-63, a word that comes late.** RevenueCat sends a refused word again for more than an hour, so an old one can land behind a newer one. The rule is found and stands in `docs/audit/findings.yaml`: a late word is passed over only where a newer word of the same product in the same store is kept, **and** its day is not later than the one that stands. Without the second half a purchase that was refused once could be passed over for good, and they would have paid and have nothing. About fifteen lines. They stay for F-53's patch, which reads the same words in the order of their time (the Overseer agrees, 09:44 UTC). It takes a word that we refused, so it is rare.

**The other half of F-65.** RevenueCat's "will change product" does not say what the plan becomes. It may be the Pro they chose, which must never be turned off.

## Proof

December 27, 2026.

| What | How it went |
|---|---|
| `not-leaving.mjs`, on the made-up house: the real webhook, and the real emails of the day | **With the patch 6 pass, 0 fail:** none of the 8 who stepped up is asked or told anything, and the 6 who then turn Pro off get both emails, once each. **Without it 3 pass, 3 fail:** all 8 are asked why they leave and told that Pro ends, the 6 are asked twice, and the 3 with Plus for life are asked |
| The tests of the webhook, the day's emails and the other plan (`givenPro`, `lifecyclePlan`, `lifetimeBilling`) | 312 pass. The new ones fail on the code without the patch |
| Each guard of it broken once | 11 of 11 turn a test red |
| Every test of `lib/billing`, `lib/email` and `lib/premium` | 1,036 pass, none fails |
| On round 2, over `gift-door.patch` | Goes on plainly, tree `a02f52ee5b79`. Types 0 errors, every unit test passes (19,586), lint 0 errors, the website builds, and `not-leaving` passes again on that build, 6 of 6 |
| The apps in readers' hands | Nothing they call has changed (`scripts/apps-compat.mjs` passes). The changed email rule is read by one page of the admin, which no app holds, so no export was made |

**Not checked:** the real RevenueCat. That the end of the old Plus comes as a word of Plus alone is what its documents say, and what the trial plays.

## For the checker

1. `not-leaving.mjs`, beside this file, is the trial on your bench: copy it into `../gift/check/`, then `CRON_SECRET=rehearsal node run.mjs <the tree> not-leaving`. It runs the day's emails eight times over.
2. Where I would push hardest: whether "a day that a store named" can ever be true of a given Pro (`boughtPro`), and Pro's last day, where a word about Plus counts as Plus's own.
3. A Pro that was bought, then lengthened by a gift of Pro, ends on a day that no store named. So it counts as given, and a word about the Plus beneath is written as today. I took that side on purpose: it is what happens today, and the other side could hide a plan that does end.
