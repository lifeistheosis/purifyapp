import { after, NextResponse } from "next/server";
import type Stripe from "stripe";

import { sendOrderConfirmationEmail } from "@/lib/shop/orderEmails";
import { applyAccountCapabilities } from "@/lib/shop/payouts";
import {
  orderIdOf,
  settleCheckoutSession,
  type SettlementDb,
} from "@/lib/shop/webhookSettlement";
import { alertLowStockAfterSale } from "@/lib/shop/lowStockServer";
import { syncAmbassadorAccount } from "@/lib/ambassadors/stripeAccount";
import { createAdminClient } from "@/lib/supabase/admin";
import { notifyOwner, saleAlert } from "@/lib/admin/ownerAlert";
import { logActivity } from "@/lib/admin/activityLog";
import { insertNotifications } from "@/lib/community/notify";
import { giftOf, isGiftSession, settleGiftSession, type GiftDb, type GiftSession } from "@/lib/gifts/purchase";
import { cardDue, isGiftCardSession, settleGiftCardSession, type CardDb, type CardSession } from "@/lib/gifts/card";
import { sendGiftCard } from "@/lib/gifts/cardSend";
import { isLifetimeSession, releaseExpired, settleLifetimeSession, type LifetimeDb, type LifetimeSession } from "@/lib/premium/lifetime";
import { settleOtherBilling } from "@/lib/premium/lifetimeBilling.server";

/**
 * Stripe webhook. The signature is verified with STRIPE_WEBHOOK_SECRET; with
 * the secret unset (checkout dark) the endpoint answers 503 and does nothing,
 * so it can be deployed ahead of the Stripe account without risk.
 *
 * The events:
 *
 *   checkout.session.completed  settles an order. The money rules (amount
 *     verification, payment-wins-over-cancellation, one-time paid effects,
 *     and since 1.9 the money itself having arrived, F-37) live in
 *     lib/shop/webhookSettlement.ts, where they are unit-tested with an
 *     injected database (audit F-01/F-03/F-37). A session completed with
 *     payment_status "unpaid" (a payment that clears later) leaves the order
 *     pending and answers 200.
 *
 *   checkout.session.async_payment_succeeded  settles that order once the
 *     money clears, the same way, at that event's time. ENABLE IT IN THE
 *     STRIPE DASHBOARD for it to arrive; until then the reconcile and the
 *     abandoned sweep settle such an order once Stripe says paid.
 *
 *   account.updated  mirrors a connected account's capabilities. THIS IS THE
 *     ONLY ACCEPTABLE SOURCE for charges_enabled: "we created the account" is
 *     a different fact, days can pass before Stripe clears identity and bank
 *     details, and it revokes capabilities again when a document expires. A
 *     store whose charges are withdrawn stops being routed a destination on
 *     the next checkout without anybody noticing, which is the correct
 *     failure: the alternative is money Stripe will not release.
 *
 * ENABLE account.updated IN THE STRIPE DASHBOARD. The endpoint currently
 * subscribes to checkout.session.completed alone; adding the handler here does
 * not subscribe to anything. Until it is enabled, capability changes are never
 * heard and a newly onboarded store stays stuck at charges_enabled=false.
 */
/**
 * The two events that settle a checkout (F-37): the buyer finishing the form,
 * which carries the money only when its payment_status says paid, and the
 * money clearing later. The settlement itself refuses a session that is not
 * paid, so the first can never take stock or send a confirmation early.
 */
function settlesCheckout(
  e: Stripe.Event,
): e is Stripe.CheckoutSessionCompletedEvent | Stripe.CheckoutSessionAsyncPaymentSucceededEvent {
  return e.type === "checkout.session.completed" || e.type === "checkout.session.async_payment_succeeded";
}

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const key = process.env.STRIPE_SECRET_KEY;
  if (!secret || !key) {
    return NextResponse.json({ error: "Not configured." }, { status: 503 });
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing signature." }, { status: 400 });
  }
  const payload = await req.text();

  const { default: Stripe } = await import("stripe");
  const stripe = new Stripe(key);

  let event;
  try {
    event = stripe.webhooks.constructEvent(payload, signature, secret);
  } catch {
    return NextResponse.json({ error: "Bad signature." }, { status: 400 });
  }

  if (event.type === "account.updated") {
    const account = event.data.object;
    const result = await applyAccountCapabilities(account.id, {
      chargesEnabled: Boolean(account.charges_enabled),
      payoutsEnabled: Boolean(account.payouts_enabled),
    });
    // An ambassador's account is not a store's, so the store write above
    // finds nothing for it; this keeps their "can be paid" in step instead.
    const ambassador = result === "unknown-account" ? await syncAmbassadorAccount(account.id, account) : false;
    if (result === "unknown-account" && !ambassador) {
      // 200, not an error: an account this database has never heard of is
      // almost always a webhook pointed at another environment, and answering
      // 500 would make Stripe retry it for days.
      console.warn(`[shop] account.updated for an unknown account ${account.id}`);
    }
    if (result === "failed") {
      // 500 so Stripe retries. The write is idempotent, and a capability this
      // database missed is a store that silently cannot be paid.
      return NextResponse.json({ error: "Capability update failed." }, { status: 500 });
    }
    // EVERY DELIVERY IS RECORDED, and this is the part that was missing.
    //
    // Settlement ran entirely through this route with no trace of whether it
    // ever ran. When 31 orders sat pending with money taken, nothing anywhere
    // could answer the first question worth asking: is Stripe calling us at
    // all? A silent webhook and a webhook that was never registered look
    // identical from the inside.
    //
    // admin_activity_log rather than a new table: it already exists, it is
    // already read by the Audit log tab, and one more action name costs
    // nothing. Fire-and-forget, because a logging failure must never fail a
    // webhook that Stripe would then retry.
    void logActivity({
      actorEmail: "stripe-webhook",
      action: "shop.webhook",
      entityType: "shop_orders",
      entityId: (event.data.object as { client_reference_id?: string | null })
        .client_reference_id ?? null,
      detail: { eventType: event.type, result },
    });

    return NextResponse.json({ received: true, result });
  }

  // Plus for life (app/api/plus-life/checkout/route.ts, 2.0). Told apart by the
  // metadata that route writes, and settled before the shop's path. Paid in
  // full to the cent of what its metadata says it costs, or nothing
  // (lib/premium/lifetime.ts); the session id makes a redelivery do nothing.
  if (settlesCheckout(event) && isLifetimeSession(event.data.object as unknown as LifetimeSession)) {
    const session = event.data.object as unknown as LifetimeSession;
    const settled = await settleLifetimeSession(createAdminClient() as unknown as LifetimeDb, session);
    if (settled.result === "failed") {
      // 500 so Stripe retries; the session id makes the retry idempotent.
      return NextResponse.json({ error: "Lifetime write failed." }, { status: 500 });
    }
    if (settled.result === "granted") {
      // Nobody pays twice (lib/premium/lifetimeBilling.ts): after the answer, a
      // website Plus subscription is turned off and the thank-you names any
      // store subscription still to cancel.
      const { userId } = settled.order;
      const founder = settled.foundingNumber;
      after(async () => void (await settleOtherBilling(createAdminClient(), userId, founder).catch(() => undefined)));
      void notifyOwner({
        ...saleAlert(session.amount_total ?? 0, session.currency ?? "usd"),
        title: settled.foundingNumber ? `Purify: Founding Member #${settled.foundingNumber}` : "Purify: Plus for life",
      });
      if (settled.placeLost) {
        // A founder's checkout whose place was gone by the time the money landed, with none left.
        void notifyOwner({
          title: "Purify: a founder without a number",
          body: "A $249 founding checkout landed after the last place was taken. Plus for life is granted; settle the number or refund the difference.",
          url: "/admin#tab=orders",
          kind: "owner-sale",
        });
      }
    }
    if (settled.result === "owned") {
      void notifyOwner({
        title: "Purify: Plus for life bought twice",
        body: "A member who already has Plus for life paid again. Refund the second payment in Stripe.",
        url: "/admin#tab=orders",
        kind: "owner-sale",
      });
    }
    void logActivity({
      actorEmail: "stripe-webhook",
      action: "lifetime.webhook",
      entityType: "plus_lifetime",
      entityId: session.id,
      detail: { eventType: event.type, result: settled.result },
    });
    return NextResponse.json({ received: true, result: settled.result });
  }

  // A lifetime checkout left unpaid: its founding place goes back now rather
  // than an hour later. ENABLE checkout.session.expired IN THE STRIPE DASHBOARD
  // for it to arrive; until then the hold lapses on its own.
  if (event.type === "checkout.session.expired" && isLifetimeSession(event.data.object as unknown as LifetimeSession)) {
    const session = event.data.object as unknown as LifetimeSession;
    const result = await releaseExpired(createAdminClient() as unknown as LifetimeDb, session);
    if (result === "failed") return NextResponse.json({ error: "Release failed." }, { status: 500 });
    void logActivity({
      actorEmail: "stripe-webhook",
      action: "lifetime.webhook",
      entityType: "plus_lifetime",
      entityId: session.id,
      detail: { eventType: event.type, result },
    });
    return NextResponse.json({ received: true, result });
  }

  // A payment refunded in full: when it bought Plus for life, the purchase is
  // marked, its founding place goes back, and the member's Plus returns to what
  // it was (refund_plus_lifetime). Any other charge answers "none". A partial
  // refund (a goodwill credit) changes nothing. ENABLE charge.refunded IN THE
  // STRIPE DASHBOARD for it to arrive.
  if (event.type === "charge.refunded") {
    const charge = event.data.object as { refunded?: boolean; payment_intent?: string | { id?: string } | null };
    const intent = typeof charge.payment_intent === "string" ? charge.payment_intent : (charge.payment_intent?.id ?? null);
    if (charge.refunded === true && intent) {
      const { data, error } = await createAdminClient().rpc("refund_plus_lifetime", { p_payment_intent: intent });
      if (error && !/refund_plus_lifetime/.test(error.message)) {
        return NextResponse.json({ error: "Refund write failed." }, { status: 500 });
      }
      if (data === "refunded") {
        void logActivity({
          actorEmail: "stripe-webhook",
          action: "lifetime.webhook",
          entityType: "plus_lifetime",
          entityId: intent,
          detail: { eventType: event.type, result: "refunded" },
        });
        return NextResponse.json({ received: true, result: "refunded" });
      }
    }
  }

  // A year of Plus given by email (app/api/gifts/card/checkout/route.ts, 2.0).
  // Told apart by the metadata that route writes, and settled before the shop's
  // path. Paid in full or nothing (lib/gifts/card.ts, paidInFull); the session
  // id makes a redelivery do nothing. A card for "now" is sent at once, after
  // the answer; a dated one waits for the hourly run on its day.
  if (settlesCheckout(event) && isGiftCardSession(event.data.object as unknown as CardSession)) {
    const session = event.data.object as unknown as CardSession;
    const admin = createAdminClient();
    const settled = await settleGiftCardSession(admin as unknown as CardDb, session);
    if (settled.result === "failed") {
      // 500 so Stripe retries; the session id makes the retry idempotent.
      return NextResponse.json({ error: "Gift card write failed." }, { status: 500 });
    }
    if (settled.result === "saved") {
      void notifyOwner(saleAlert(session.amount_total ?? 0, session.currency ?? "usd"));
      const card = settled.card;
      if (cardDue(card.deliver_on, new Date())) after(async () => void (await sendGiftCard(admin, card)));
    }
    void logActivity({
      actorEmail: "stripe-webhook",
      action: "gift_card.webhook",
      entityType: "gift_cards",
      entityId: session.id,
      detail: { eventType: event.type, result: settled.result },
    });
    return NextResponse.json({ received: true, result: settled.result });
  }

  // Plus bought as a gift (app/api/gifts/checkout/route.ts). Told apart by the
  // metadata that route writes, and settled BEFORE the shop's path, which
  // would otherwise look for an order this session never had.
  if (settlesCheckout(event) && isGiftSession(event.data.object as unknown as GiftSession)) {
    const session = event.data.object as unknown as GiftSession;
    const result = await settleGiftSession(createAdminClient() as unknown as GiftDb, session);
    if (result === "failed") {
      // 500 so Stripe retries; the session id makes the retry idempotent.
      return NextResponse.json({ error: "Gift write failed." }, { status: 500 });
    }
    if (result === "granted") {
      // Same guards as a sale: not awaited, and they swallow their failures.
      void notifyOwner(saleAlert(session.amount_total ?? 0, session.currency ?? "usd"));
      const gift = giftOf(session);
      if (gift) {
        void insertNotifications(createAdminClient(), [
          { user_id: gift.recipientId, kind: "gift", actor_name: gift.fromName, actor_handle: gift.fromHandle },
        ]);
      }
    }
    void logActivity({
      actorEmail: "stripe-webhook",
      action: "gift.webhook",
      entityType: "gifts",
      entityId: session.id,
      detail: { eventType: event.type, result },
    });
    return NextResponse.json({ received: true, result });
  }

  if (settlesCheckout(event)) {
    // The admin client satisfies the settlement's narrow structural type.
    const db = createAdminClient() as unknown as SettlementDb;
    const result = await settleCheckoutSession(
      db,
      sendOrderConfirmationEmail,
      event.data.object,
      // When Stripe says the money landed, for shop_orders.paid_at (F-33): the
      // EVENT's time. event.data.object.created is also a number and would
      // typecheck here, and it is when the buyer opened checkout.
      event.created,
    );
    if (result === "update-failed") {
      // 500 so Stripe retries; the guarded update is idempotent.
      return NextResponse.json({ error: "Update failed." }, { status: 500 });
    }

    // TELL THE OWNER, if this is the transition that actually took the money.
    //
    // "paid" is a first settlement and "recovered" is one that had been missed
    // and has now landed. "retry-noop" is Stripe delivering the same event
    // again, and alerting on it would buzz the owner's phone once per retry
    // for a sale they already know about.
    //
    // NOT AWAITED, and that is the whole point. If this rejected inside the
    // request, the webhook would answer non-2xx, Stripe would retry, and a
    // failed notification would become a settlement problem. notifyOwner
    // swallows its own errors as well; this is the second of the two guards
    // because the cost of getting it wrong is a payment stuck in retry.
    if (result === "paid" || result === "recovered") {
      const session = event.data.object as {
        amount_total?: number | null;
        currency?: string | null;
      };
      void notifyOwner(
        saleAlert(session.amount_total ?? 0, session.currency ?? "usd"),
      );
      // And any EIKON piece this sale took below its restock line. Same
      // guards: not awaited, and it swallows its own failures.
      const soldOrderId = orderIdOf(event.data.object);
      if (soldOrderId) void alertLowStockAfterSale(createAdminClient(), soldOrderId);
    }

    // EVERY DELIVERY IS RECORDED, and this is the part that was missing.
    //
    // Settlement ran entirely through this route with no trace of whether it
    // ever ran. When 31 orders sat pending with money taken, nothing anywhere
    // could answer the first question worth asking: is Stripe calling us at
    // all? A silent webhook and a webhook that was never registered look
    // identical from the inside.
    //
    // admin_activity_log rather than a new table: it already exists, it is
    // already read by the Audit log tab, and one more action name costs
    // nothing. Fire-and-forget, because a logging failure must never fail a
    // webhook that Stripe would then retry.
    void logActivity({
      actorEmail: "stripe-webhook",
      action: "shop.webhook",
      entityType: "shop_orders",
      entityId: (event.data.object as { client_reference_id?: string | null })
        .client_reference_id ?? null,
      detail: { eventType: event.type, result },
    });

    return NextResponse.json({ received: true, result });
  }

  // Deliveries this route does not act on are logged too. "Stripe called and
  // we ignored it" and "Stripe never called" are different problems with
  // different fixes, and without this they look the same.
  void logActivity({
    actorEmail: "stripe-webhook",
    action: "shop.webhook",
    entityType: "shop_orders",
    entityId: null,
    detail: { eventType: event.type, result: "unhandled-event" },
  });

  return NextResponse.json({ received: true });
}
