# A gift's days, as it is built

December 27, 2026. For its checker, and for whoever puts it live. The rule, the order of the steps and what the queries may answer: `README.md`. Everybody here is made up: no row of production was read, and RevenueCat was never called.

**Two patches, one after the other, over what is live:** main `419bd40d1`, tree `d687d531284dc377adf53697dc820d462c53d988`. Each lies on plainly there. Neither brings SQL, and nothing the apps call has changed its answer but for fields added.

| | | The tree it makes |
|---|---|---|
| `days-are-safe.patch` | **Part 1.** No word of a store takes a gift's days. For the server alone: nobody reads a new word | `e0fb23aea917924ef0eae0354b9590cf163bd85d` |
| `the-box-says-so.unfinished.patch` | **Part 2.** The box, the plan's page and the admin say what is so | `247175abf305b4351e5627ef5ded1732a790fe73` |

## Where it was laid down, December 27, 2026, 17:43 UTC

- **All of it is built, and no unit test fails.** Part 2 keeps "unfinished" in its name for one small fault, which its checker found, and because Edgar has not seen it.
- **First, in January, that fault: one line, and a test for it.** Somebody has turned their Pro off, 52 days of it are left, and the older Plus in another store is over. They open 30 days of Plus. The box says "Until" a day 30 days away; within the hour the row has it right, 82. No day is lost. In `computeGiftGrant` (`lib/gifts/grant.ts`) a given Plus has to count from the later of the two days, Plus's and Pro's. The checker tried it in a copy: `box-day` 36 of 36, and the 917 tests beside it pass. It belongs in part 1, since the box of today says it too.
- **Then the long trials that were not run,** in "Not checked", below.

**Part 1 can go up alone.** Opening a gift is then as it is today: the box and the plan's page name the later day. At the store's next word the page names the store's day again, and the gift waits unseen until the plan is over. Its days are safe, and nothing tells them so before part 2. Nor him: before he gives to one who pays he still reads that the days are lost, which is then no longer so.

## The switch

`GIFT_DAYS`, on the website's server (Render). **Nobody has to set it. Not set, the mend is on,** and gifts count from December 27, 2026, 15:00 UTC (`COUNTS_FROM`, `lib/gifts/days.server.ts`, the same moment as in `who-lost-one.sql`).

| It says | Then |
|---|---|
| nothing | On |
| `off` | Every row is written by today's lines, the hourly look does nothing, the box and the page say what they say today, and he is warned that the days are lost |
| a day, such as `2026-12-01` | On, and a gift that a store's word took since that day comes back by itself within the hour |

Turned off after it was on, a gift that waits is on nobody's row, so its owner has nothing once their plan is over. Nothing is lost by it: the gift stands in `gifts`, and turned on again, the look puts its days back within the hour.

## Part 1: what is new

- `lib/gifts/days.ts`: the rule, pure. From the opened gifts and the kept words it says what the row should hold.
- `lib/gifts/days.server.ts`: what it reads, who meets it, what is written, the hourly look, the switch.
- `app/api/billing/revenuecat/route.ts`: the word of an account is kept before anything is done with it, and the rule is asked before today's lines write. A late word says only what no newer one has said, its email too.
- `lib/billing/plusEvents.ts`: a plan that moves to another account is kept, a row for each side.
- `lib/premium/lifetimeBilling.server.ts`: after the end of a Pro, RevenueCat's own day cuts no gift.
- `lib/premium/lifetimeServer.ts`: a move is not taken for a member's newest period.
- `lib/ops/maintenance.ts` and `lib/email/lifecycle.ts`: the look, once an hour, and before the day's emails.
- `lib/billing/webhookGrant.ts` and `.env.local.example`: words, and one type.

## Part 2: what he sees

**None of it ships before he has seen it.** One picture, `the-box-says-so.png`: everything in it is the app's own, from the built website.

| Where | It says | Why |
|---|---|---|
| **The box,** once opened by one whose plan goes on, in place of "Until {day}" | "Nothing changes today. The gift waits here for when your plan ends." | Their day does not move, so the box says why. The words are there already, in all 21 languages, for a gift that comes with an order |
| **Their plan's page,** one tile under the three | "3 months of Purify Plus", and under it "The gift waits here for when your plan ends." | The apps 1.9 and 2.0 have the old box. Without this, whoever opens a gift there finds it nowhere. The second sentence of the words above, alone: new in the catalogs, no new word in any language |
| The same page, for a Pro that was given beside a Plus they pay for | "Gift, until {day}", where it said "Renews on {day}" | No store renews it on that day |
| **He, before he gives to one who pays** | "They pay for their plan. The gift waits for as long as that plan covers it, and none of its days are lost. No email goes with it." | It said that the days are lost |
| **A reader's card** in the admin, a new row | "Gift opened: 90 days of Plus, kept for when their plan ends", or "41 days of Plus left", and "To take it back, delete it from the gifts table first: a day changed on their plan alone comes back within the hour." | The Overseer's wish. The row on their plan no longer tells him what is left |
| The comp, on that card, for one who pays | "They pay for a plan, and its next renewal can end a comp. A gift keeps all its days." | It is true, and it leads to the better way |
| The comp's form, under it | "The account must have signed in once. This never shortens what they have. For one who pays, send a gift instead: it keeps all its days." | It said "granting again extends the end date", which was not so |

**A comp takes nothing away any more** (F-68): each day is written only where it is later than the one that stands. Where that changes nothing, he is told so: "They have Plus until October 23, 2027 already, so nothing was written. A gift would add to it." **One thing goes with it that was once meant:** a comp of Plus took a running Pro off, so that the tier was just what he picked. It no longer does. To take a Pro away is a thing of its own, and this button never said that it did it.

**Not changed:** one who pays still gets no email with a gift. The letter says that nothing is charged, then or after, and their store will charge them. That goes for whoever has turned the renewal off too, as today.

**The box before it is opened** keeps room for the longer line, so nothing moves when it opens. **The plan's page comes whole:** the gifts are asked beside the plan, and after 2.5 seconds without an answer it stands without them.

## How it was tried

On the made-up house of the gift's checker: a real database with every migration, the real routes, made-up stores. **`GIFT_DAYS=2020-01-01` has to stand before each command there.** The house lets time pass by moving its dates back, to before the day the mend counts from; without it the mend leaves those gifts alone, on purpose.

**Part 1.** The first seven rows, `not-leaving` and `longer-plus` are the very tree above. The rest is its tree of 15:30 UTC, which had yet to get one guard of the hourly look.

| What | How it went |
|---|---|
| Types and lint | No error |
| The website's build | Goes through |
| The whole unit suite | 19,764 passed, none failed |
| Each guard broken by itself (`trial/breaks.json`), 116 of them | A test falls each time |
| The built rule on 18,000 made-up lives, words late, twice and crossed (`lib/gifts/__tests__/madeUpLives.ts`) | Right to the hour in all |
| The checker's `a-paying-member` | 31 of 31. Without the mend 3 |
| The checker's `lives:gifts`: 60 lives of 45 days, looked at every evening | 60 of 60 right. Without the mend 20 |
| `pro-beside-plus`, `cannot-say`, `breaking`, `who`, `once`, `none`, `keeps`, `crossing`, `opened-and-written` | 259 lines, none fails |
| `for-life`: Plus for life with this tree and without it | Asked 747,450 times, never another answer |
| The two queries, with `GIFT_DAYS=off` | 41 of 41 |
| `../pro-beside-plus/not-leaving.mjs` | 6 of 6 |
| `../pro-beside-plus/longer-plus.mjs`, all but its last part, `race`, which was stopped on its way | 10 lines, none fails |
| `../pro-beside-plus/gift-door.mjs`, a gift opened as a store's word lands: on both parts, stopped after 39 of its 68 lines | 584 of 624 crossings end as one of the two orders would. Of the other 40 it names 34: in each the member has more days until the next word, as "Known, and left" says, and never fewer |

**Part 2**

| What | How it went |
|---|---|
| `trial/waits.mjs`, in a real browser: the box and the plan's page for each kind of member, with a slow answer and with none, by the apps' own way in, and the admin at 1440 and 390 | 58 lines, none fails. With `GIFT_DAYS=off`, 22, none fails |
| The same, `words`: the box and the plan's page in each of the 21 languages, at 360. And `look`: the design rules on all 22 palettes and looks, in English, Arabic and Filipino, at six widths from 360 to 1440 | 72 lines, none fails |
| `../gift/told.mjs`: what he is told before a gift | 31 of 31 with the mend on, with it off, and on the tree with part 1 alone |
| Types, lint, and the whole unit suite | No error. 19,791 passed, none failed, and three tests written after it |
| Each guard that part 2 alone has, broken by itself: 16 | A test falls each time |
| The apps' export (Android), with a stand-in for the shop's catalogue | Builds, and holds the new words |
| `scripts/apps-compat.mjs`: the apps that the stores serve | Still served whole. What they ask answers as before, with fields added |

Since 15:30 UTC the rounds changed Today, Theology, the walk and how a phone keeps its plan and prayers (`lib/entitlements/client.ts`, `lib/prayers/sync.ts`): nothing on the server, and none of these files.

**Three of the checker's trials fail on lines that are not this mend's:**

- `two-words`: 52 pass, 6 fail, and all six are the case "making the row is never allowed". The word waits at RevenueCat and nothing half is written, by the design of F-60 (`../pro-beside-plus/check.md`, line 185). Every crossing with a row, 330 of 330, and every first plan, 270 of 270, is right.
- `plan-ends`: 33 pass, 3 fail. Round 2 alone had 26 and 10 (`../pro-beside-plus/longer-plus.md`). The seven that pass now are F-69's: a plan moved to another store keeps its days. The three left are the hour's distrust of RevenueCat's list, and test money, both explained there.
- `lives:gifts` with words a day or two late (`SEED=62 LATE=0.2`): 58 of 60. In the App Store the word about the Plus they stepped up from came after the payment for Pro, before any gift was opened, and wrote that Plus's far day back. It is F-73, number 1, and older than this. A gift opened then goes on top of that day. Nobody has a day too few, and it comes right at their plan's next word.

**What turns round with part 2,** in trials that are not mine:

- `../gift/told.mjs` knows both sentences now, by the tree and the switch.
- `../gift/check/truth.mjs` reads "pays" as "the days are lost", and will fail on part 2. It means now that they wait. The old meaning has a name of its own, `pays-lost`, which the server answers with while the switch is off.

## Known, and left

- **A gift that does not wait and a store's word in the same second** can leave its days twice, until the next word. Never less. The look passes over a gift that was opened less than two minutes ago, so it cannot do the same. It could be closed: the claim would ask the rule for the day, as the look does, and not add to what stands.
- **A plan from before the words were kept** is known by its row alone. It is forgotten once the row's name is "gift", and in the App Store and by the product's name once a newer one begins there, until its own next word.
- **What the first look does once it is live:** a member whose row holds less than their opened gift, for whatever reason, has the days within the hour. Each is in the activity log (`gift.days`).
- **The look only adds.** Where a plan has gone to another account after a gift was put on top of it, the row still says that it renews, until the next word.
- **A "renewal" that is in truth a comeback,** where another plan moved in at the same time, may give back a few days too many. Rare, and in their favour.
- **For a member without a gift, as today:** two late words that cross; and F-73, above.
- **The apps 1.9, 2.0 and 2.1** say "Renews on" over the last day of a given Pro beside a paid Plus, since the store's word names the store again. The website, and the next build of the apps, say "Gift" with part 2.
- **A refund of a gift that somebody bought for another** does not take the gift back, as today. Not looked into.
- **Somebody with Plus for good who buys Plus** pays for what they have, and nobody tells them. As today.
- **F-66's doubt,** the two lines in `mayBeThere`: not needed for a gift of one who pays, whose days are worked out from `gifts` at the next word or within the hour. Left as it is.
- **Seen beside it:** the plan's page tells whoever has Plus for good "Access via lifetime" and "Renews on December 30, 2999" (F-74). Live today, and not touched here.

## Not checked

- **What RevenueCat really sends,** and the names of our products in production (`what-the-stores-say.sql`).
- **The lives of members without a gift,** with the mend: `lives:well`, `:crossed`, `:silent`, `:weeks`, `:forever`, `:stays`. The checker says why they matter most, and what else was tried in memory alone: the last section of `docs/handoffs/admin.md`.
- **`gift-door` and `longer-plus` to their ends,** and either with `GIFT_DAYS=off`.
- The iPhone's export, a real phone, Safari and Firefox.

## To see it again

```
R=docs/plans/v2.1/desktop/gift/check/run.mjs      # from the repository's root; the tree built for http://127.0.0.1:54321
GIFT_DAYS=2020-01-01 node $R <the tree> a-paying-member --built
GIFT_DAYS=2020-01-01 CRON_SECRET=rehearsal LIVES=60 DAYS=45 SEED=61 node $R <the tree> lives:gifts --built
GIFT_DAYS=off node $R <the tree> ../../gift-days/trial/queries --built
GIFT_DAYS=2020-01-01 CRON_SECRET=rehearsal node $R <the tree> box-day --built      # the checker's own: the day the box names
GIFT_DAYS=2020-01-01 SHOTS=<a folder> node $R <the tree> ../../gift-days/trial/waits --built      # part 2; one part: waits:kinds, slow, look, words, apps, admin
node docs/plans/v2.1/desktop/gift/check/for-life.mjs <the tree> <the rounds without it>
LIVES=18000 npx vitest run lib/gifts/__tests__/days.test.ts --testTimeout=900000      # in the tree
LIVES=60 node docs/plans/v2.1/desktop/gift/check/breaks.mjs ../../../gift-days/trial/breaks <the tree>
# the money mends' own trials want gift/check/ around them: copy that folder, put them in, and run its run.mjs
# the apps' export wants a shop with a piece in it: ../front-page/checks/stand-in.mjs, and NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:3977
```
