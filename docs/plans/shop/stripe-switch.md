# Moving Stripe to the LLC's new account (plan, 2026-12-17)

From the overseer, relaying Ven (2026-12-17): he opened a new Stripe account under the LLC (Stripe still verifying
it). "Plan the switch now, build nothing yet: shop checkout, gift, Plus for life, the web Plus subscribers on the old
account, and the webhooks. Keys go in by Ven on Render, never in chat. Switch only after Stripe verifies and Ven says
go; the old account stays open until then." Plan only.

## What uses Stripe today (read from the code)

- **`STRIPE_SECRET_KEY`** (25 places): the shop's checkout, cancel, refunds and reconcile; the gift of Plus and the
  gift card; Plus for life; the ambassadors' Connect onboarding and the marketplace sellers' payouts; the admin's
  Money, Revenue and Stripe ledger; the owner digest.
- **`STRIPE_WEBHOOK_SECRET`**: one endpoint, `purifyapp.net/api/shop/stripe-webhook`, for the shop's orders, the
  gifts, Plus for life (`checkout.session.completed`, `checkout.session.async_payment_succeeded`,
  `checkout.session.expired`), refunds (`charge.refunded`) and Connect (`account.updated`).
- **`STRIPE_GIFT_PLUS_PRICE_ID`**: the gift's Price, an object in the old account. The shop, the gift card and Plus
  for life put their prices in each checkout and need no object.
- **Web Plus** is sold by RevenueCat's Web Billing (`lib/billing/revenuecatWeb.ts`), on a Stripe account connected
  in RevenueCat's own dashboard, not by our key. The owner report counts 2 paying by Stripe.

## What cannot move by itself

1. **Past payments stay in the old account.** A refund of an order paid before the switch is issued there, and the
   ledgers read its charges there.
2. **Connect accounts belong to the old platform:** each ambassador and marketplace seller onboarded is re-onboarded
   on the new one.
3. **Web Plus subscriptions renew on the old account** through RevenueCat. To be confirmed with RevenueCat before the
   switch: whether its Web Billing can take a second Stripe account, and whether a subscription can be moved or
   only lapses and is bought again. Until then the old account stays open for them.
4. **Saved cards** move only through Stripe's own copy of customer data between accounts (a request to Stripe).

## The code (small, built only at Ven's word)

- `STRIPE_SECRET_KEY_PREVIOUS`: used only for what was paid before the switch (refunds, reconcile, the ledgers),
  found by the payment's date or its account. Without it, an old order cannot be refunded from the admin.
- `STRIPE_WEBHOOK_SECRET_PREVIOUS`: the webhook takes events signed by either account during the overlap, so a
  refund or dispute on an old payment still lands.
- No change to what readers or the store apps send or read.

## Ven's steps, in the new account and on Render (keys never in a chat)

1. Wait for Stripe's verification; set the statement descriptor and branding to the LLC.
2. Add the webhook endpoint `https://purifyapp.net/api/shop/stripe-webhook` with the six events above.
3. Create the gift's Price ($59.99, his set price) and note its id.
4. On Render: the old key and webhook secret into the `_PREVIOUS` names, the new ones into `STRIPE_SECRET_KEY`,
   `STRIPE_WEBHOOK_SECRET` and `STRIPE_GIFT_PLUS_PRICE_ID`; one deploy.
5. RevenueCat: connect the new account for Web Billing, as RevenueCat allows (point 3 above).

## The switch day, and the way back

A test purchase of each (a shop order, a gift, Plus for life) on the new account, refunded; a refund of an old order
on the old one. The way back: the old values back into the plain names on Render, one deploy. The old account
closes only when its last web subscriber, refund window (Stripe allows refunds for 180 days) and dispute are done.
