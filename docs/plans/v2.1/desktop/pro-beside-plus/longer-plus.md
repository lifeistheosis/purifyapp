# A Plus they paid for outlives a shorter Pro on top of it

**State: its checker's yes, over `main` and in round 2, December 27, 2026, 11:03 UTC (`check.md`).** Not live: it waits for Edgar's typed yes. Finding F-61. One patch for the website's server alone, over `after-check.patch`. No SQL, no new word for a reader, nothing the apps call. Nothing of production was read or called: every member, and every answer of RevenueCat, is made up.

- **What a member would have seen:** they have paid for a year of Plus and take a month of Pro on top. When that Pro ends, or is taken back, or was a free week they did not go on with, they have nothing, though our own email had told them "The time you paid for still runs".
- **What they see now:** Plus, to its own last day, from the moment Pro is over.
- **Before the push it wants Edgar's typed yes,** as every one of these. Nothing in it is a word for him to look at but one line on his own phone (below).
- **Whoever was hit before it is live** is found by a count and put right by one statement, at a typed yes of its own (below).

**To lay it on:** `git apply --3way docs/plans/v2.1/desktop/pro-beside-plus/longer-plus.patch`, after `after-check.patch`. **It needs that one.** The two can go up together, and I would send them so. It shares no file with any patch that waits.

## The mend, in two steps

**1. The longer day of Plus stands from the start** (`proColumns`, `lib/billing/webhookGrant.ts`). An event about Pro looks at the row first. If a Plus of their own runs further than this Pro, its day is left where it is, and only Pro's own day is written, with the store Pro is billed in while it runs.

| The event about Pro says | What is written |
|---|---|
| Pro runs, as far as their own Plus or further | Both days, as today |
| Pro runs, and their own Plus runs further | Pro's day, and its store. The day of Plus stays |
| Pro is over | Pro's day alone. Of a Plus of theirs it knows nothing |

"Their own" is a day of Plus beside the name of a store that is not Pro's own day: an event about Pro writes one day in both places, so a day that differs came with word of Plus itself. **The Plus that readers from before the paywall were given for good is their own too,** and has its own name back when Pro is over. A gift's or a comp's day is written over as before: that is F-53.

**2. When Pro is over, RevenueCat is asked what they have left of Plus** (`plusAfterPro`, `lib/premium/lifetimeBilling.server.ts`), after it has its answer from us.

| RevenueCat says | What happens |
|---|---|
| A Plus that runs on | Its day, its store and whether it renews go on the row. A later day that is there already is not cut short |
| No Plus | A day of Plus that still stands ends with Pro (the App Store, below). With nothing standing, nothing is written |
| It cannot say | No day is changed. The day kept in step 1 stands, by its own store again, which the last word we kept of that Plus names (`plus_events`). His phone rings once for that Pro |

## The two things to settle

**What stands on the row while Pro runs: the longer day of Plus, from the start.** Nobody gains or loses a day by it, since Pro carries Plus. It is worth having, because the year then stands even if RevenueCat is silent at the end. It is kept only where it is later than Pro's own day, not wherever it is still ahead. So after an event about Pro no day of Plus ever stands before the day of Pro, and what reads the day of Plus alone (his counts, the notifications to members) is no worse off than today. A Plus that ends before that Pro is hidden by it, as today, and step 2 finds it if Pro is taken back early.

**Nobody whose Plus was truly refunded gets it back.**
- What is put back comes from RevenueCat's list as it is at that moment, and a refunded Plus gives no access there.
- That list can come behind its own events. So if the row had word of that Plus within the hour, or of the end of Pro already, and the list says the opposite, neither is followed, and he is told. Tried with both refunded together: the Plus first, Pro first, and in the same instant.
- It writes only while the row still stands as the end of Pro left it. What came in between is newer.

**Inside the App Store** Pro takes the place of Plus and Apple gives the rest back, so that year must not return. A first Pro there, for a member whose Plus is from there, writes both days, as today. If the old day is on the row all the same (word of the change came last, or they had a Pro before), RevenueCat says "no Plus" when Pro is over, and it ends. **If RevenueCat is silent just then, it stands and he is told:** a member may keep days that Apple paid back, never the other way round.

**Why only RevenueCat's newer door is asked:** the older one speaks for Google Play alone and can never say "no". What it could add, a longer Plus on Google, is on the row already.

## Those who were hit before it is live

It helps from the day it goes up. Whoever lost time before should not have to write to us:

| Who | How they are found | How they get it back |
|---|---|---|
| Their Pro still runs, and their longer Plus was written over | The last rows of `../gift-days/what-the-stores-say.sql`: "under a Pro that still runs" | **By itself,** on the day that Pro is over: RevenueCat is asked, and its answer goes on the row. Tried in all eight pairs of stores |
| Their Pro is over, their Plus is paid for, and their row holds nothing | The same rows: "under a Pro that is over" | **`give-back.sql`: one statement, and it writes. It wants its own typed yes, and Edgar pastes it himself,** once the mends are live. It moves a day only later, to the day the store's own last word names, passes by whoever was refunded, and names each member it put right |
| Days that are gone by: their Plus had an end, and that is past | The same rows: "whose last days they did not have" | No store gives them again. A gift of as many days, at his word. To one who pays now, only after the mend of F-53, or their store's next word takes it |
| Plus for good, from before the paywall, written over by a Pro | **Not by the query:** no store has a word of it. The list that `scripts/grandfather-plus.mjs` writes when it is run (`.grandfather/`, on that computer) names them | By hand, at his word |

The count and the statement were tried in the made-up house, with members of every kind and with the kinds beside them who are fine: 46 of 46 checks on today's code, and 39 of 39 on round 2's tree with all four mends in it (`../gift-days/trial/README.md`). The same statement serves F-60 and F-66.

**One line is newer than the patch** (11:27 UTC), as the checker wished: a member who stepped down from Pro to Plus inside the App Store was passed by, when word of that Pro's end came in the same hour as the payment for Plus. Which of the two began later tells them apart now. On the checker's 300 random lives of 100 days it finds 37 of the 37 who are short, where it found 35, and touches nobody else. It goes one step further than the checker's own line: where a word of Plus names no start, its own moment is taken. Without that, a Plus that Pro had taken the place of would have been handed back.

## On his phone

> **Purify: a member's billing needs a look.** A member's Pro is over, and RevenueCat could not say whether a Plus they paid for still runs. No day was changed. If one runs, their account should have its last day, and if not, none; the audit log names the account.

Each day that is put back or ended is in the audit log too, as `plus.after_pro`, with the day that stood before.

## Proof

Each on the final code, December 27.

| What | How it went |
|---|---|
| The whole unit suite, types, lint | 19,103 pass and none fails, 0 errors, 0 errors |
| The new tests, for all six pairs of stores and more: Pro that runs out, is taken back, is a free week not gone on with, or ends with a failed card | 134 cases. **130 of them fail on today's live code, and the same 130 with `after-check.patch` alone.** The four that pass there are the ones who must get nothing back, and Plus for life |
| Each guard broken once, by a script | 119 breaks, and all 119 turn a test red |
| `longer-plus.mjs`, on the checker's bench: a real database with every migration, the real webhook, a made-up RevenueCat. Members live seventy days | All 12 parts pass. Pro over in four ways, eight pairs of stores: 32 of 32 have their Plus. A Plus refunded: 40 of 40 get nothing back. RevenueCat silent: 24 of 24 keep the day and he is told. The App Store's own exchange, a waiting free week, Plus for good and for life: all of them. Two words in the same instant: 175 of 175, three times |
| The checker's own `plan-ends`, `pro-beside-plus`, `cannot-say`, `breaking` | 26 pass and 10 fail (each explained below); 32, 56 and 32 pass, none fails |
| Its `two-words` | A Pro just bought is still never lost: 330 of 330 with a row, 270 of 270 for a first plan, and `trial` 15, `unread` 24, `ahead` 7. In 60 more moments a first row can not be made at all; there we answer with an error and RevenueCat keeps the word, as with `after-check.patch` |
| `same.mjs`: the live write against this one, on made-up twins in every state that a row, a free week and Plus for life can be in | 1,500 of them and their twins, 3,470 events: the same days, the same source, the same free week and the same answer, every time, and each row put back alike when the weeks end. The one difference is this mend: 365 times an event about Pro met a longer Plus of their own, and there that day stood as it was |
| `for-life.mjs`: Plus for life, this tree against today's | Asked 747,450 times, and never a different answer |
| The website's build, on `main` as it stands with both patches (tree `0dfb8acfe0c3`) | It builds. Types 0, and the 3,945 tests near money, gifts, emails and the admin pass there too |
| Laid over `main` with `after-check.patch`, and over `round-2.json` as at 08:23 UTC | It goes on clean, and so does every patch after it |
| `scripts/apps-compat.mjs` | It passes for 1.9 and 2.0: nothing they stream or call is lost |

**Not checked:** the real RevenueCat, above all how far its list comes behind its own events in life (an hour is allowed here), and whether anybody was hit already, which is production. The apps' export was not built, since no page, style or code of theirs is touched.

## For the checker

1. `longer-plus.mjs`, beside this file, is the trial on your bench: copy it into `../gift/check/`, then `node run.mjs <the tree> longer-plus`, or one part of it. It takes about five minutes, since everybody in it lives the same seventy days.
2. `same.mjs` is brought up to this patch. It still runs on a tree without it.
3. F-64 has a patch of its own over this one, with its tests: `not-leaving.patch`.
4. Where I would push hardest: the hour in `LIST_LAG_MS`; the App Store's year when RevenueCat is silent; and a given Pro or a gift between the two plans.

**Your own trial, `plan-ends`, on this tree: 26 pass, 10 fail.** Every line of `ends` passes, in all eight moods, the silent ones too. The ten, and why I left them:

| It says | Why |
|---|---|
| "beside a Plus that was given back": 0 of 8, and his phone rings | There that refund never reached us, and the whole life is younger than an hour. So the row and the list disagree, and neither is followed: the hour's distrust, on purpose. **With a Plus older than the hour it ends with Pro, 8 of 8** (`longer-plus.mjs`, part `refunded`). With RevenueCat silent it stands, by the rule "nothing is taken away", and he is told |
| "beside a Plus bought with test money": 5 of 8 | The website's own rule (`lib/billing/plusSource.ts`): a test purchase gives Plus, so that testing works. A tester could not try this mend otherwise, and a test year lasts an hour |
| "they moved their Plus", and "their Pro", to another store: six lines | Two plans of one kind, F-69, as on the live site. It needs each store's own newest word, which is the rule planned for F-53 |
| "they buy Pro again in another store": 14 of 16, both misses at 0 ms | F-69 too: two Pros in one instant, and the older one's end is written last. On the live site 15 of 16 |

## F-62 to F-65

**None of them is the same few lines.** F-62 and F-63 want each event's own time compared before any write. F-64 wants `auto_renew` and the failed card left alone while a Pro they bought runs. F-65 is in `willCharge`, which this patch does not use, on purpose: whether a Plus renews is read here from RevenueCat's word that it will not. They were looked at the same day: `not-leaving.md`.

## Seen, and left

- **A gift opened while Pro runs** puts the word "gift" on the row, and then the longer day is no longer known as their own. At the end of Pro it is written over, and step 2 brings the paid Plus back, without the gift's days. That is F-53. If RevenueCat is silent just then, he is told, and the year is off the row until somebody looks.
- **Plus given for good is still cut by a store's word about Plus itself:** such a reader who buys Plus after all has that plan's day in its place. That is F-53's rule, and its plan says so now.
- **Two Pros at once**, a short one bought over a longer one, have the same fault for Pro (F-69). Nobody is offered a second Pro.
- **No email says that Pro has ended** to a member whose Plus runs on, nor three days before. Both go by the later of the two days. Before this patch they were told that all of it had ended, which was so. To plan them by Pro's own day, F-64 has to be mended first.
- **A free week that waited** begins when Pro is over if nothing of theirs stood on the row, and then runs beside the Plus that is put back a moment later. It touches a Plus that ends before its Pro, taken back early, and those whose year was written over before this patch.
- **The checker found two more in the words around it:** the plan page can name the wrong store for a Pro (F-71), and "Would you tell us why?" speaks of the wrong plan (F-72). Both wait until after round 2. And his phone can ring once for nothing, when an App Store Pro that took a Plus's place is given back: two words in one moment, once in 421 ends.
- **No test holds the hour** in `LIST_LAG_MS`. Whoever next touches it writes one.
- **The plan's page says "Renews on"** of a plan whose renewal is off as well (F-67). After this patch more members will read it, since we turn a Plus's renewal off when they buy Pro.
