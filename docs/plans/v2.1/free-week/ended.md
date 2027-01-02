# The free week of Plus: how it ended

One page, without figures: they went to the Overseer by message. The whole story of the week is in `README.md`.

**State: OVER, January 1, 11:59 PM in New York (04:59 UTC on January 2).** Still to be read: the letters of January 2, after the daily job of 11:00 UTC.

His words, typed in the Overseer's chat on January 2, 2027, about 02:20 UTC: "turn off everyone's free 7 days of free plus. and ensure the users that are paying keep their subscription and the your plus is being removed doesn't get sent to their email and doesn't get shown in their app."

## What was seen as it ended

The owner's own numbers, and RevenueCat's own count of active subscriptions, read at 04:46 UTC and again at 05:12, before and after:

- **Who pays:** the same number before and after, and RevenueCat's own count fits it, the developer's own subscription beside it. So, by the count, nobody who pays was without Plus. It is not read from a list of names.
- **Gifts, trials, renewal turned off:** the same.
- **Plus that was given:** back where it was before the week, but for a few: members of December 25 whose own plan has ended since stand on their own seven days (below). That fits by the count; it is not read from a list of names.
- **Letters:** the week's own two stood where they were. The three about an end ("Your Plus has ended", "ends in three days", "come back") are not in these numbers: the live site does not count them before `b4333b72e` is on it. They are written by the daily job of 11:00 UTC, and are still to be read.
- **Not seen from here:** whether the timer has put the rows back. The numbers go by the date, and would look the same without it.

## What was proved before it, on the live code (`74e1dd3ae`)

| Asked | How | Answer |
|---|---|---|
| The week ends by itself, for everyone | `sqltest.mjs`, by the real timer on a fresh database | Yes, 74 checks |
| The end touches nobody with Plus of their own | The same test: one row of each of 17 kinds, before and after. The end does not write them at all | Yes |
| A purchase in the very moment of the end stands | The same test, from either side, for a reader who never had Plus and for one who left long ago | Yes |
| From the last minute of the week to January 9, each has what is theirs, and no letter and no window about an end that is not their own | `rehearsal.test.ts`, with the site's own webhook, email job and database: 28 kinds of reader, 19 looks each, once with the week and once without it | Yes, but for two old gaps, below |
| What a phone shows at that minute | The apps of 1.9 and 2.0 and the branch of January 2, built and opened as 15 made-up readers: before, across the minute with the app open, on the next opening, and the day after | Whoever has Plus of their own sees nothing at all: their plan, their tools and what they saved are the same, laid over each other pixel by pixel, and the pages that tell the day differ by the day alone |
| What the website shows | The live website's own build, signed in as the same 15 on January 3, 6 and 9, on a phone, and as six of them on a computer. Two whose own last seven days end on January 7 must be asked on January 6, and are: so the walk does see a window when there is one | Nobody else is asked anything, and no page says a word about an end |
| What the other jobs of the day write | Read in the code, and the daily job run whole in the rehearsal | Nothing about Plus but what a reader's own plan does. Retention, the release letter, the prayer reminders and the bell never speak of an end. No version of the app writes a notification by itself |

**A reader of the week, when it is over.** Nothing moves while they look. The next time they come back to the app, a look of Plus they wear goes back to plain dark by itself. Their notes, marks, journal and collections are there. The Plus button sells again. No window, and no word that something ended or was taken. The look they chose is remembered, for the day they take Plus.

**A member who left, and whose own plan ran out during the week,** has seven days now, from the day it ran out (his word of December 25: "In case they cancel in the future, they still get the extra week"). When those are over, from January 5 on, they get what anyone gets whose Plus ends: the window in its last two days on the website, and one letter, "Your Plus has ended". That is right, and it is the same for a member of that day who leaves later: their seven days begin when their plan ends.

## Two old gaps, found on the way

Neither is from the week. Both are live, both are mended on the branch (`9b1d4999c`, then `c4a757531` and `a1f39ab79`) with tests that fail on the live code, and both wait for his word. The three commits go together: the website's checker found two holes in the first.

1. **A card that fails** (audit F-75). Plus stopped at once, and "Your Plus has ended" went the next morning, though the store still gives the member days to mend it. Now it runs to the end of those days, and if the card is never mended, the letter goes then, once. (The first hole: the store's word that it is over names the month that was paid, days back, and by that day the letter was too late to go. The second: a change of plan names that past day too, and could stand over a year they had just paid for.)
2. **A renewal told late** (audit F-76). When a store's word of a renewal came after the morning's letters, a member who had just paid was told that it had ended. Now that letter waits a day while a plan is set to renew.

**Until they are live, his own hand holds that letter for one member:** Admin, Readers, the member, "Comp Plus", Plus (Pro for who pays for Pro), 30 days. Tried on the live rules: no letter on any of the thirty days, and the store's next word puts their own plan back. The admin does not say which member it is; RevenueCat does, by the account's number.

## What could not be seen from outside

Whoever's week is over counts as free by the date alone, so the owner's numbers look the same whether the timer has put the rows back or not, and they count no letter but the week's own two. Two counts more are on the branch (`b4333b72e`, `5cd50e29a`): `letters1`, the last day's letters about Plus, and `weeksOver`, the weeks not put back. Without them, this line, which only reads, says it in Supabase: none to put back, and the minute it was done.

```sql
select count(*) filter (where kind = 'running' and settled_at is null and ends_at < now()) as still_to_put_back, max(settled_at) filter (where kind = 'running') as put_back_at from public.plus_weeks;
```

If the timer had not run, no letter would go all the same: the second lock, on the log of the emails themselves, was proved with the timer broken on purpose (`README.md`, "Checked").

## What was not tried

- A real phone, and an iPhone's own build: the app was opened in a browser the way each shell opens it.
- A store's own events: RevenueCat's were made up after its own pages.
- The prices on the Plus page: a build made here holds no store's keys, so it says that Plus cannot be bought.
