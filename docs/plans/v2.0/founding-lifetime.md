# Plus for life: twenty Founding Members, then $299 (for his yes)

His words, 2026-11-30: "I want it to be the most expensive subscription ... more than the yearly for the Pro"; "just stick with 299 for lifetime"; "we could do $2.49 for the first 20, right? Or the first 10, and then $300 for anyone after that"; "20 spots is good. I like that."

Status (2026-11-30, at his "start Working on that"): **the money side is built on the branch and held from main.** What waits on him: his sign-off on the SQL, the drawing of the pricing card, the terms' words, and three switches only he can set (below).

What is built: `supabase/migrations/20261130041430_plus_for_life.sql` (the twenty places, the purchases, one transaction to settle, the refund, and a guard on entitlements so no write can shorten Plus for life; run twice on a local Postgres 16 and walked through twelve money paths, 2026-11-30); `lib/premium/lifetime.ts` (the prices, the credit, the metadata checked to the cent); `app/api/plus-life` (the quote) and `app/api/plus-life/checkout` (server-priced Stripe Checkout, the place held while it is open); the Stripe webhook (settle, expired, refunded); the admin's Subscriptions counts (Plus for life apart from monthly income, founders N of 20, money in). Tests: `lib/premium/__tests__/lifetime.test.ts`.

His switches, after the SQL: `PLUS_LIFETIME_OPEN=1` on Render (until then nothing shows and the checkout answers "not open yet"); in Stripe, the webhook endpoint's events gain `checkout.session.expired` (a place left unpaid comes back at once, not an hour later) and `charge.refunded` (a full refund ends Plus for life and frees the number); and RevenueCat's v2 key (below), without which it stays closed.

## Nobody pays twice, by itself (his words, 2026-11-30: "lets fix the double billing", then "if you buy one subscription, it cancels the other subscription, and if you get double billed, it should refund the old subscription")

Built (`lib/premium/lifetimeBilling.ts`, `lifetimeBilling.server.ts`, `lib/billing/revenuecatV2.ts`, `lib/billing/revenuecatGoogle.ts`; tests `lib/premium/__tests__/lifetimeBilling.test.ts`):

1. **A higher plan begins, and the Plus it replaces is turned off by itself.** Plus for life bought (the Stripe webhook), or Pro paid for (the RevenueCat webhook; not a free trial, which may end unpaid): a Plus subscription on the website (RevenueCat API v2) and in Google Play (RevenueCat API v1) is cancelled; the time already paid for still runs. The member is told in one email. A Pro subscription is never touched, and a subscription RevenueCat does not name, in the store Pro is paid through, is kept rather than risk Pro.
2. **A Plus charge that lands anyway is refunded by itself** (the RevenueCat webhook, for a member with Plus for life or Pro paid a day or more ahead, so a store's downgrade at Pro's end is never taken for one): on the website (API v2 refund) and in Google Play (API v1 revoke), the payment is refunded and that subscription ended, and the member is told it was. The store's "payment failed" and "membership active" emails about that Plus no longer go to them.
3. **The App Store, the one exception:** Apple lets no one but the member cancel, and only Apple refunds. So the member is told exactly how, reminded three days before its next charge (a daily job), and, if it charges anyway, sent to reportaproblem.apple.com; his phone hears of it.
4. **His phone hears only of what could not be done by itself:** RevenueCat unreadable, a cancel or refund refused, or the App Store. The audit log names the account.

**His step:** two RevenueCat keys, set on Render.
- A **secret key, version V2**, permission **customer_information:subscriptions, read and write**: `REVENUECAT_V2_SECRET_KEY`, with `REVENUECAT_PROJECT_ID` (the `proj...` id in the dashboard's address). Plus for life does not open without it.
- A **secret key, version V1**: `REVENUECAT_V1_SECRET_KEY`, for Google Play's cancel and refund. Without it, Google Play members are reminded instead, and a slipped Google charge comes to his phone to refund by hand. A v1 secret key can do anything in RevenueCat, so it lives only in Render's settings, never in a file.

Sources: RevenueCat's API v2 reference (https://www.revenuecat.com/docs/api-v2/subscription, https://www.revenuecat.com/docs/api-v2/customer/resources) and v1 (https://www.revenuecat.com/docs/api-v1/transactions).
