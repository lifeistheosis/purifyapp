# A Pro that was given, beside a Plus they pay for

**State: live since December 27, 2026, 04:36 UTC (`main`, `46d83cb2c`), after its checker's yes (`check.md`).** Finding F-58. One patch, for the website's server alone: no SQL, no new word for a reader, nothing the apps call. Nothing of production was read or called for it: every member, and every answer of RevenueCat, is made up.

**Four patches lie over it, each of its own, in this order. None is live yet, and each waits for Edgar's typed yes:**

| | What it mends | Where it stands |
|---|---|---|
| `after-check.patch` (`after-check.md`) | A Pro just bought is lost when two words of a store cross (F-60), and what the checker of this one left | Its checker's yes, twice, the last at 08:01 UTC |
| `longer-plus.patch` (`longer-plus.md`) | A Plus they paid for is lost when a shorter Pro on top of it ends (F-61). **It needs `after-check.patch`** | In round 2 since 08:45 UTC, with the same checker |
| `gift-door.patch` (`gift-door.md`) | A gift that is opened writes over what a store has just written (F-66). **It needs three: `../gift/gift.patch`, `after-check.patch` and `longer-plus.patch`** | **Not to be laid on yet.** Its trials found one order of two taps in which a gift counts twice, December 27, 09:08 UTC. The mend is being built |
| `not-leaving.patch` (`not-leaving.md`) | Who steps up from Plus to Pro is asked why they are leaving, and told that Pro ends (F-64). **It needs `after-check.patch` and `longer-plus.patch`**, and goes on with `gift-door.patch` or without | Built, and its trial passes. The whole suite and the website's build come next, then its checker |

`give-back.sql` is for those who were hit before the mends are live. It writes, so it wants a typed yes of its own.

- **What a member would have seen:** they pay for Plus, are given Pro, and within two renewals an email says they were charged twice, their own payment goes back and their Plus is ended (on Apple, they are told to ask Apple for the money). If their card fails, nobody tells them.
- **What they see now:** nothing. Their Plus renews, their Pro stays, and if their card fails they are told. A gift or a comp from before the mend is safe as it stands, renewed or not, and nothing is touched in production for it.
- **What was not checked:** the real RevenueCat, and whether both its keys stand on Render. If it cannot answer, nothing is refunded and his phone rings.

**To lay it on:** `git apply --3way docs/plans/v2.1/desktop/pro-beside-plus/pro-beside-plus.patch`. It shares no file with any patch that waits, so its place in a round does not matter, and it goes on over `main` alone (`5002467f`). It also corrects the page that describes this rule (`docs/plans/v2.0/founding-lifetime.md`).

## The fault

Each Plus renewal writes the store's name into `plus_source`, and rightly keeps `pro_until`. The next one read the two together as "pays for Pro in this store", so a member's own payment looked like a second one.

## The mend

**Our row says that Pro runs. It cannot say who pays for it. RevenueCat can, so it is asked before anything is refunded or ended** (`plusBesidePro`, on the rule `paysForPro`).

| RevenueCat says | What happens |
|---|---|
| They pay for Pro too | As before: that Plus is refunded and ended, and they are told. His rule stands |
| They do not | Nothing. Both stay, and the emails about their Plus reach them |
| It cannot say | Nothing is refunded or ended. His phone rings once for that charge, and the audit log names the account |

- **"They pay"**: it names a subscription Pro, in a paid period that runs a day ahead or more. Not one granted free in its dashboard, a free trial, test money, or one their family shares. The day's margin is the old one: a store's step down to Plus on Pro's last day is no double payment.
- **"It cannot say"**: no answer in eight seconds, an error, an empty list, a subscription left unnamed, a grace period, a payment still pending. An empty list is not a no, since RevenueCat has just told us of a charge: it means a wrong key.
- API v2 is asked first. API v1 knows Google Play alone, so it is asked only when v2 cannot say, and can say yes, never no.
- **Once for each charge,** not for each member: a charge nobody looked at is money. The audit log is the lock, since an event can arrive twice, so no table is needed.
- **A row that could not be read** is answered with an error now, and RevenueCat sends the event again. It was taken for an empty row, which wrote away the given Pro and the supporter's mark.

**What else changes:**
1. A member who pays for both, and was given Pro as well, was not refunded, because the gift hid it. Now they are.
2. A Pro granted in RevenueCat's dashboard, bought with test money or shared by a family no longer turns off a Plus the member pays for. So a test purchase of Pro turns nothing off any more.
3. Plus for life is as it was, but for one case: with Pro beside it, a subscription RevenueCat leaves unnamed is left on and told to him, since it may be a Pro they pay for.

## Every caller

| Before | Asked by | Now |
|---|---|---|
| `paysForProAhead`, `chargedTwice` | The webhook: the refund, and the emails it keeps back | `plusBesidePro`, after RevenueCat has its answer. Plus for life is decided before it, as it was |
| `proPaidThrough`, by `proStoreOf` | `turnOffPlus`, when Pro is bought (`settleOnPro`) | The store comes from the purchase itself |
| the same | `turnOffPlus`, when Plus for life is bought (the Stripe webhook) and in the daily look (`lib/ops/maintenance.ts`) | While any Pro runs, an unnamed subscription is left on |
| the same | `refundDoubleCharge`, on the website | While any Pro runs, only one named Plus is refunded; otherwise he is told to do it by hand |
| `planOtherBilling` | `turnOffPlus` alone | The same, and it counts what it left on |

The three old rules are gone, so nothing can ask the row again.

## Proof

December 27, 2026, on four trees with the patch laid on: the branch at `15d7ce81`, round 1 (`89199b988f84`, the tree its checker holds), round 2 (`699f074aebc8`, with the gift's patch in it) and `main` alone.

| What | How it went |
|---|---|
| `givenPro.test.ts`: the real webhook, the gift opened and the comp made through their own routes, three renewals, three stores | **Today's code: 37 of its 55 cases fail. With the patch, all 55 pass.** The 18 that pass today are the true double payment and Plus for life, and they pass still |
| In it, a member who truly pays for both, in all nine pairs of stores | The Plus is given back once (on Apple, they are told how to ask), and Pro is untouched |
| In it, RevenueCat unreachable, slow, in error, or naming no plan | Nothing refunded or ended, the member not written to, the owner told once, though the event came twice |
| The checker's proof, `../gift/check/run.mjs <tree> pro-beside-plus` | Today's code: 22 fail. With the patch, **29 of 29 on all four trees once one word in it is right.** As it stands 21 lines still fail, each for one reason: it looks for "payment" in the subject of the failed card's email, which is "Your Plus renewal did not go through". The site's log shows all 21 sent. The word is the checker's to change |
| The whole unit suite, lint and the website's build, on the branch's tree | 18,914 tests pass and none fails; 0 lint errors, no warning in a file of the patch; it builds |
| Types | 0 errors, on all four trees |

**Not run:** the apps' export, since no page, style or code of theirs is touched.

**Not known:** whether the real RevenueCat always names a subscription's plan, as its published types say (if not, such a charge comes to his phone in place of a refund by itself); whether its API v1 takes the product's name as the webhook sends it (unchanged here; a refusal comes to his phone); whether any member is in this state today, or has been refunded this way already, which is production. His audit log can tell: each `plus.double_charge` line is either a true second payment or this fault.

## Seen, and left

- **The same two facts are read together in five more places,** none of which refunds or ends anything. The credit toward Plus for life (`creditFor`) is none right after the gift, then Pro's in place of Plus's: a price, so his to decide (F-59). His own counts file such a member under Pro, so the month's income reads too high (`adminStats.ts`). The admin's lists, the member's plan page (`PlanScreen.tsx`) and the "ends in three days" email (`lifecyclePlan.ts`) take the gift's last day for the plan's.
- **A question for him, not needed for the mend:** a column that says where a Pro came from, so that screens and counts can tell a given one for certain. Without it they can still be put nearly right: a store's Pro writes both dates as one instant, so where they differ, the store speaks for Plus alone.
- **A gift of Plus to a member who pays is still lost at their next renewal** (F-53). There is likely a small cure without SQL: `gifts` keeps each gift's days and when it was opened, so the webhook can give them back when the store plan ends for good. No new words, nothing in the apps. A column is wanted only to show those days at once, or for a comp. A gift of Pro to a member who pays for Pro is lost the same way.
- **Words that are wrong once this is in:** the gift's step (`GiftLetterStep.tsx` in `../gift/gift.patch`, and the comment in `lib/gifts/letter.ts`): "They pay for Plus. A gift's days are lost at their next renewal". Pro given beside Plus is not lost, and it says Plus to a member who pays for Pro. **Wrong already:** the comp's "nobody is billed" (their store goes on charging them, and a comp takes the place of the day they have paid to), and Subscriptions' "granting again extends the end date" (it sets a new one, counted from today). The console's sheets give Plus alone, so only F-53 touches them.
