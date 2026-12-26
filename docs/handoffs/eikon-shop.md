# Baton: the EIKON shop, a chat of its own (2026-12-17)

His word (2026-12-17): "you will be working on the eikon shop more directively. its questions, its products, etc."
This chat (session_01VuYTwdaausMGwfmRDYZdV3) holds the shop: purifyapp.net/shop and the apps' shop screens, its
products (what is listed, their words, pictures, types and stock), its questions (from him and from buyers), checkout
(Stripe, physical goods), orders and fulfilment, and what the admin's Orders, Catalogue and EIKON Box pages do.
Code: `lib/shop/`, `components/shop/`, `app/(app)/shop/`, `app/api/shop/`, `app/api/admin/shop/`, the shop's
migrations.

**Read first:** `CLAUDE.md`, `docs/NOW.md`, this baton, `docs/SHOP.md`, AGENTS.md "Money and data safeguards", and
`docs/audit/findings.yaml` F-01 and F-03 before touching checkout, the Stripe webhook or cancel.

## The four chats, his split (2026-12-17)

- **The admin panel chat:** the admin's design and how it operates. The look of the admin's shop pages is theirs;
  what those pages do for the shop is this chat's. A change to both is agreed between the two through him.
- **This chat:** the EIKON shop.
- **Purify 2.1 updates** (`docs/handoffs/v2.1.md`): content, and the site's design on phone and computer.
- **The SSM autoposter** (`docs/handoffs/autoposter-shop.md`): content and video making, and posting through the
  extension.

## Rules

Talk and plan first, build at his yes. Prices, what is sold, shipping, refunds and legal terms are his. The server
re-prices everything. A migration's SQL waits for his yes. The store builds call `/api/shop/catalog/*`: what they
send stays taken and what they read stays answered (CLAUDE.md, apps-compat). Designs from the app's own components,
justified, phone first, `checkMock` clean. Work on `ccr-07896cf2-bo0afd`; main only at his word.

## Where it stands (2026-12-17)

- 9 products live, $14.99 to $29.99: 7 Special Order (bought from the supplier after a sale), 2 sold out (the ring,
  the 33-knot rope). Checkout on; shipping $4.99, free from $45; 15% off, and 10% off three or more.
- Paid orders: `node scripts/owner-report.mjs`, told to him in the chat.
- Variants live since 2026-12-16 (`abe57df44`); no product has types yet. Which first is his
  (`docs/plans/v2.1/shop-variants.md`, call 4).
- Asked of him: the shop's lead says "inspected by hand"; true only if Special Order items pass through his hands.
- The shop report is live (2026-12-17): `node scripts/owner-report.mjs --shop` (`docs/plans/shop/shop-report.md`).
- Open findings: F-18 (shop pages ask for the sign-in too often), F-11 (Play review of in-app card checkout,
  accepted risk), F-09 (money path tests, partly done).

## Noted for later (his word)

- **A button to clear the inflated figures** (his word, 2026-12-17: "add a button later on to easily cleanse inflated
  #s"). The products' sold counts (`units_sold`) and reviews are inflated, not real; he chose to keep them showing
  for now (the risk was named to him and he set it aside). Later: one button in the admin's shop that resets them to
  the real figures. Not designed or built yet; plan first, his yes, and the look with the admin chat. Until then the
  shop's figures are read on views (`view_count`, real, once per visit) and the owner report's paid orders alone.
