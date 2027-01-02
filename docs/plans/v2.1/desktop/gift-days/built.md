# A gift's days, as it is built

Built on December 27, 2026. **Part 1 was laid anew on January 2, 2027,** over the mends for readers who pay (F-75, F-76). For its checker, and for whoever puts it live. The rule, the order of the steps and what the queries may answer: `README.md`. Everybody here is made up: no row of production was read, and RevenueCat was never called.

| | | Over | The tree it makes |
|---|---|---|---|
| `days-are-safe.patch` | **Part 1.** No word of a store takes a gift's days. For the server alone: nobody reads a new word | The website's next push, `../after-january-1/round.json`, tree `b333039393e4090d0e9fa9786a1a18a9aaa29b24` | `181378002a160dac41643cc7538199af898399af` |
| `the-box-says-so.unfinished.patch` | **Part 2.** The box, the plan's page and the admin say what is so | The part 1 of December 27: `git show 6f58f9e91:docs/plans/v2.1/desktop/gift-days/days-are-safe.patch`, over main `419bd40d1` | `247175abf305b4351e5627ef5ded1732a790fe73`, on that day |

Neither brings SQL, and nothing the apps call has changed its answer but for fields added. `node scripts/overseer/round.mjs docs/plans/v2.1/desktop/gift-days/round.json` lays part 1. The push under it is dated January 2: put up on another day, its dates are made anew, and this tree's id changes with them, though no file of this patch does. On the branch part 1 is in the code itself. **Part 2 has to be laid anew over it,** and keeps "unfinished" in its name until then, and until Edgar has seen it.

## January 2: what was added to part 1

1. **A failed card has the store's days of grace** (F-75), and the gift begins after the last of them. Only one word names that day, so that word is kept with it (`lib/billing/plusEvents.ts`). What comes after it, the payment that is dated back or the end that names the day paid to, takes none of them. It has one good side effect: a Pro that was bought is known as bought in those days too, which goes by a kept word that names the very day on the row (`boughtPro`, `lib/premium/lifetimeBilling.server.ts`).
2. **A change of plan takes no day that was paid for since** (F-79). It gives its day only where the row has an earlier one (`dayOn`, `lib/billing/webhookGrant.ts`), with the switch off as well.
3. **The plan that it was changed for stands in its place** (F-73, the first part): `changedFor` and `passedBy` in `lib/gifts/days.ts`. Changed at once, the payment comes up to an hour before that word and a minute after it at the most. Changed from the next payment on, that payment can be late by the days of grace.
4. **The box's one line,** which stood here as the first thing to do. Somebody has turned their Pro off, 52 days of it are left, and they open 30 days of Plus: the box said a day 30 days away, and now says 82 (`computeGiftGrant`, `lib/gifts/grant.ts`).
5. **The made-up lives speak as RevenueCat's papers do.** Days of grace in four lengths, or none; the two words of a failed card in either order; an end that names the one day or the other; plans changed at once and from the next payment on, told before the payment or after it. Of the first 18,000 such lives 8 were wrong, by three faults of the rule as it stood: a comeback after a changed plan that was given back counted as paid in between, a Pro bought an hour after a change cut the year before it, and a step down in the days of grace took some of them back. Each is mended and has a test of its own.
6. **Of what lands in one instant, whoever gave too much takes it back itself** (`settle` in `lib/gifts/days.server.ts`, `columnsFor` in `lib/gifts/days.ts`). Several words about one member can land in the same moment, and the hourly look beside them. One that has not seen the others yet can put a gift's Pro ahead of a plan that goes on. A word about Plus, and the look, never take a day of Pro, so it stood there too early until Pro's own next word. Now each knows what it wrote itself and what stood there before it, and once it has seen the rest it takes its own back, never below what others left. And where the look adds a day of Pro alone, the row keeps its name: a gift's day beside a store's name was read as an older plan, and the gift waited for it some days longer. Nobody lost a day by either.
7. **A gift that is opened in the very moment a store's word lands has all its days, and has them once.** The first form of this part, on the branch for an hour that morning, had opened F-66 again from its other side. The box marks a gift first and adds its days after, and a word that was worked out in between had counted it already: 90 days were 180. Beside a paid Plus a given Pro kept them twice for good, since no word about Plus takes a day of Pro. And a refund that was read ahead of the mark, and written after the days, took them off until the hourly look. Now a word that was written as ever looks once more for a gift that was opened meanwhile (`openedSince`). And the box, where their row has moved since it first looked at it, asks the rule whether the days are there already (`holdsGift`, both in `lib/gifts/days.server.ts`). Found by `../pro-beside-plus/gift-door.mjs`, F-66's own trial.
8. **A Pro that was given back in the very second it was bought** is off the row, beside a gift as without one (`reckon`, `lib/gifts/days.ts`).

**Part 1 can go up alone.** Opening a gift is then as it is today, but for the box's one line and number 7: the box and the plan's page name the later day. At the store's next word the page names the store's day again, and the gift waits unseen until the plan is over. Its days are safe, and nothing tells them so before part 2. Nor him: before he gives to one who pays he still reads that the days are lost, which is then no longer so.

## The switch

`GIFT_DAYS`, on the website's server (Render). **Nobody has to set it. Not set, the mend is on,** and gifts count from December 27, 2026, 15:00 UTC (`COUNTS_FROM`, `lib/gifts/days.server.ts`, the same moment as in `who-lost-one.sql`).

| It says | Then |
|---|---|
| nothing | On |
| `off` | Every row is written by today's lines, the hourly look does nothing, the box and the page say what they say today, and he is warned that the days are lost. Three small things of January 2 do not hang on the switch: F-79's mend, the box's one line, and the day that is kept with a failed card |
| a day, such as `2026-12-01` | On, and a gift that a store's word took since that day comes back by itself within the hour |

Turned off after it was on, a gift that waits is on nobody's row, so its owner has nothing once their plan is over. Nothing is lost by it: the gift stands in `gifts`, and turned on again, the look puts its days back within the hour.

## Part 1: what is new

- `lib/gifts/days.ts`: the rule, pure. From the opened gifts and the kept words it says what the row should hold.
- `lib/gifts/days.server.ts`: what it reads, who meets it, what is written, the hourly look, the switch.
- `app/api/billing/revenuecat/route.ts`: the word of an account is kept before anything is done with it, and the rule is asked before today's lines write. A late word says only what no newer one has said, its email too.
- `app/api/gifts/claim/route.ts`: where a store's word came in while a gift was being opened, the box asks whether its days are there already.
- `lib/billing/plusEvents.ts`: a plan that moves to another account is kept, a row for each side, and a failed card with the last of its days of grace.
- `lib/premium/lifetimeBilling.server.ts`: after the end of a Pro, RevenueCat's own day cuts no gift.
- `lib/premium/lifetimeServer.ts`: a move is not taken for a member's newest period.
- `lib/ops/maintenance.ts` and `lib/email/lifecycle.ts`: the look, once an hour, and before the day's emails.
- `lib/billing/webhookGrant.ts`: the day of a change of plan (`dayOn`), one type, and words. `lib/gifts/grant.ts`: the box's one line. `.env.local.example`: words.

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

The unit tests hold the real webhook against a made-up RevenueCat and a made-up database, both in memory (`lib/gifts/__tests__/`). The trials with a name stand on the made-up house of the gift's checker: a real database with every migration, the real routes, made-up stores. **`GIFT_DAYS=2020-01-01` has to stand before each command there,** but for `first-look`. The house lets time pass by moving its dates back, to before the day the mend counts from; without it the mend leaves those gifts alone, on purpose.

**Part 1, January 2, 2027**

**These numbers are of the tree before number 7,** `7c7c850cde16051721fe8f10c2acd0aa0d282e23`. Each of them is being taken again on the one that the first table names.

| What | How it went |
|---|---|
| The whole proof of the tree (`proof.txt`): nothing private, the pages' dates, lint, the apps that the stores serve, types, the unit suite, the website's build | Every check says yes. 20,554 tests passed, none failed, 10 are left out as always |
| Each guard broken by itself (`trial/breaks.json`), 142 of them | A test falls each time |
| The rule on 54,000 made-up lives, words late, twice and crossed (`days.test.ts`, `LIVES=18000`, `SEED` 1, 100001 and 300001) | Right to the hour in all |
| The real webhook, the gift box and the hourly look on 4,500 lives (`daysWebhook.test.ts`, `LIVES=1500`, `SEED` 50001, 200001 and 300001) | All right |
| Up to five words in one instant, two of them twice, and up to two hourly looks among them, each step of the one between any two of another: 30,000 lives (the same file, `-t "words that cross"`, `LIVES=10000`, `SEED` 400001, 500001 and 2000001) | Each instant ends as if one had come after the other. About one in ten thousand refuses a word, since the row had changed each of the three times it was looked at: as today, RevenueCat sends it again |
| `trial/beside-a-gift.mjs`: each finding told in every order, late, once and twice, with a gift and without; a plan that moves between two accounts; a product without a name; a word that could not be kept; a free week beside a gift | 58 of 58. The findings alone are 488 of 488 ways |
| `trial/first-look.mjs`, from the branch's source: the first hour after it is live, with the day that the gifts count from on the website. Eighteen members as the code before left them, the look in front of the day's emails, the look again, and then each store's next word | 35 of 35. Written are the five whose row holds less than what is left of their gift, once each, and no letter tells them of an end. The other thirteen keep their row to the letter |
| The checker's `a-paying-member`, and `box-day`, the day that the box names | 31 of 31, and 36 of 36 |
| The checker's `lives:gifts`, 60 lives of 45 days looked at every evening (`SEED=61`), and 60 more with a fifth of the words a day or two late (`SEED=62 LATE=0.2`) | 60 of 60, and 60 of 60, had what was theirs every evening, and all that was left on the last |
| **Members without a gift:** `lives:stays`, 120 lives of 60 days, with the day's emails (`SEED=51`) | 120 of 120 had what they paid for on every day |
| `GIFT_DAYS=off`: the tests of the tree under it, for money, emails and the heartbeat, on this code | All 1,303 pass: with the switch off it does what that tree does |
| The same switch on a true database: `a-paying-member` on this code with `GIFT_DAYS=off`, and on the tree under it | Word for word the same answers, all 31 lines: today's lost days too, which is what off means |
| `GIFT_DAYS=2026-01-01` before the money, email and gift tests, on the branch | All 3,388 pass |
| `../../free-week/rehearsal.test.ts` on the branch: 28 kinds of reader with Plus of their own, from December 25 to January 9, with the free week and without it | Each has what is theirs, and hears of no end but their own |

**What the stories are** (`daysWebhook.test.ts`, "told in every order, late, and twice"). Each is told in every order its words can land in, late, and then all of it once more from the last word to the first; without a gift, and with 90 days that were opened meanwhile; for Plus and for Pro, in each store that can have it:

| | |
|---|---|
| F-62 | A card that failed, and the payment that mended it. A purchase, and its refund |
| F-63 | A renewal, and the renewal turned off after it, or off and on again |
| F-69 | A month in one store and a year in another, or in the same: the month's end and its refund leave the year. And the card of the newer one fails beside a year that runs |
| F-73 (1) | App Store: a year of Plus changed for a month of Pro. Google Play and the website: a year changed for a month at once |
| F-79 | A month changed to a year at once. The same by somebody whose card has failed. The same with the switch off |

**What the walks of January 2 found.** Every made-up life that came out wrong was read word by word, sixteen of them. Three showed what is mended under 6, above, and a fourth a hole in the first form of that mend. In the other twelve the row was right, or nobody had less than was theirs, and it was the test's own tally that was wrong. It knows now that the end of an older period can be told after the plan was bought again, that RevenueCat may know of a refund whose word is still on its way, that a change of plan can be the first word of one that came from another account, or be paid for in the days of grace, and that a word which is refused is sent again. What of it stays is in "Known, and left".

**Part 1, December 27, 2026.** The tree of that day, `e0fb23aea917924ef0eae0354b9590cf163bd85d`: the first seven rows, `not-leaving` and `longer-plus`. The rest is its tree of 15:30 UTC, which had yet to get one guard of the hourly look. **These were not run again on January 2 but where the table above names them.**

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
| `../pro-beside-plus/gift-door.mjs`, a gift opened as a store's word lands: on both parts, stopped after 39 of its 68 lines | 584 of 624 crossings end as one of the two orders would. Of the other 40 it names 34, each with more days until the next word. Closed since: January 2, number 7 |

**Part 2, December 27, 2026**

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

**Three of the checker's trials failed that day on lines that are not this mend's:**

- `two-words`: 52 pass, 6 fail, and all six are the case "making the row is never allowed". The word waits at RevenueCat and nothing half is written, by the design of F-60 (`../pro-beside-plus/check.md`, line 185). Every crossing with a row, 330 of 330, and every first plan, 270 of 270, is right.
- `plan-ends`: 33 pass, 3 fail. Round 2 alone had 26 and 10 (`../pro-beside-plus/longer-plus.md`). The seven that pass now are F-69's: a plan moved to another store keeps its days. The three left are the hour's distrust of RevenueCat's list, and test money, both explained there.
- `lives:gifts` with words a day or two late (`SEED=62 LATE=0.2`): 58 of 60. In the App Store the word about the Plus they stepped up from came after the payment for Pro, before any gift was opened, and wrote that Plus's far day back. It was F-73, number 1, and older than this. **Mended on January 2:** 60 of 60 on the same lives.

**What turns round with part 2,** in trials that are not mine:

- `../gift/told.mjs` knows both sentences now, by the tree and the switch.
- `../gift/check/truth.mjs` reads "pays" as "the days are lost", and will fail on part 2. It means now that they wait. The old meaning has a name of its own, `pays-lost`, which the server answers with while the switch is off.

## Known, and left

- **A gift that is opened while their plan goes on** is put on top of the plan's day, as today, until the next word has it wait. So part 1 alone: the box says nothing else before part 2.
- **A plan from before the words were kept** is known by its row alone. It is forgotten once the row's name is "gift", and in the App Store and by the product's name once a newer one begins there, until its own next word.
- **What the first look does once it is live:** a member whose row holds less than their opened gift, for whatever reason, has the days within the hour. Each is in the activity log (`gift.days`).
- **The look only adds.** Where a plan has gone to another account after a gift was put on top of it, the row still says that it renews, until the next word. Where a plan came here from another account, and the word of it is told late, in one instant with the plan's next word or behind it, the gift stands some days too long until the word after that.
- **A "renewal" that is in truth a comeback,** where another plan moved in at the same time, may give back a few days too many. Rare, and in their favour.
- **For a member without a gift, as today:** two late words that cross. If they open a gift in that same second, its days go on top of the day that stands, until the next word.
- **Two plans of one kind that are both over:** a late word of the one that ended first leaves its own day on the row, the older of two that are past. Nobody has or loses anything by it. At most the letter about the end does not go.
- **A gift opened after a refund, where the store was never told not to renew,** leaves "renews" on the row, as today: the box does not write it. Nobody is told by it, and the letter about the end goes one day later (F-76).
- **A card that failed before this is live** was kept with the day that was paid to. If they have a gift, it begins on that day and not after the store's days of grace, which nobody paid for. Every day that they pay for comes back with the payment.
- **Who steps down from Pro to Plus while their card fails** keeps that Pro to the end of the days of grace, and a given Pro begins after it. Too long, and never too short: a word about Plus takes no day of Pro (F-77).
- **A change at once in Google Play or on the website,** told under the new plan's name, and the end of the old plan never told: the longer of the two days stands, in their favour. RevenueCat's papers leave open which name it bears.
- **Pro given by hand** to one who pays for Pro is cut to that plan's own day, as today (F-78). It is no gift, and nothing keeps what was given.
- **The apps 1.9, 2.0 and 2.1** say "Renews on" over the last day of a given Pro beside a paid Plus, since the store's word names the store again. The website, and the next build of the apps, say "Gift" with part 2.
- **A refund of a gift that somebody bought for another** does not take the gift back, as today. Not looked into.
- **Somebody with Plus for good who buys Plus** pays for what they have, and nobody tells them. As today.
- **F-66's doubt,** the two lines in `mayBeThere`: not needed for a gift of one who pays, whose days are worked out from `gifts` at the next word or within the hour. Left as it is.
- **Seen beside it:** the plan's page tells whoever has Plus for good "Access via lifetime" and "Renews on December 30, 2999" (F-74). Live today, and not touched here.

## Not checked

- **What RevenueCat really sends,** and the names of our products in production (`what-the-stores-say.sql`).
- **The fresh checker's own lives of members without a gift.** Its builder's were still running on this tree as this was written, January 2, 09:35 UTC, and the other doors after them: their rows follow in the first table. The checker of December says why they matter most, and what else was tried in memory alone: the last section of `docs/handoffs/admin.md`.
- **`gift-door` and `longer-plus` to their ends,** and either with `GIFT_DAYS=off`.
- **The other trials of December 27** on the part 1 of January 2, but those that the first table of "How it was tried" names. `trial/queries.mjs` was not run again: neither query has changed, and nothing that they read is kept in another place.
- For part 2: the iPhone's export, a real phone, Safari and Firefox. Part 1 changes nothing that an app holds.

## To see it again

```
R=docs/plans/v2.1/desktop/gift/check/run.mjs      # from the repository's root; the tree built for http://127.0.0.1:54321
GIFT_DAYS=2020-01-01 node $R <the tree> a-paying-member --built
GIFT_DAYS=2020-01-01 CRON_SECRET=rehearsal LIVES=60 DAYS=45 SEED=61 node $R <the tree> lives:gifts --built
GIFT_DAYS=2020-01-01 CRON_SECRET=rehearsal LIVES=60 DAYS=45 SEED=62 LATE=0.2 node $R <the tree> lives:gifts --built      # words a day or two late
GIFT_DAYS=2020-01-01 CRON_SECRET=rehearsal node $R <the tree> ../../gift-days/trial/beside-a-gift --built      # one part: beside-a-gift:words, moves, unnamed, unkept, week
CRON_SECRET=rehearsal node $R <the tree> ../../gift-days/trial/first-look --built      # the one without GIFT_DAYS
GIFT_DAYS=off node $R <the tree> ../../gift-days/trial/queries --built
GIFT_DAYS=2020-01-01 CRON_SECRET=rehearsal node $R <the tree> box-day --built      # the checker's own: the day the box names
GIFT_DAYS=2020-01-01 SHOTS=<a folder> node $R <the tree> ../../gift-days/trial/waits --built      # part 2; one part: waits:kinds, slow, look, words, apps, admin
node docs/plans/v2.1/desktop/gift/check/for-life.mjs <the tree> <the rounds without it>
LIVES=18000 SEED=1 npx vitest run lib/gifts/__tests__/days.test.ts --testTimeout=900000      # in the tree: the rule
LIVES=1500 SEED=1 npx vitest run lib/gifts/__tests__/daysWebhook.test.ts --testTimeout=900000      # the real webhook
LIVES=60 node docs/plans/v2.1/desktop/gift/check/breaks.mjs ../../../gift-days/trial/breaks <the tree>
# the money mends' own trials want gift/check/ around them: copy that folder, put them in, and run its run.mjs
# the apps' export wants a shop with a piece in it: ../front-page/checks/stand-in.mjs, and NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:3977
```
