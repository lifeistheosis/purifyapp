# A gift's days are never lost to the store

**State, January 2, 2027: part 1 is on the branch and whole. Nothing of it is live.** Edgar typed "yes build the mend" in its builder's chat (December 27, 14:25 UTC), in answer to: "as a saved patch, with nothing going live". So nothing in production is touched or read, and **his typed word comes again before any of it goes up.** Finding F-53. What each part does, how it was tried and what it leaves: `built.md`.

- **Part 1,** `days-are-safe.patch`: no word of a store takes a gift's days. Whole by itself, for the server alone, without SQL and without a new word for a reader. It lies over the website's next push (`../after-january-1/round.json`), with that push's mends for readers who pay under it, and is for the push after it. The `round.json` of this folder lays it. It closes F-62, F-63, F-69, F-79 and the first part of F-73 too.
- **Part 2,** `the-box-says-so.unfinished.patch`: the box, the plan's page and the admin say that a gift waits. The picture: `the-box-says-so.png`. It was cut over the part 1 of December 27, so it has to be laid anew over this one, and Edgar has not seen it.
- **Next:** a fresh checker on part 1, with `check-list.md`.

- **Today, live:** somebody who pays opens a gift and has all its days, until their store writes to us again: a renewal, the renewal turned off, one failed card. Then the whole gift is gone, and nobody is told. It takes gifts that were paid for too, the year sold at purifyapp.net/give among them. Whoever opens a gift first and then buys, or starts a trial, loses the rest of it the same way.
- **With the mend:** every day of it is there once their plan is over. The rule is below. It needs no SQL.
- **Risk:** it writes who has Plus. So a member without a gift is written by today's lines, but for the cases named below; a switch turns it off (`GIFT_DAYS`, in `built.md`); and a checker of its own reads it.

## Before it goes live, in this order

1. **Its checker's yes,** to each part: a fresh one, who read neither this nor the push before it. It need not hurry: a gift that a word takes meanwhile comes back by itself, below.
2. **Edgar pastes `what-the-stores-say.sql`,** for part 1: it only reads. "What the first query may answer", below, says which answers would change the rule.
3. **He sees part 2's picture and words** (`built.md`, "What he sees").
4. **His typed yes to the push.** Part 1 can go up alone. Part 2 wants part 1.
5. Once it is live: `who-lost-one.sql`, for him alone, and what he wants done for those on it.

## The rule

> **A gift's day is used only on a day that nobody paid for.**

It is his own rule twice already: the free week waits for the end of a paid plan (his word of December 25), and so does the gift that comes with an order. Say somebody pays until January 12 and opens 90 days. Today the renewal leaves them February 12, and the 90 are gone. With the rule it leaves them February 12 too, and the day they stop paying, the 90 begin.

| The store says | Their row says | The gift |
|---|---|---|
| A purchase, a trial, a renewal, renewal on again, a change of plan | The store's own day and name, as today | Waits, whole |
| Renewal turned off, a failed card, a pause | The store's day, and what is left of the gift after it. Of a failed card that is the last of the days that the store gives them to mend it (F-75) | Follows the plan |
| The end, or a refund | What is left of the gift, from that moment; the refunded time is not given | Runs |
| The same word twice, late, or after a newer one | As if it had come once, in time | The same |
| Nothing, though a renewal was due | What is left of the gift, within the hour | Runs, and gets those days back if they turn out to be paid for |

A given Pro runs at once beside a paid Plus and waits behind a paid Pro. A given Plus waits behind either, and behind a given Pro.

**Who meets the rule.** Everybody else's row is written by today's lines:

1. **Whoever has opened a gift** that has days left, or that gave them the last day they have.
2. **Whoever has two plans of one kind at once,** in two stores or in one (F-69). Each store's own newest word counts, and the longest plan stands. Today the older one's end, or its late refund, takes the newer one's paid days.
3. **Whoever's store sends a word after a newer one of the same plan, with a later day in it** (F-62): a purchase that is told after its own refund. A plan that was changed for another counts as the same plan: a year of Plus whose change for a month of Pro is told after the payment for the Pro (F-73, 1).

And for every member, a word that comes late says only what no newer word of the same plan has said (F-62, F-63). RevenueCat sends a refused word again for more than an hour, and today the last to come counts as the newest: a failed card takes back days that were paid for since. In the same way **a change of plan gives its day only where the row has an earlier one** (F-79): it names the last day of the plan they leave, and told after the payment it took a year that was just paid for back to the month.

**Plus given for good** to readers from before the paywall (`legacy`) is a gift without an end. A store's word about Plus no longer takes it.

## How it is exact without SQL

No date is added to or cut. The day is worked out anew each time from what is already kept: `gifts` (how long, and when opened), `plus_events` (each word of a store since November 2026, with the start and end it speaks of), the free week and Plus for life. A plan older than that is known from its row and its next word.

1. **The webhook** keeps the word first, works the day out, writes it, and reads once more, in case another word came in the same instant, or a gift was opened in it. If the word of a member with a gift could not be kept, RevenueCat is told to send it again. A plan that moves between two accounts is kept for both, which it is not today.
2. **Opening a gift** (part 2; with part 1 alone it is as today, and the days are added once, whatever lands in that moment). If their plan renews, nothing is written but that it is opened, and the box says what it says of an order's gift, in all 21 languages: "Nothing changes today. The gift waits here for when your plan ends." For everybody else as today, never less.
3. **An hourly look** at members with an opened gift. It only ever adds: after a plan that ended without a word, for a gift opened and never written (F-54), for a free week that waited behind a gift. Plus for life is left alone, and so is a Plus that he gave by hand, while it runs.
4. **The switch** brings today's code back, and the activity log keeps each row before and after (`gift.days`).

**What SQL would add,** not recommended now, is one case more: a gift opened while a Plus given by hand still runs, by somebody who buys before that ends, is counted from its opening (no worse than today). It would take `alter table public.gifts add column if not exists begins_at timestamptz;`.

**Not chosen.** *The two days added up in the row at all times:* the apps would say "Renews on" a day months after the store charges. *The gift tied while they pay:* no help to whoever opens it first and buys later. *A column that counts the days down:* SQL, and wrong whenever a word is late.

## What can go wrong

- **A product whose name says neither Plus nor Pro.** A kept word has no other field for it. There today's code writes, and the log says so. **`what-the-stores-say.sql` answers this before part 1 goes up,** and whether renewals, refunds and failed cards name the days that RevenueCat's papers say.
- **A word that never comes,** though RevenueCat tries again. With one lost for ever in every life, 96 of 100 were still right to the day (today's code: 16); the rest were off by some weeks, as many too long as too short.
- **Taking a gift back by hand** now means deleting it from `gifts` first; if only the row is cut, the look puts the days back. A reader's card in the admin says so (part 2).
- **The credit toward Plus for life** is none once they turn their plan off with a gift waiting, since the row then says "gift". That belongs to F-59, his to decide.

## What the first query may answer

`what-the-stores-say.sql` goes to him before part 1 goes up. These answers would change the rule; any other changes nothing.

| It says | Then |
|---|---|
| "every kind of word": one that `says()` in `lib/gifts/days.ts` does not name | It gets its line there. Without one, its days count and its meaning does not |
| "a failed card names" "a later day", before this is live | RevenueCat then names the days of grace in the field that we took for the month paid to. Nothing is lost by it, but `lastDayOf` (`lib/billing/webhookGrant.ts`) says otherwise, and is read again. Once it is live, a later day there is as it should be: the days of grace are kept with the word |
| A word other than `TRANSFER` "lacks its start or its end" | Its period is found by the end alone |
| "a renewal begins", in Google Play or on the website, "before the last period ended" | Two plans run side by side there: the older one keeps its days (F-61) |
| "a refund names" "the end of the period", or "an expiry names" "a later day" | The time is over at the word's own moment, not at the day it names |
| "the plan by the product's name": "does not say" | **The likeliest, for the website.** Its name goes into `NAMED` (`lib/gifts/days.server.ts`), one line for each, or gifts are still lost for whoever has such a product |
| "a word of the end names" "a period not told before", more than now and then | Its period is found by the end, not by the start |

**The last seven rows are a question of their own:** members who have paid for more than their row holds, and how it came. They are counts, and each should say 0. They know a plan by its product's name alone, so read them beside the row of names.

| The row | Above 0 |
|---|---|
| A paid Pro, or a paid Plus "under a Pro that is over", or "a gift was opened within a minute of it", or "otherwise" | Somebody has paid and goes without it today (F-60, F-61, F-66). The push of those mends presses. Then `../pro-beside-plus/give-back.sql` puts each of them right, at his own typed yes: it writes |
| A paid Plus "under a Pro that still runs" | Nothing is missing yet, since Pro carries Plus. Once the mend of F-61 is live, it puts them right by itself on the day that Pro is over |
| A paid Plus "whose last days they did not have" | Those days are gone by, and no store gives them again. A gift of as many, at his word |

## Who has lost one already

`who-lost-one.sql`: one select, for him alone, in Supabase's SQL editor. It names each gift that a store's word has taken ("yes"), that the next word will take ("next"), that a word took while the mend waited and that comes back by itself ("back"), or that was opened before the words were kept ("maybe"), and the days that were left. What it answers goes to him in the chat alone.

**Those stay as they are until he has seen the list;** one date in the code sees to it (`COUNTS_FROM`, December 27, 2026, 15:00 UTC; the query has the same). A gift that a word takes after that moment, while the mend waits to go up, comes back within the hour once it is live. Recommended: once part 1 is live he gives the lost days again with the admin's own button, and for one who pays they wait. The other way is to set the switch to an earlier day: they come back by themselves, with no word to anyone, and twice to whoever he has already given them again.

**Until it is live** more gifts can be lost, and the year is on sale. I would leave it on sale: each one is on that list, or comes back by itself.

**Not checked:** what RevenueCat really sends. It is taken from its papers ([the events](https://www.revenuecat.com/docs/integrations/webhooks/event-types-and-fields), [their order](https://www.revenuecat.com/docs/integrations/webhooks/event-flows)), and the first query is there to hold it against what was kept. Who has lost a gift is not known here.
