# The rule of F-53, tried

December 27, 2026. Made-up people alone: no row of production, no call to RevenueCat. Run from the repository's root, with this folder's path before each file. **How the built code was tried stands in `../built.md`.** Of this folder, three belong to it: `queries.mjs`, `waits.mjs` (the box, the plan's page and the admin in a real browser) and `breaks.json` (each guard broken once, to see that a test falls). The rest is the rule before it was built: `rule.mjs` is the pure function that the builder started from, not the app's code.

| What | How it went |
|---|---|
| `node lives.mjs 60000`: up to three gifts in a life; three stores, trials, years, refunds, failed cards, pauses, steps up and down, moves between accounts; words late, twice and out of order. Held against a truth that is counted hour by hour (`world.mjs`) | Right to the day in all 60,000. Today's code: in 11,001, and nearly all the others too short, by 192 days on average |
| `node lives.mjs 20000 1`: one word lost for ever in each life | Right to the day in 96.4 of 100. Too short in 1.8, by 51 days on average, and too long in 1.9, by 18. Today's code: right in 16.4 |
| `node lives.mjs 20000 2`: two | 91.3 of 100 |
| `node going-live.mjs 20000`: the mend goes live in the middle of a life, the stores' words were kept only from some day before it, and in half of the lives a free week falls | 99.8 of 100. The rest are off by up to 36 days, each with a plan older than the kept words; with every word kept, all of them are right. `nolook`, without the hourly look: 99.6 |
| `node at-once.mjs`: two words of a store and the opening of a gift in the same instant, in every order their steps can fall | None of 1,685,946 orders ends wrong. Without the second reading, 276 of 1,680 would |
| `node docs/plans/v2.1/desktop/gift/check/run.mjs . ../../gift-days/trial/queries`: the two queries, on a throwaway database with every migration, filled by the website's own routes as they are today. In it stand members of each kind who have paid for more than their row holds, and the kinds beside them who have not. The one paste for him (`../../one-sitting/one-paste.sql`) is held against its reads there too | 46 of 46 on the code that is live, and neither changes a row. The last rows find the eight who are short and none of the sixteen who are not. `give-back.sql` puts those eight right and touches nobody else, and a second time it finds nobody. The paste says what its reads say one by one, in one box, in a transaction that refuses a write. On round 2's tree with all four mends in it: 39 of 39, and the one who is short there is the one whose first plan the database never took. On the tree with the built mend, with `GIFT_DAYS=off` before the command, so that gifts are lost as they are today: 41 of 41 |

**What it can not show:** whether the stores speak as RevenueCat's papers say (`../what-the-stores-say.sql` is for that).

**What the lives taught,** and the built code holds, beside `rule.mjs`:

- **Plus or Pro.** The word at hand says it (`entitlement_ids`). A kept word is read by its product's name (`planOf`, `lib/admin/plusHistory.ts`); where that is silent, today's code writes.
- **A plan that moves** (`TRANSFER`) is kept as two rows, one for each account, such as `<id>:from` and `<id>:to`, since `event_id` is the only key. It keeps no more of a member than any word does: whose account, which store, when. If it names no store, it speaks of the plan that runs.
- **Told in one instant,** the end is the last word: a refund sends a cancellation and an expiry together, a failed card up to three words.
- **Opening a gift:** "their plan renews" means a store's name, a day ahead, and neither the renewal off nor a card that has failed (`auto_renew` stays true after a `BILLING_ISSUE` alone).
- **The free week** (`plus_weeks`): a `running` one covers its own time; an `added` one counts like a gift of its days from `starts_at`; a `kept` one is the trigger's, and that acts only when somebody writes, so the look has to write once when the gift is used up.
- **A paid Plus under a newer Pro** (F-61, found after this plan). `periods` takes away what is left of a plan when a newer one begins in the same store. That is true of the App Store alone. On the website and in Google Play both run side by side: their Plus is turned off when Pro begins, and stands to the end of its paid time. There the older plan has to keep its days, or the gift is used up on days they paid for. The lives above do not show it, since `world.mjs` cuts the older plan too; the built code's own lives (`lib/gifts/__tests__/madeUpLives.ts`) do.
- **Gifts from before the mend.** Left alone: one that a kept word followed before the mend's day (a word of Plus never takes a given Pro), and one whose row names a store of which no word was ever kept.
- **The look** touches only a row that a store or a gift wrote last, and only to add.
