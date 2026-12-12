# 2.1: turning readers into members, and keeping them

His word, 2026-12-11, after the broad review ("how would you say it's going so far"): "for 2.1, those are really good things we should get into. The 3 things we really missed, I'd say let's focus on that while the voices get developed in the other chat." The three: a plan to turn readers into paying members, knowing why members leave, and a decision on the shop.

## The realistic targets (his yes, 2026-12-12: "yes to all")

Drawn from Purify's own numbers on 2026-12-11, in place of the investor plan's hypotheticals on Strategy (the investor page stays as it is until he says):

| End of | Paying members | MRR | New accounts a month | Members set to end |
|---|---|---|---|---|
| Dec 11 (where he stood) | 25 | $255 | 580 | 17% |
| Jan | 31 | $315 | 640 | 14% or less |
| Feb | 40, Plus pays the app's bills | $410 | 700 | 10% or less |
| Mar | 46 | $470 | 770 | 10% or less |
| Apr | 53 | $540 | 850 | 9% or less |
| May 2027, one year | 60, bills and a cushion | $610 | 930 | 8% or less |

New accounts grow about 10% a month (November's downloads did, with no ads); members about 20% a month, under the pace of the 2.0 weeks (17 to 24 in 17 days) because those weeks were lifted by the launch. On Strategy: `lib/strategy/targets.ts`, the Targets section against the checkpoint ahead, and the charts' dashed line from Dec 11.

## Why members leave: one question in the app (his word: a pop-up, not an email)

His word: "instead of doing email ... we should actually make it show up on the app as an actual pop-up with like presets already there. Make sure the presets look super clean, super easy to actually understand ... Pop-ups in themselves, they usually have like low retention, so you really have to simplify it to the easiest extent." This replaces `docs/plans/keep-members.md` step 3 (the email) and lifts its "no pop-up" for this one moment.

- **When:** the first time a member opens Purify after turning renewal off (the store's own entitlement says it will not renew; `plusEndsOn` in `lib/billing/revenuecat.ts`). Once, never again.
- **What:** one question and five answers, one tap each: Too expensive; Not using it enough; Missing something I wanted; Just trying it out; Something else. A quiet Not now. One tap saves and closes with a short thank-you.
- **Never:** a discount, guilt, a countdown, or anything between the member and cancelling in the store.
- **Kept:** the answers, tallied in the admin. A small new table, so its SQL waits for his sign-off.

## Reviews: the store's own sheet, at the right moment (his word, with one change named to him)

His word: "if they have Plus for like more than a week or 2 and they haven't reviewed the app, you should do a pop-up, if you're enjoying Purify."

The change, said to him and accepted: a custom "Are you enjoying Purify?" pop-up is not allowed. Apple's guideline 5.6.1 allows only its own review sheet (and shows it at most three times a year), Google's in-app review rules forbid asking whether the reader likes the app before the review, and asking only the happy is review gating (also under the FTC's 2024 rule on reviews). So: a Plus member of 14 days or more, right after they finish something (a prayer, a reading), gets the store's own review sheet once. No question before it. It needs an in-app review plugin, so it ships with the 2.1 store builds (and the release APK walk, for R8).

## The shop

No paid orders in the 30 days to 2026-12-11. His decision, asked: push it or pause it.

## Order

1. Targets on Strategy (built 2026-12-12, on the branch).
2. The two pop-ups drawn for his yes, from the app's own parts.
3. The 2.1 plan for turning readers into members (the moment Plus shows its worth, the trial, the paywall), using the admin's A/B tests.

## Drawn (2026-12-12), for his yes

- **The one question:** `components/plus/LeavingQuestion.tsx`, on the house's own sheet (`components/ui/Sheet.tsx`, the sheet he asked for on every pop-up) with the profile choosers' own rows (`ChoiceRow`), so it moves, closes and reads as every other sheet does. Pictures: `leaving-1-question.jpg` (the question) and `leaving-2-thanks.jpg` (after a tap: "Thank you · Your Plus stays until Jan 8." and Done). Preview: `app/admin/leaving-preview` (`?state=thanks`). `checkMock` passes on all five palettes in both states; every answer is a 51 px row; a tap moves to the thank-you. Not yet wired: at his yes its words move into the app's messages, it opens from `plusEndsOn`, once, and the answers need their table (SQL for his sign-off).
- **The review sheet** is the store's own (Apple's and Google's), so there is nothing of ours to draw: only when it is asked for (a Plus member of 14 days or more, after a finish, once).
- **The targets on Strategy:** `targets-1.jpg`, `targets-2-charts.jpg` (made-up numbers).

**His word on the drawing (2026-12-12): "seems good but standard. we'll make it better later".** The one question stays a first draft: not wired, not in 2.1's build until a better design has his yes. What it holds stands (one question, five answers, Not now, shown once, no discount or guilt); its look is to be raised above the standard sheet when we come back to it.
