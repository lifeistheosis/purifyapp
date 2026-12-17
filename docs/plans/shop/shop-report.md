# The shop report (plan, 2026-12-17)

His word (2026-12-17, after the shop's overview): "Plan shop report". Plan only; nothing is built until his yes.

## Why

The owner report gives the shop two numbers (paid orders and revenue, 30 days). A chat cannot see whether buyers come
back, where they drop off, or whether a product's views are rising, so the shop cannot be judged or steered from a
chat. The admin's Revenue tab shows some of it, but only with his sign-in. The products' sold counts and reviews are
inflated (his word, 2026-12-17) and are never read.

## What it is

- `GET /api/owner/shop`: read-only, behind the owner digest's key (`OWNER_DIGEST_TOKEN`, held by the cloud proxy;
  no chat sees it), rate-limited, `no-store`, `noindex`, closed while the key is unset. The same shape as
  `app/api/owner/digest/route.ts`. Website only: the apps never call it, so no store build is touched.
- `node scripts/owner-report.mjs --shop` prints it as plain lines.
- Counts only: no name, email, address or order id leaves the route. His own test orders are left out
  (`lib/admin/testOrders.ts`), as everywhere else.
- No migration. Light on Supabase: counts as head requests; the only rows read are paid orders (few) and carts
  touched in 30 days.

## What it answers

1. **Orders by month**, the last 12: paid orders, revenue, average order, refunds.
2. **Buyers coming back:** buyers, repeat buyers (2 or more paid orders, by account or email), their share, and the
   median days between a first and second order.
3. **The checkout:** in 30 days, checkouts started, paid, and left unpaid (`lib/shop/commerceMetrics.ts`, as the
   admin already counts it).
4. **Carts:** carts touched in 7 and 30 days, and how many hold each product.
5. **The waiting list:** back-in-stock sign-ups per product (`notify_when_available`).
6. **Views with dates:** each product page's views in 7, 30 and 90 days from `analytics_pageviews`, so a trend
   shows (the products' `view_count` is lifetime only).
7. **Shop traffic:** visits that opened any shop page, per week, beside the site's visits.
8. **Each product on one line:** views, carts, waiting list and real orders in 30 days.

## Size, difficulty, risk

A small change, easy, safe: read-only, a new route, no migration, nothing the apps call, no money moved. Proof
before the push: unit tests on the pure builder (test orders out, repeat buyers counted right, no personal field in
the answer), typecheck, lint, the web build, and live: 403 without the key, 200 with it through the proxy.

## His calls

1. Yes to build it as above (or what to add or drop).
2. Yes to put it on the website (main) once checked; the route does nothing until then.

## Built (2026-12-17)

At his word ("Build shop report"): `04b882ad` on the branch. `app/api/owner/shop/route.ts`, `lib/owner/shopReport.ts`
(8 tests in `lib/owner/__tests__/shopReport.test.ts`), `lib/owner/shopLines.mjs`, `owner-report.mjs --shop`. Checked:
typecheck, eslint, the owner tests, the web build (`/api/owner/shop` in it), the push guard. Not on the website yet:
waits for his yes to put it on main; until then `--shop` answers 404.

## Live (2026-12-17)

At his word ("yes push the shop report live"): on main alone as `535d17cb`, then two fixes, each alone: `ea7f348e`
and `438cba6e` (the raw page views of 90 days could not be read in time, whole or a week at a time; views and visits
now come from the admin's daily tallies, `analytics_daily_counts`), and `7ea66727` (the apps open every product at
one address, `/shop/icons/detail?slug=`, and the tallies drop the query, so the apps' product views are one line of
their own, never split by product). Checked live: 403 without the key, 200 in about 1.5 s with it, and
`owner-report.mjs --shop` prints it. Views count through the last day the tallies have closed (shown in the report).
The way back: `35e07196` (main before the first push).
