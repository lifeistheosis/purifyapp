# Plus for life: twenty Founding Members, then $299 (for his yes)

His words, 2026-11-30: "I want it to be the most expensive subscription ... more than the yearly for the Pro"; "just stick with 299 for lifetime"; "we could do $2.49 for the first 20, right? Or the first 10, and then $300 for anyone after that"; "20 spots is good. I like that."

Status (2026-11-30, at his "start Working on that"): **the money side is built on the branch and held from main.** What waits on him: his sign-off on the SQL, the drawing of the pricing card, the terms' words, and three switches only he can set (below).

What is built: `supabase/migrations/20261130041430_plus_for_life.sql` (the twenty places, the purchases, one transaction to settle, the refund, and a guard on entitlements so no write can shorten Plus for life; run twice on a local Postgres 16 and walked through twelve money paths, 2026-11-30); `lib/premium/lifetime.ts` (the prices, the credit, the metadata checked to the cent); `app/api/plus-life` (the quote) and `app/api/plus-life/checkout` (server-priced Stripe Checkout, the place held while it is open); the Stripe webhook (settle, expired, refunded); the admin's Subscriptions counts (Plus for life apart from monthly income, founders N of 20, money in). Tests: `lib/premium/__tests__/lifetime.test.ts`.

His switches, after the SQL: `PLUS_LIFETIME_OPEN=1` on Render (until then nothing shows and the checkout answers "not open yet"); in Stripe, the webhook endpoint's events gain `checkout.session.expired` (a place left unpaid comes back at once, not an hour later) and `charge.refunded` (a full refund ends Plus for life and frees the number).

Known on the apps in readers' hands (1.9): a lifetime member's Your plan reads "Renews on December 31, 2999" there; 2.0 says "Lifetime". Plus itself works on 1.9, which reads only that the date is ahead.

## The offer

| Who | Price | What |
|---|---|---|
| The first 20 | $249 | Purify Plus for life, and the title Founding Member, numbered #1 to #20, theirs for good |
| Everyone after | $299 | Purify Plus for life |

- On the website first (Stripe): the money lands in days. The stores later, once their products are set up in Play Console and App Store Connect.
- Plus, not Pro: a year of Pro stays $199 and keeps its boxes.
- A later sale at a lower price goes out under another name, so "Founding" stays the twenty's (the caution named to him).

## What it takes (ours, at his yes)

1. **One database change, for his sign-off** (written to run twice): twenty numbered places. A place is held while a buyer is at the checkout (as long as Stripe's session lasts), and taken when the payment lands, so two buyers never get #20 and nobody pays $249 after the twentieth.
2. **The checkout:** the server sets the price (founding while a place can be held, else $299), never the page (`docs/audit` money rules: the client sends no price).
3. **The grant:** paid, the account's Plus runs for life (`entitlements.plus_until` far in the future, through `upsert_entitlement`). **A subscription that ends never shortens it:** the store and web webhooks are taught to leave a lifetime grant as it is. Tested, because it is money.
4. **A member who already subscribes** is told plainly to cancel the subscription after buying, with the steps for their store; a web subscription is ended for them.
5. **The pricing page and the paywall:** a "Plus for life" card: "Founding Member, $249. 20 places, N left", then "$299" once they are gone. Drawn for his yes first.
6. **Their account** says "Founding Member #7"; the thank-you email says it too. Their name in Credits only if they choose.
7. **Admin:** places sold (N of 20), each with its number, and the money.
8. **The terms:** what "for life" means (for as long as Purify offers Purify Plus), one account, not transferable, refunds as the web refund rule says. His words to accept; a lawyer's read is optional.
9. **Stripe Tax** on or off: his call, as for the gift.

## The upgrade credit (his word, 2026-11-30)

His words: "an automatic discounted system ... When you buy the $10 subscription, the $20 subscription on its first month will go $10 instead of $20 ... So it won't go past $10 subtraction. So the same logic is applied to the $299", then "Some of the numbers is wrong in that, but you get the point."

A member who pays for a plan has that plan's price taken off their first payment for a higher one, once. To keep the prices whole, the credit is the plan's monthly price rounded to the dollar:

| You have | You buy | You pay |
|---|---|---|
| Plus ($9.99 a month) | Pro, the first month | $9.99, then $19.99 |
| Plus | Plus for life ($299) | $289 |
| Pro ($19.99 a month) | Plus for life ($299) | $279 |

Recommended with it, his to change: not on top of the founders' $249; a yearly member gets the same monthly credit; on the website first (the stores credit unused time themselves when a member upgrades in the app). To check at the build: that the web billing can take a one-time discount for Plus to Pro; if not, that one goes through Stripe directly. The server works out the credit from the member's entitlement; the page never sends it.

## When

Website only, so it can go live before 2.0, with the gift of Plus, for the Christmas window (about 10 December). The stores follow with 2.0 or after.

## The numbers

Twenty at $249 on the website is about $4,800 after Stripe's fee: close to the whole $5,000 goal by itself. After that each sale at $299 is about $290.
