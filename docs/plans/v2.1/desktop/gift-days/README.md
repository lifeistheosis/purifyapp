# A gift's days are never lost to the store

**State: being built, December 27, 2026, 15:31 UTC.** Edgar typed "yes build the mend" in its builder's chat (seen at 14:25 UTC), in answer to: "as a saved patch, with nothing going live". So nothing in production is touched or read, and his typed word comes again before any of it goes live. Finding F-53. The rule is written: in 18,000 made-up lives, counted hour by hour, every gift was there to the hour, though words were late, came twice and crossed. What there is so far is `days-are-safe.unfinished.patch`, over rounds 2 and 3 together; the webhook on a made-up database, the older tests, the build and the trials are still to come.

- **Today, live:** somebody who pays opens a gift and has all its days, until their store writes to us again: a renewal, the renewal turned off, one failed card. Then the whole gift is gone, and nobody is told. It takes gifts that were paid for too, the year sold at purifyapp.net/give among them. Whoever opens a gift first and then buys, or starts a trial, loses the rest of it the same way.
- **Recommended:** the rule below, without SQL. In 60,000 made-up lives it kept every gift to the day; today's code did in 18 of 100 (`trial/README.md`).
- **Size:** middling: one new rule, and a few lines in ten files. **Hard:** yes, but the hard part is worked out and tried. **Risk:** it writes who has Plus. So nothing changes for a member without a gift, a switch turns it off, and a checker of its own reads it.

## The rule

> **A gift's day is used only on a day that nobody paid for.**

It is his own rule twice already: the free week waits for the end of a paid plan (his word of December 25), and so does the gift that comes with an order. Say somebody pays until January 12 and opens 90 days. Today the renewal leaves them February 12, and the 90 are gone. With the rule it leaves them February 12 too, and the day they stop paying, the 90 begin.

| The store says | Their row says | The gift |
|---|---|---|
| A purchase, a trial, a renewal, renewal on again, a change of plan | The store's own day and name, as today | Waits, whole |
| Renewal turned off, a failed card, a pause | The store's day, and what is left of the gift after it | Follows the plan |
| The end, or a refund | What is left of the gift, from that moment; the refunded time is not given | Runs |
| The same word twice, late, or after a newer one | As if it had come once, in time | The same |
| Nothing, though a renewal was due | What is left of the gift, within the hour | Runs, and gets those days back if they turn out to be paid for |

A given Pro runs at once beside a paid Plus and waits behind a paid Pro. A given Plus waits behind either. **A member with no opened gift never meets the rule:** today's lines write their row.

**Four things found since, which the build covers. The first three need the same reading of the words:**

- **Two plans of one kind in two stores (F-69).** Each store's own newest word counts, and the longest plan stands. Today the older one's end, or its late refund, takes the newer one's paid days. This one is for every member, so those with two such plans meet the rule as well.
- **A word that comes late (F-62, F-63),** for every member. RevenueCat sends a refused word again for more than an hour, and today the last to come counts as the newest: a failed card takes back days that were paid for since. A late word is passed over only where a newer one of the same product in the same store is kept, and its day is not later than the one that stands.
- **Plus given for good** to readers from before the paywall (`legacy`) is a gift without an end. Pro no longer takes it (F-61), but a store's word about Plus itself still does.
- **What F-66 leaves in doubt.** The answer to a gift's first write is lost, and in that same moment a longer plan is there: the gift is taken as written, and its days are lost. For a gift of Pro beside a longer Pro just bought, no new column is needed: where a store is named, the gift is there only if the day of Pro is the gift's own, to the second. Two lines in `mayBeThere`, tried by the checker in a copy (all 96 kinds of moment end right), and the test at `grant.test.ts:84` turns round with it. The other half, two gifts at once, stays, and only the server's log hears of it: his phone should.

## How it is exact without SQL

No date is added to or cut. The day is worked out anew each time from what is already kept: `gifts` (how long, and when opened), `plus_events` (each word of a store since November 2026, with the start and end it speaks of) and the free week. A plan older than that is known from its row and its next word.

1. **The webhook,** for a member with an opened gift: keep the word first (if that fails, RevenueCat is told to send it again), work the day out, write it, and read once more, in case another word came in the same instant. A plan that moves between two accounts is kept for both, which it is not today.
2. **Opening a gift.** If their plan renews, nothing is written, and the box says what it says of an order's gift, in all 21 languages: "Nothing changes today. The gift waits here for when your plan ends." For everybody else as today, never less.
3. **An hourly look** at members with an opened gift. It only ever adds: after a plan that ended without a word, for a gift opened and never written (F-54), for a free week that waited behind a gift. Plus for life is left alone, and so is a Plus that he gave by hand, while it runs.
4. **A switch** on Render brings today's code back, and the activity log keeps each row before and after.

**What SQL would add,** not recommended now, is one case more: a gift opened while a Plus given by hand still runs, by somebody who buys before that ends, is counted from its opening (no worse than today). It would take `alter table public.gifts add column if not exists begins_at timestamptz;`.

## What the reader is told

- **Their plan's page:** "Renews on" names the day the store really charges; today, after a gift, the apps name a later one. Once they turn it off, the website says "Until" and the gift's last day. The apps 1.9 and 2.0 say "Renews on" over any gift, as they do now. Nothing they read changes.
- **The emails** need no new word. "Nothing has been lost", after a failed card, becomes true of the gift too; "ends in three days" and "has ended" come at the gift's end. One who pays still gets no gift's email, since it says that nothing is charged.
- **They may wonder:** a payer opens a gift and their day does not move. The website's box says why; the box in those two apps can not. The same words could stand on the plan's page, one quiet line where a gift waits. The Overseer would have it: drawn with part 2, for him to see.

## The files, in two parts, over round 2

Four mends touch the same lines, for every member, and go up with round 2 (`../pro-beside-plus/README.md`): F-60, F-61, F-66 and F-64. This one is laid over them. F-66 has made it shorter: a gift is written by a function that sees the row as it stands, and may say that nothing is to be written.

1. **The days are safe.** It can go up with round 2 or with the first push after it, once he and its checker have said yes. New: `lib/gifts/days.ts` (the rule), `lib/gifts/days.server.ts` (what it reads). Changed: `app/api/billing/revenuecat/route.ts`, `lib/billing/webhookGrant.ts` (its comment), `lib/billing/plusEvents.ts`, `lib/ops/maintenance.ts`, `lib/email/lifecycle.ts` (the look comes before the day's emails), `lib/premium/lifetimeServer.ts` (it takes a member's newest word, whatever it is, so it must pass over a move).
2. **The box says so:** `app/api/gifts/claim/route.ts`, `components/gifts/GiftBox.tsx`, `lib/gifts/letter.ts`, and the admin's warning in `GiftLetterStep.tsx`: "The gift waits until their plan ends", in place of "are lost".

**Not chosen.** *The two days added up in the row at all times:* the apps would say "Renews on" a day months after the store charges. *The gift tied while they pay:* no help to whoever opens it first and buys later. *A column that counts the days down:* SQL, and wrong whenever a word is late.

## What can go wrong

- **A product whose name says neither Plus nor Pro.** A kept word has no other field for it. There today's code writes, and the log says so. **`what-the-stores-say.sql` answers this before anything is built,** and whether renewals, refunds and failed cards name the days that RevenueCat's papers say.
- **A word that never comes,** though RevenueCat tries again. With one lost for ever in every life, 96 of 100 were still right to the day (today's code: 16); the rest were off by some weeks, as many too long as too short.
- **Taking a gift back by hand** then means deleting it from `gifts`; if only the row is cut, the look puts the days back. The admin says so where he does it (part 2).
- **The credit toward Plus for life** is none once they turn their plan off with a gift waiting, since the row then says "gift". That belongs to F-59, his to decide.

## What the first query may answer

`what-the-stores-say.sql` goes to him before part 1 goes up. These answers would change the rule; any other changes nothing.

| It says | Then |
|---|---|
| "every kind of word": one that `word()` in `trial/rule.mjs` does not name | It gets its line there. Without one, its days count and its meaning does not |
| A word other than `TRANSFER` "lacks its start or its end" | Its period is found by the end alone |
| "a renewal begins", in Google Play or on the website, "before the last period ended" | Two plans run side by side there: the older one keeps its days (F-61) |
| "a refund names" "the end of the period", or "an expiry names" "a later day" | The time is over at the word's own moment, not at the day it names |
| "the plan by the product's name": "does not say" | **The likeliest, for the website.** The mend needs those names in a list, or gifts are still lost for whoever has such a product |
| "a word of the end names" "a period not told before", more than now and then | Its period is found by the end, not by the start |

**The last seven rows are a question of their own:** members who have paid for more than their row holds, and how it came. They are counts, and each should say 0. They know a plan by its product's name alone, so read them beside the row of names.

| The row | Above 0 |
|---|---|
| A paid Pro, or a paid Plus "under a Pro that is over", or "a gift was opened within a minute of it", or "otherwise" | Somebody has paid and goes without it today (F-60, F-61, F-66). The push of those mends presses. Then `../pro-beside-plus/give-back.sql` puts each of them right, at his own typed yes: it writes |
| A paid Plus "under a Pro that still runs" | Nothing is missing yet, since Pro carries Plus. Once the mend of F-61 is live, it puts them right by itself on the day that Pro is over |
| A paid Plus "whose last days they did not have" | Those days are gone by, and no store gives them again. A gift of as many, at his word |

## Who has lost one already

`who-lost-one.sql`: one select, for him alone, in Supabase's SQL editor. It names each gift that a store's word has taken ("yes"), that the next word will take ("next"), or that was opened before the words were kept ("maybe"), and the days that were left. What it answers goes to him in the chat alone.

**Those stay as they are until he has seen the list;** one date in the code sees to it. Recommended: once part 1 is live he gives the days again with the admin's own button, and for one who pays they wait. The other way is to take that date out: they come back by themselves, with no word to anyone, and twice to whoever he has already given them again.

**Until it is live** more gifts can be lost, and the year is on sale. I would leave it on sale: each one will be on that list.

**Not checked:** what RevenueCat really sends. It is taken from its papers ([the events](https://www.revenuecat.com/docs/integrations/webhooks/event-types-and-fields), [their order](https://www.revenuecat.com/docs/integrations/webhooks/event-flows)), and the second query is there to hold it against what was kept. Who has lost a gift is not known here.
