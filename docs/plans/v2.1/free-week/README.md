# A free week of Plus, Christmas 2026

His word, 2026-12-25: "Purify Plus for a week on everyone's account for a week. After the week, it goes back to normal ... just add a week to everyone that already pays premium, right? In case they cancel in the future, they still get the extra week. Actually, think of it as a 1 week of premium activation ... But it's only for accounts that have already been made, not newly made." And a story card: "saying Merry Christmas in all like the popular ways ... And then at the bottom it's gonna say everyone has a free week of Purify Plus."

**State: made and tested, not started.** It starts when he pastes the SQL and presses Run. No new build and no website push: the apps in the stores read Plus from the account itself.

## Who gets what

| Account, at the moment it starts | What happens |
|---|---|
| No Plus today (never had it, or left) | Plus now, through January 1 (New York). Then the account is put back exactly as it was. |
| Paying, or in a trial, on Google Play, the App Store or the website | Nothing changes today: the next renewal would write over it. Their week waits, and begins by itself when their plan ends. |
| Plus that was given, with days left (a gift, complimentary) | Seven days go on the end. |
| Plus for life | Nothing to give. |
| Made after the start | Not in it. |

No card is asked, nothing renews, nobody is charged.

## What it would have broken, and what stops it

- **An email to every account.** The daily job writes "Your Plus has ended" to whoever's date passed in the last two days, and "come back" a month later. So the rows are put back by a timer within ten minutes of the end (04:59 UTC, six hours before that job). Held by `lib/email/__tests__/freeWeek.test.ts`.
- **"Renews on January 1"**, which reads as a charge, is what the plan screen says of a *gift*. The week is written as *complimentary*, which it words "Complimentary, until January 1" and "Complimentary access, with our thanks", in all 21 languages, in the apps readers have.
- **A member's week lost at their next renewal.** It is kept in a table of its own (`plus_weeks`), and a guard on the Plus table starts it when their plan ends. It is given once, however many times a store repeats its message.

What will look different for the week: every account counts as Plus in the admin ("comped"; the paying count does not move), and every name in Community carries the Plus mark. A reader can still buy Plus during it, and keeps what they bought.

## To start it

1. `paste.sql` is the text: the migration without its comments, and the line that starts the week (written by `sqltest.mjs --paste`, held to the migration by the test). He copies it whole into Supabase's SQL editor and presses Run. Supabase may ask twice, because the text holds the words "delete" and "drop": that is the putting back, and Run is right.
2. The answer is one line: how many accounts have the week, how many members' weeks are kept, how many gifts grew, when it ends, that the timer is set, and how full the database is (0.408 of the free plan's 0.5 GB on 2026-11-21).
3. Then the story card can go out: `docs/brand/kit/cards/story-christmas-2026.html`. Not before: its last line is true only then.

Running it again gives nothing twice, and says when the timer last ran. The same file goes to main with the next website push and starts nothing by itself.

**The way back**, if something is wrong: `select public.end_plus_weeks('christmas-2026');` ends it at once and puts every account back; members' waiting weeks are withdrawn (days already added to a gift stay).

**Another time** (Pascha): one line, `select * from public.start_plus_week('pascha-2027', '<the end, in UTC, away from 11:00>');`.

## Checked

`sqltest.mjs`, on Postgres 16 with the project's own Plus tables and the timer Supabase uses: 47 checks, among them two starts at once, a renewal, a cancellation, a trial's end, Pro's end, a purchase and a gift during the week, Plus for life bought and refunded, the end by the real timer, every account put back, the paste sent as one text and sent twice, and nobody but the owner able to call it. 20,000 accounts start in under two seconds.
