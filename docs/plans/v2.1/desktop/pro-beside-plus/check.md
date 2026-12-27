# The mends of a member's plan: the checker's word

Newest first. The word on F-58, a given Pro beside a paid Plus, stands below as it was.

## F-66, a gift that is opened in the moment a store writes: `gift-door.patch`

**In round 2, tree `c571578f7369a9b62be26ecf96321a0f7d8dcecb`: yes.** December 27, 2026, 13:17 UTC, by a checker who built none of it. It is the patch at `eb0b6895a`.

**In the round as it stands since `b4c767a90`, with this patch and the next: yes, too**, tree `5a87742faa218ac7463b7c01bde46154b76326b0`. Their fourteen files are the same there, letter for letter. What came to the round since is the two prayers and the list of pictures. It lies over the gift, so there is no tree of `main` alone to say yes to.

**One thing before the push:** the line "the server may mark a gift" in Edgar's one paste must say true. Were it false, no gift could be opened. None would be lost: each would still wait.

**In short.** Whoever opens a gift in the very moment that a store writes, that another gift of theirs is opened, or that something fails, ends with all of it. I held every step that a tap or a store takes on a member's row and gifts, on a real database, and let them go one at a time in an order drawn by lot, some of them failing. **4,660 such plays, 52,202 steps, 3,580 of them failing: every row ended as the same things leave it one after the other, each of them once, but for 12.** Those 12 are the one doubt that its builder names. I looked for a second and found none. 1,800 of the plays once more: 1,792 right, 7 in that doubt, and one where three steps failed within one opening. That gift is gone, and the server's log names it, to be put right by hand. On the round without this patch 149 of 300 such plays end right.

### What was asked, and what I found

| | Word | How I know |
|---|---|---|
| A plan bought, renewed or refunded as a gift is opened stays as the store says, with the gift's days on top or written over by the store, never a third thing | **Yes** | `orders.mjs`, new: 13 kinds of member, one to three taps, a second gift, one or two words of a store, Plus for life bought. What is right I work out there myself, apart from the website's code and from its builder's model. Its builder's own trial on this build: 68 of 68, 1,088 crossings |
| A gift counts once, and a tap that says "it is yours" is true | **Yes** | The same plays. `crossing` 16 of 16: 168 double taps with every step failing in turn, the order that paid twice, and a Pro bought in the same moment, lost 0 of 80 (before 69) |
| What waits after a failure can still be opened | **Yes** | The same, and `opened-and-written` 35 of 35 |
| The gift does everywhere else what it did | **Yes** | My older walks on this build: `who` 39 of 39 (38 before: two gifts at once both count now), `once` 9, `none` 12, `keeps` 28. `truth` fails its one line that may wait, `a-paying-member` its 28 lines of F-53, as before |
| The box in a browser | **Yes** | `card` 12 of 12, `more` 7 of 7, `ways` 41 of 41, on this build. It looks and speaks as before |
| F-58, F-60 and F-61 still hold, now that a word of a store watches both days | **Yes** | 450 made-up lives of 60 to 70 days on this build: two plans' words in the same instant, each word when it happens, RevenueCat silent on the day a Pro ends. No paid day went unheard. `pro-beside-plus` 32 of 32, `cannot-say` 56 of 56, `breaking` 32 of 32. `two-words` and `plan-ends` stand where they stood |
| The apps in readers' hands | **Yes** | `apps-compat.mjs` passes for 1.9 and 2.0. Both send the gift's id and read only whether it went well (`components/gifts/GiftBox.tsx:155` at their commits) |
| Types, lint, unit suite, the website's build | **Yes** | 0 errors, 0 errors, 19,589 pass and none fails, it builds |
| The tests hold it | **Yes** | 40 guards broken once each, 40 turn a test red (`breaks.mjs f66`) |

### What its builder asked me to look at

**`mayBeThere`.** Right in every case but the named doubt: a gift's own write fails, and another gift of theirs, as long or longer, was opened in that same instant. Then the first is taken as written, and its days are lost. It takes two different gifts within a tenth of a second and a database that fails between them, so I would hold nothing for it.

**Whether the model is too kind.** In one place, and it costs nothing today. It takes "the store spoke last and wrote over the gift" for a right end even where the gift's days had never been written at all. With the six words it plays that never happens: 0 of its orders with one or two failures. With a year of Pro bought beside a gift of Pro it does, 23 orders of 157, and that is the second half of the doubt, which its record names. I gave the model six more words and found no other.

### Left, and small. None holds it

1. That second half needs no new column: where a store is named, a gift of Pro is there only if the day of Pro on the row is the gift's very own. A longer one is the store's, which wrote over it. I tried it in a copy, two lines in `mayBeThere`: the model's 96 kinds of moment end right with up to two failures, that half is gone, and one test that holds today's rule changes with it. With F-53's patch, or never.
2. "The row changed each time it was looked at" surely wrote nothing, and is treated like a lost answer. Harmless, and hard to meet: three changes within one tap.
3. Nobody is told of the doubt, or of three failures in one opening, but the server's log. If it ever happened to a gift that somebody paid for, it would be found only by looking.

### Not checked

Production, the right to change a gift there above all (the one paste answers it). A server that stops between marking a gift and writing its days: that still loses it, as today, and the record says so. The apps' export: nothing of theirs is touched.

### To see it again

```
PLAYS=700 SEED=4 FAULTS=2 node docs/plans/v2.1/desktop/gift/check/run.mjs <the tree> orders --built      (PLAY=32 besides: that one alone, step by step)
node docs/plans/v2.1/desktop/gift/check/run.mjs <the tree> crossing opened-and-written who once none keeps --built
node docs/plans/v2.1/desktop/gift/check/breaks.mjs f66 <the tree>
```

## F-64 and half of F-65, who steps up to Pro is not leaving: `not-leaving.patch`

**In round 2, tree `c571578f7369a9b62be26ecf96321a0f7d8dcecb`: yes.** December 27, 2026, 13:17 UTC, by the same checker. It is the patch at `eb0b6895a`.

**In the round as it stands since `b4c767a90`, with both: yes, too**, tree `5a87742faa218ac7463b7c01bde46154b76326b0`, as above.

**In short.** Nobody who steps up from Plus to Pro is asked why they leave any more, or told that Pro ends when it renews. Whoever does turn Pro off still gets both. I let made-up members live day after day through the real webhook, let the day's real emails go out each evening, and held every letter against what they had done.

| 60 days each | Without the patch, 60 lives | With it, 120 lives | With it, 120 more, two plans' words in one instant |
|---|---|---|---|
| Asked why they leave, and had turned nothing off | 31 times | **0** | **0** |
| Told that a plan ends, and it goes on | 5 times | **0** | **0** |
| Turned their plan off, and not asked, or not told | 0 | 1, and older ("Left", 1) | 1, the same |
| Days on which the row was wrong about Pro's renewal | 657 of 2,322 | **0 of 4,534**, and 2 in a Pro's last day | **0 of 4,564**, and 1 in a Pro's last day |

### What was asked, and what I found

| | Word | How I know |
|---|---|---|
| Who steps up is not asked, nor told; who then turns Pro off is, once each | **Yes** | The lives above (`lives.mjs`, `stays`), and its builder's trial on this build, 6 of 6 |
| Beside a Pro that was given, their own Plus keeps its own words | **Yes** | The same trial. A given Pro is never taken for a bought one: a gift and Edgar's panel each count a day of their own from the moment they are used, and a Pro from RevenueCat's own dashboard comes with a word of no store we sell through. Read in the code |
| Who has Plus for life is not asked why they leave | **Yes** | The same trial, and a test |
| A Plus that was charged a day early is turned off too, and the letter names the day of the next charge | **Yes**, by its tests | `willCharge`, `chargesNext`. The App Store alone does it, and I can not play the App Store itself |
| Nothing anybody has is changed | **Yes** | It writes no last day. In the 240 lives each day that was paid for stood on the row, every day |
| The tests hold it | **Yes** | 17 guards broken once each, 16 turn a test red. The other is older: that a plan which is over is not turned off again (`lib/premium/lifetimeBilling.ts:155`) |

### What its builder asked me to look at

**Pro's last day.** Right as it is. A word about Plus in those hours can leave the wrong mark until the next morning's renewal. It did three times in 9,098 days, and once with a failed card of the Plus beneath. No letter went wrong by it.

**A Pro they bought, then made longer by a gift, counts as given.** I would take the same side: it is what happens today, and the other side could hide an end.

### Left, and small. None holds it, all of them older

1. **Who stepped up inside the App Store may not be told that Pro ends.** Word of the change can come after the payment, and puts the old Plus's far day back on the row. Then the row says that they have months left, and "ends in three days" stays away. It comes right when Pro is over (F-61). Once in each 120 lives.
2. **A card that failed for Pro stays on the row beside the Plus that goes on** once that Pro is over, until its next renewal: 17 days in the first 120 lives, 24 in the others. Edgar's panel then says "a renewal charge failed" of a Plus that is paid, and "ends in three days" stays away for a month after it.
3. **Whoever gets their money back for Pro within three days** of stepping up is asked why they leave, by the word of the Plus that we turned off. True enough, since that Plus does end. But they never turned it off, and nobody tells them that it will not renew.

### Not checked

The real RevenueCat and the stores. Its own page says that a change of plan comes "alongside" the first payment, and names no word that a replaced plan is cancelled in that same instant. If one did come within some hundredths of a second, before the word of Pro is kept, the mark would be as today. Rows that carry the wrong mark already keep it until Pro's next word: the record says so, and it is meant.

### To see it again

```
CRON_SECRET=rehearsal LIVES=120 DAYS=60 SEED=51 node docs/plans/v2.1/desktop/gift/check/run.mjs <the tree> lives:stays --built      (CROSS=1 before it for two words in one instant)
node docs/plans/v2.1/desktop/gift/check/breaks.mjs f64 <the tree>
```

## F-61, a longer Plus under a shorter Pro: `longer-plus.patch`

**Over `main` as it stands, on top of `after-check.patch`, tree `0dfb8acfe0c35a5caf80dd06c0b8e4f64da42c82`: yes.** December 27, 2026, 11:03 UTC, by a checker who built none of it. It is the patch at `edfb450c2`.

**In round 2, tree `9b1eff86425d45697e9625ab0cbbdddbd4306ce7`: yes, too.** Its eight files are the same there, letter for letter, and so they are in the round's newest tree, `b9efb9a39c6e9aec3139da30dd4798a29a112156`.

**In short.** Whoever pays for Plus and takes a shorter Pro on top of it keeps their Plus when that Pro is over, to its own last day. I let made-up members live day after day through the real webhook: they buy, renew, turn off, get their money back, have a card that fails, step up and down, in three stores. On every single day their row was held against what they had paid for. **1,480 lives, and nobody lost a paid day, or was given one too many, without his phone ringing.** On today's live site 27 of 80 such lives lose some, and nobody hears of it.

### What was asked, and what I found

| | Word | How I know |
|---|---|---|
| Pro is over: the Plus they paid for stands, by its own store, with its own renewal | **Yes** | 530 lives of 60 to 100 days, each word as it happens; 350 more where two plans' words land in the same instant, in any order, some of them twice (`lives.mjs`, `well` and `crossed`). My older trial of a plan's end, in eight moods of RevenueCat: 256 of 256 (`plan-ends`, `ends`) |
| RevenueCat is silent on that very day | **Yes** | 300 lives, silent seven times in ten: no paid day went that his phone did not ring for (`silent`) |
| Nothing comes back that was given back, or that Pro took the place of in the App Store | **Yes** | The same lives hold it, and its builder's own trial on my bench: 12 of 12 |
| Something newer lands a moment after the end: a renewal, a refund, a gift, Plus for life, a second Pro | **Yes** | The newer one stands, 16 of 16 each (`plan-ends`, `cross`) |
| A free week that waits | **Yes** | 200 lives. It began 120 times, 11 of them beside a Plus that was put back a moment later. That week is wasted, no day is lost, and its builder names it |
| What they read on their own plan page | **Yes** | In a browser, on round 2's build: Pro and its day while it runs, then Plus and its own last day (`plan-page.mjs`, 6 of 6). The apps in readers' hands take each day for its own plan too: read in their code |
| The day's emails | **Yes** | None says that everything has ended (`plan-ends`, `mail`) |
| F-58 and F-60 still hold | **Yes** | `two-words` 330 of 330 with a row and 270 of 270 for a first plan, `trial` 15, `unread` 24, `ahead` 7; `pro-beside-plus` 32, `cannot-say` 56, `breaking` 32 |
| Everywhere else the new write does what today's does | **Yes** | `same.mjs` with a seed of my own: 3,000 members and their twins, 6,847 words, the same row each time but for this mend |
| Plus for life is untouched | **Yes** | Asked 747,450 times: 0 differ (`for-life.mjs`) |
| The gift, in round 2 | **Yes** | My walks of the gift on that build: `who`, `once`, `none`, `keeps`, `truth` and `crossing` stand where they stood before it. What fails there is named already: a Pro bought, or a second gift opened, in the same moment (F-66, next on my list), gift days under a store's next word (F-53), and one line of `truth` that may wait |
| The apps in readers' hands | **Yes** | `apps-compat.mjs` passes for 1.9 and 2.0 |
| Types, lint, unit suite, the website's build, in round 2's tree | **Yes** | 0 errors, 0 errors, 19,534 pass and none fails, it builds |
| The tests hold it | **Yes** | 50 guards broken once each: 48 turn a test red. The other two only make its one hour longer or shorter (`breaks.mjs f61`) |

**Three of the 1,480 lost something, and not by this patch:** Plus given for good, before the paywall, to readers who then bought Plus after all. The store's day takes its place, as today. That is F-53's.

### What its builder asked me to look at

**A Plus given back in the very hour that Pro ends, of which no word reached us:** right as it is. RevenueCat sends two words of a refund, and a refused one again, so it takes all of them lost, and Pro over within that hour. Then no day is changed and his phone rings. After the hour its list is followed (40 of 40).

The rest of my ten lines: test money gives Plus by the website's own rule, so that testing works. Two plans of one kind (F-69) fail in the same six lines on today's live code, so not by this patch.

### Left, and small. None holds it

1. **The plan page names the wrong store for Pro.** We turn their old Plus off, its store sends word of it, and the page then says "Access via Google Play" of a Pro billed on the website, until Pro renews. The email three days before an end sends them to that store as well. So it is on the live site today. `not-leaving.patch` (F-64) stops that same word from touching the renewal and the failed card: the store's name belongs with those two.
2. **"Would you tell us why?"** names the later of the two days (`lib/email/lifecyclePlan.ts:190`). Whoever turns Pro off with a longer Plus beneath it reads that their Plus "is set to end" on the last day of Plus, and nothing of Pro. True when that Plus is off as well, and beside the point.
3. **One ring for nothing.** A Pro from the App Store that took the place of a Plus is given back: two words come in one moment, the first settles it, the second finds the row just written and rings. Once in the 421 ends of the longest run.
4. No test holds the hour itself (`LIST_LAG_MS`).
5. If the server stops between its answer and the look at RevenueCat, that look is lost and nobody is told. The day kept on the row stands. So it is with every such step here.

### The count and the statement for those hit before (`what-the-stores-say.sql`, `give-back.sql`)

**As both files stand since `fa01027db`: yes.** December 27, 2026, 14:00 UTC. The statement gives nobody a day too many, and may be pasted once the mends are live, at Edgar's own typed yes, since it writes on production. The line that I asked for below is in both, with one guard more: where a word of Plus names no start, the day of the word itself counts.

- **Tried anew over today's live code, on 900 lives of new seeds:** 300 of 100 days, 55 of 55 put right. 300 of 70 days, 60 of 60. 300 more where three in ten of the kept words name no start: 68 of 69, and the one it passes by is not touched. Nobody of the 900 got a day too many or was touched for nothing, and a second time it finds nobody. The count said the same numbers.

What I said of them before, at `edfb450c2`:

- **Tried over today's live code,** on random lives and not on cases picked for it. 300 lives of 70 days: 60 had lost paid days, it found the 60, put all right and touched none of the other 240. 300 lives of 100 days: 35 of 37. A second time it finds nobody.
- **The two it missed** had stepped down from Pro to Plus inside the App Store, and word of that Pro's end came with the payment for Plus. Both queries take any word of Pro in that hour for "Pro took the place of this Plus". Which of the two began later tells them apart: in both files `coalesce(w.paid_from, w.event_at) >= n.paid_from - interval '1 hour'` in place of `w.event_at >= n.event_at - interval '1 hour'`. With that line the missed ones are found, and in a third set of 300 lives 50 of 50, with nobody else touched.
- **How often it can happen:** RevenueCat's own page names only the payment for the new plan at a step down, so perhaps never. The line costs nothing.
- A plan that moved to another account is in no kept word (`TRANSFER` is not kept). Its old account could be given its days as well, if a Pro there had written over them. Each name is in the answer he gets.

### Not checked

The real RevenueCat, above all how far its list comes behind its own words in life. Whether the App Store and Google do what its pages say. Production: whether anybody was hit. The apps' export: the patch touches no page, style or code of theirs.

### To see it again

```
LIVES=300 DAYS=100 SEED=11 node docs/plans/v2.1/desktop/gift/check/run.mjs <the tree> lives:well --built      (or crossed, silent, weeks, forever)
LIVES=300 DAYS=70 SEED=21 node docs/plans/v2.1/desktop/gift/check/run.mjs <a tree without the mends> lives:give-back --built      (NOSTART=0.3 before it for words that name no start)
node docs/plans/v2.1/desktop/gift/check/run.mjs <the tree> plan-ends plan-page --built
node docs/plans/v2.1/desktop/gift/check/breaks.mjs f61 <the tree>
```

## F-60 and what goes with it: `after-check.patch`

**Over `main` as it stands (`711110531`), tree `5be162f865b7755bd6396c0ec26658b81894a9dd`: yes.** December 27, 2026, 08:01 UTC, by a checker who built none of it. It is the patch at `df7ac3436`.

**In round 2, with the gift, tree `e710f741070ac651b5562d426e7ea224b81dccb2`: yes, too.**

**In short.** A Pro just bought is not lost any more: 0 times of 136, at every distance, where today's live code loses it 142 times of 144 at the worst one, on made-up members. Whatever two words of a store cross on one member's row, both are kept, on their very first plan too. A free trial of Plus begun beside a paid Pro or Plus for life is turned off before it charges, and they read what really happened. Nothing I tried takes a day or a payment from anybody. **Nothing is left of what I had found.**

### What I had left the first time, and what became of it

My first yes, at 06:58 UTC, was for the patch before this one (tree `0f002134`, and `14260a58` in round 2). Its builder then took in the three small things I had left. Five files differ, two of them code, and those I read and tried again.

| | Mended | How I know |
|---|---|---|
| 1. A member's very first plan could lose its Pro when making their row failed at that moment | **Yes.** The table's own function, which writes the whole row, is out. What is refused is answered 500, and RevenueCat sends the word again | **270 of 270** right wherever a row can be made; 46 of 120 were wrong before when making it failed. Where none can ever be made, 60 made-up tries, the word waits at RevenueCat and nothing half is written |
| 2. A free trial of Pro, already charged for a next period that is Plus's, read as "they pay for Pro" | **Yes.** Of a trial its next period alone counts as paid | By its test and by breaking it: with the trial's own days counted again, a test turns red. Over 143,360 shapes of a subscription the new rule and today's differ only where the next period is charged already |
| 3. Two things no test saw: the new email's button, and the line in his log | **Yes** | Broken once each: a test turns red now |

**The one thing the first of them leans on:** the server makes a new member's row itself, without that function. The site does it today when he gives a member Plus from his panel (`app/api/admin/subscriptions/comp/route.ts:93`), and no migration takes the right away. On the live database itself I did not look.

### What was asked, and what I found

| | Word | How I know |
|---|---|---|
| A step up from Plus to Pro keeps the Pro | **Yes** | Tried at eight distances, and with both words at once: lost 0 of 96 and 0 of 40 (`breaking.mjs`) |
| Two words on one row, the write slow, refused once, or done and its answer lost | **Yes** | Six pairs, five orders, eleven troubles: with a row **330 of 330**, a first plan **270 of 270** where a row can be made. Today's live code: 210 of 300 (`two-words.mjs`, part `cross`) |
| A free trial of Plus beside a higher plan: turned off, and told truly | **Yes** | Tried 180 ways: paid Pro in another store and in the same one, Plus for life, given Pro, Pro on trial; the website, Google and Apple; RevenueCat well, silent, a moment behind, or refusing; the word once, twice in one instant, and again. Nothing they pay for is touched, one email each, and his phone rings only where nobody could check or a trial may still be on (part `trial`) |
| A next period that is charged ahead and is another product's: "not known" | **Yes** | Tried 7 ways (part `ahead`), and the old rule held against the new over 143,360 shapes of a subscription: they differ only where the next period is charged already |
| Plus for life cannot be read: nothing is written, the word comes again, then once | **Yes** | 24 of 24 (part `unread`) |
| F-58's mend still holds | **Yes** | `pro-beside-plus` 32 of 32, `cannot-say` 56 of 56, `breaking` 32 of 32 |
| Plus for life is untouched | **Yes** | The live code and the new were asked the same thing 747,450 times: 0 differ (`for-life.mjs`) |
| The new write does what today's does, when nothing crosses | **Yes** | With the patch before, and the line it tries has not changed: the builder's `same.mjs` with a seed of my own, 900 twins, 2,274 words, the same row each time. Four times the one corner it names itself, where the new one is right |
| The apps in readers' hands | **Yes** | `apps-compat.mjs` passes for 1.9 and 2.0. No route they call answers otherwise |
| Types, lint, unit suite, the website's build | **Yes** | 0 errors, 0 errors, it builds. The whole suite ran with the patch before, 18,978 pass and none fails; with this one the 2,740 nearest: 2,734 pass, 6 are skipped, none fails |
| The tests hold it | **Yes** | 49 guards broken once each: 46 turn a test red. The other three change nothing real (`breaks.mjs f60`) |

**What RevenueCat's own pages say** bears the new reading out: `ends_at` differs from the period's end only when the next one is paid already, and `pending_changes` names what the next one will be.

### His, before it goes up

- The words of one new email, "You already have Plus" (`after-check-emails.jpg`). They are true in every case I tried.
- One line of `.claude/rules/data.md`: "Entitlements are written by the service role alone, through `upsert_entitlement`". The mend writes the row directly, on purpose: the function cannot leave a column alone.

### Still there, each with its number

- **F-61, F-62, F-63** are as they were, and the tries that show them still do.
- **The gift's own door has F-60's fault too** (`app/api/gifts/claim/route.ts`, number 1 in `../gift/check.md`). This patch brings the way to mend it and does not touch that file.
- **One charge told twice in one instant:** the email may still say that they were charged and not that it went back (3 of 10). Its new words are true either way, and so are those on his phone.
- **His counts miss a member whose Pro runs and whose Plus has ended:** they look at Plus's day alone (`lib/admin/goals.server.ts:208`, `lib/admin/level.server.ts:31`, `app/api/owner/digest/route.ts:81`, `app/api/admin/api-limits/route.ts:118`). Older, his figures only.

### Not checked

The real RevenueCat: every answer was made up after its own pages, and how near two words land in life I can not see. Whether any member lost a Pro to it before: the query below is still his to say yes to. The apps' export: the patch touches no page, style or code of theirs. The gift's own walks in round 2 (`who`, `once`, `none`, `opened-and-written`, `keeps`, `truth`) ran on the tree before; these five files are all that differ, and none of them is the gift's.

### To see it again

```
node docs/plans/v2.1/desktop/gift/check/run.mjs <the tree> two-words:cross two-words:trial two-words:unread two-words:ahead --built
node docs/plans/v2.1/desktop/gift/check/run.mjs <the tree> pro-beside-plus cannot-say breaking --built
node docs/plans/v2.1/desktop/gift/check/for-life.mjs <the tree with the mend> <the tree without it>
node docs/plans/v2.1/desktop/gift/check/pays.mjs <the tree with the mend> <the tree without it>
node docs/plans/v2.1/desktop/gift/check/breaks.mjs f60 <the tree with the mend>
```

---

# F-58, a given Pro beside a paid Plus: the checker's word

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
