# A given Pro beside a paid Plus: the checker's word

**Tree `f1b47061293ce29369e2e637237790f0651265d3` (round 1 with the mend): yes.**
**`main` alone with the patch (`5002467f`, tree `f2ea5bdc0e9843a4d14f1d1fcd87604092b5fcfa`): yes.**

December 27, 2026, by a checker who built none of it. The money files are the same, letter for letter, in both trees.

**In short.** A member who pays for Plus and is given Pro keeps both, in every store, and is told when their card fails. Somebody who truly pays for both is still refunded once and told. When RevenueCat can not say, nothing is refunded, nothing ends, and his phone rings once. Every wrong refund I could make on today's code is gone. I found **one new hole, very narrow** (fault 1): in the last day of a Pro from the App Store, a true second charge can go by, not given back and not told. It should be closed soon. It does not hold the push, because what is live now takes back a member's own payment and ends their plan.

## The eight questions

| | Asked | Word | How I know |
|---|---|---|---|
| 1 | Pays for Plus, is given Pro: keeps both through three renewals, in each store, and is not written to of a double charge | **Yes** | Tried. Gift and comp, made before the mend and after it, renewed since or not, Google, Apple and the website: 32 of 32 hold. Today's code: 10 of 32 |
| 2 | Truly pays for both: refunded once, and told. No new way to be charged twice and not hear of it | **Yes, but for fault 1** | Tried, also with the event sent again after three seconds, and with a gift of Pro on top, which hid it before |
| 3 | Their card fails: they are told | **Yes** | Tried at three moments: over at once, in the store's days of grace, and with RevenueCat silent. Once each, though three events come together |
| 4 | RevenueCat silent, slow, in error, an empty list, no names | **Yes** | Tried: twelve ways of not answering, in each store, each event sent twice. Nothing refunded, nothing ended, one line in his log and one ring for each charge. No name, address or account on the lock screen |
| 5 | Plus for life is as it was, but for the one case | **Yes** | The old code and the new were asked the same thing 747,450 times. They differ only where RevenueCat leaves a subscription unnamed while Pro runs on the row (or the row can not be read). At a renewal, 36 cases through the real webhook: the same in both |
| 6 | A row that can not be read answers 500 | **Yes** | Tried: read refused, write refused, written but the answer lost. Nothing is asked, written or emailed the first time, the event is kept once, and the second delivery does the right thing, once. Today's code wiped out the given Pro here |
| 7 | Nothing the store builds call has changed; types, lint, unit suite, build | **Yes** | See below |
| 8 | Somebody who wants to break it | **It holds** | See below |

**The gates, both trees:**

| | Round 1 with the mend | `main` alone with it |
|---|---|---|
| The website's build | builds | builds |
| Types | 0 errors | 0 errors |
| Lint | 0 errors | 0 errors |
| Unit suite | 18,912 pass, 10 skipped | 18,881 pass, 10 skipped |

`apps-compat` passes, and no store build calls anything the patch touches: RevenueCat, Stripe and our own daily job do.

**The tests hold the mend.** I broke 38 of its guards, one at a time: 35 turn its tests red. The three that do not are in "smaller" below.

**What I tried in order to break it.** The same event twice or three times in one instant; a renewal from before they bought Pro that arrives after it; their Plus given back by the store; the Pro they paid for given back; their Plus moved to an account that was given Pro; a step down from Pro to Plus with twenty days left, and in the last hour; Pro ended but paid ahead; a Pro from RevenueCat's dashboard, from the family, with test money, on trial, in grace, with a payment pending, from a store we do not sell in; two Plus plans at once. None takes money or days from anybody.

## Faults of the mend

**1. A Pro already paid for its next month can read as "no Pro they pay for". Small, new.**

- **Where:** `lib/premium/lifetimeBilling.ts:96` to `:99` (`paysForPro`). It looks only at `current_period_ends_at`; `lib/billing/revenuecatV2.ts:90` leaves RevenueCat's `ends_at` out.
- **What happens:** RevenueCat's own page says that a subscription can be `has_already_renewed`: "the customer has already been charged for the upcoming renewal". Apple does this up to 24 hours ahead. In those hours the current period ends within the day, so the answer is "no". If a Plus they also pay for renews just then, it is not given back and nobody is told. Today's code gives it back.
- **How narrow:** they pay for Pro in the App Store, still have a paid Plus elsewhere (each payment for Pro turns that off, or he is rung), and it renews inside those hours.
- **What should be:** the later of `ends_at` and `current_period_ends_at` counts. Or, at the least, "not known", so that he is rung. With a test for it.
- **Proof:** `../gift/check/breaking.mjs`, part `kinds`, the one line that fails.

**Smaller, in the same go if it can be:**

- Three guards have no test: that the store Pro was bought in is handed on to `settleOnPro`; that a free trial of Pro turns no Plus off (an old guard); that RevenueCat's list is asked for without a filter.
- The ring on his phone says "was charged for Plus" for a free trial of Plus too, when nothing was charged yet.

## Older than the mend, seen on the way

None is a reason to hold it. The first is worth a number of its own in the findings.

1. **A Pro just bought can be wiped off the row, and I would mend this next.** `app/api/billing/revenuecat/route.ts:157` reads the row, `:169` writes all of it back. When two events of one member cross, the one about Plus puts back the "no Pro" it had read.
   - **When:** at a step up from Plus to Pro in the App Store. RevenueCat's page says that the word of the change and the word of the payment are sent together. (This holds if Plus and Pro stand in one group there, as `docs/IOS_BUILD_SETUP.md` has it.) In Google Play the app sells Pro as a plan of its own, so nothing "changes". For the website I can not say.
   - **How near:** the payment first and the change right behind it, within about a third of the time one event takes: the Pro was lost **142 times of 144** (here one event takes 190 milliseconds, and up to 60 behind was near enough). Further apart, or the other way round, hardly ever. How they really arrive I can not see.
   - **What it costs them:** they paid for Pro, and keep Plus to the end of the plan they came from. **Then they have nothing at all, until Pro renews:** on a yearly plan, most of a year. Only a store's own word writes that row, so nothing puts it right in between.
   - **A cure without SQL:** an event about Plus writes only `plus_until` and `plus_source`, never `pro_until`. Then nothing can cross.
   - **Whether it has happened:** this only reads, and it is his to say yes to. On my made-up members it finds the 48 who lost theirs and nobody else.
     ```sql
     select count(*) from (
       select distinct on (user_id) user_id, expires_at from public.plus_events
       where product_id ilike '%pro%' and environment = 'PRODUCTION' and user_id is not null
       order by user_id, event_at desc) e
     left join public.entitlements t using (user_id)
     where e.expires_at > now() and (t.pro_until is null or t.pro_until < now());
     ```
2. **Word of a failed card that arrives after the renewal that mended it** takes the paid days back off the row until the next event, and writes to them that it failed. The event's own time (`event_timestamp_ms`) is there to compare with.
3. **A renewal that is refused and comes again after they turned renewal off:** their page says that the plan renews. It does not.
4. **The same event twice in one instant, for somebody who pays for both:** the money goes back once and one email goes, but it and his phone may say that the money did not go back. So he looks in RevenueCat before he refunds by hand. A second later or more, the words are right.
5. **They pay for Pro and begin a free trial of Plus:** they are written "We refunded a charge", and nothing was charged.
6. **They have Plus for life, and its table can not be read at the moment an old Plus renews:** the charge stands and nobody hears.

## Not checked

- **The real RevenueCat.** Every answer was made up after its own published pages. Whether it always names a subscription's plan; what it answers to a second refund of one charge (unchanged by the mend; I took it for an error).
- **Whether both its keys stand on Render.** Without them each such charge rings his phone and nothing goes back by itself. **After the push:** a line `plus.charge_not_checked` in the audit log means that a key is missing or wrong, or that it did not answer.
- **Whether any member is in this state, or was refunded by the fault.** That is production. Each `plus.double_charge` line in the audit log is either a true second payment or this fault.
- The apps' export: the patch touches no page, style or code of theirs.

## To see it again

```
node docs/plans/v2.1/desktop/gift/check/run.mjs <the tree> pro-beside-plus cannot-say breaking --built
node docs/plans/v2.1/desktop/gift/check/for-life.mjs <the tree with the mend> <the tree without it>
```

Everything ran on one machine with a throwaway database, made-up people and stand-ins for RevenueCat, the mail and his phone. Nothing left it.
