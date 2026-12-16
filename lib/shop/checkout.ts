import "server-only";

import { getProduct } from "./catalog";
import { activeDealsForCart, type ActiveDeal } from "./cartDealServer";
import { applicationFeeCents, canChargeThroughConnect } from "./connect";
import { isEikonProduct } from "./eikon";
import { checkoutEnabled } from "./flags";
import { formatPrice, purchasable } from "./format";
import { discountNote, multiBuyMinFor, NO_PROMOTIONS, priceCart } from "./promotions";
import { roleOf } from "./sets";
import { promotionsOf, readShopSettings } from "./settings";
import { getStorePayouts, recordOrderFee } from "./payouts";
import type { ShopProductVariant } from "./types";
import { hasTypes, mainType, pictureOf, typedTitle, typesMissing, typesOf } from "./variants";
import { FULFILLMENT_ON_PAID_KEY } from "./webhookSettlement";
import { fulfillmentPathFor, initialFulfillmentStatus } from "./sellerOrders";
import { TERMS_VERSION } from "@/lib/legal/version";
import { proShipsFree } from "@/lib/entitlements/entitlements";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Checkout abstraction. One provider (Stripe Checkout, single store, one or
 * many items, physical goods); the exported surface is provider agnostic.
 *
 * ── Where the money goes ────────────────────────────────────────────────
 *
 * Two shapes, chosen per order by whether the store has a connected account
 * Stripe has actually enabled:
 *
 *   No connected account -> exactly what this file has always done. The charge
 *     settles in Purify's balance with no destination and no fee. Every order
 *     the shop has ever taken is this shape, and a Purify-operated store like
 *     EIKON stays this shape forever, because its money is already in the
 *     right account.
 *
 *   Connected and charges_enabled -> a DESTINATION charge.
 *     transfer_data.destination sends the money to the seller,
 *     application_fee_amount keeps Purify's commission, and on_behalf_of makes
 *     the seller the settlement merchant so a dispute is raised against their
 *     balance rather than Purify's. That last part is the owner's decision
 *     that sellers absorb refunds and chargebacks, expressed in the one place
 *     Stripe reads it.
 *
 * The fallback is silent and deliberate: a store that cannot be paid must
 * never fail a checkout, it must simply not be live. canGoLive() in
 * ./connect.ts is the gate that keeps an un-onboarded third-party store out of
 * the shop, so reaching this file with no account should mean a Purify store.
 *
 * The server is authoritative about everything that matters: price,
 * currency, availability, shipping, and order identity all come from the
 * database. The client contributes product slugs and quantities, nothing
 * else — a cart's display subtotal is never trusted.
 *
 * Shipping: Purify PRO subscribers ship free (the perk moved from Plus
 * to Pro with the Beta 2.1 ladder restructure); everyone else pays the
 * flat standard rate (SHOP_FLAT_SHIPPING_CENTS, default $4.99) once per
 * order regardless of item count. The Pro check reads the entitlements
 * row directly — free shipping is a perk of actually holding Pro,
 * independent of the feature-enforcement flags.
 *
 * With no Stripe key configured every path returns the disabled result;
 * nothing throws, nothing 500s.
 */

/**
 * A line as the buyer asks for it: the product, how many, and for a product with types the type (its id). A request
 * that names no type (the 1.9 and 2.0 apps, which show no choice) buys the product's main type, at the product's own
 * price, which is the main type's (docs/plans/v2.1/shop-variants.md).
 */
export type CheckoutItemInput = { productSlug: string; quantity: number; variantId?: string | null };

export type CheckoutResult =
  | { ok: true; url: string; orderId: string }
  | { ok: false; disabled: true }
  | { ok: false; disabled?: false; reason: string };

/**
 * The seller's type, for choosing a fulfillment pipeline. Fails soft to null,
 * which fulfillmentPathFor reads as "ships their own": the safer wrong answer,
 * because the other one prints EIKON's warehouse stages over a stranger.
 */
async function sellerTypeFor(sellerId: string): Promise<string | null> {
  try {
    const admin = createAdminClient();
    const { data } = await admin
      .from("shop_sellers")
      .select("seller_type")
      .eq("id", sellerId)
      .maybeSingle();
    return (data?.seller_type as string | undefined) ?? null;
  } catch {
    return null;
  }
}

/** Flat standard shipping in cents for non-Pro buyers. */
export function flatShippingCents(): number {
  const raw = Number(process.env.SHOP_FLAT_SHIPPING_CENTS ?? "499");
  return Number.isFinite(raw) && raw >= 0 ? Math.round(raw) : 499;
}

/** True when the user's orders ship free: an active Purify Pro
 * subscription (pro_until in the future). The date rule itself lives in
 * lib/entitlements/entitlements.ts proShipsFree so the client cart
 * display applies the identical predicate. */
export async function hasProShipping(userId: string | null): Promise<boolean> {
  if (!userId) return false;
  try {
    const admin = createAdminClient();
    const { data } = await admin
      .from("entitlements")
      .select("pro_until")
      .eq("user_id", userId)
      .maybeSingle();
    return proShipsFree(data);
  } catch {
    return false;
  }
}

export async function createCheckout(
  itemInputs: CheckoutItemInput[],
  user: { id: string | null; email: string | null },
  /** Request origin for the success/cancel URLs (localhost in dev). */
  origin: string,
  /** The device's cart, for cart deals. Never a price: see lib/shop/cartDeals.ts. */
  opts: { cartToken?: string | null } = {},
): Promise<CheckoutResult> {
  if (!checkoutEnabled()) return { ok: false, disabled: true };
  if (itemInputs.length === 0) {
    return { ok: false, reason: "Your cart is empty." };
  }

  // Re-resolve every line from the database; reject the whole checkout on
  // the first problem so the buyer fixes the cart instead of part-paying.
  //
  // A product with types is priced, checked for stock and shown by the TYPE the line names, from the database: the
  // line's product carries the type's price and stock from here on, so every rule below (deals, sets, the threshold,
  // the amount check at the webhook) reads the type's numbers without knowing types exist. A type that is not the
  // product's, or is off, is refused; a product whose types cannot be read is refused, never sold without its type.
  const lines: {
    product: NonNullable<Awaited<ReturnType<typeof getProduct>>>;
    variant: ShopProductVariant | null;
    quantity: number;
  }[] = [];
  for (const input of itemInputs) {
    const found = await getProduct(input.productSlug);
    if (!found || found.status !== "published") {
      return { ok: false, reason: "An item in your cart isn't available any more." };
    }
    if (typesMissing(found)) {
      return { ok: false, reason: `"${found.title}" can't be purchased right now. Please try again.` };
    }
    let variant: ShopProductVariant | null = null;
    if (hasTypes(found)) {
      variant = input.variantId ? typesOf(found).find((v) => v.id === input.variantId) ?? null : mainType(found);
      if (!variant) {
        return { ok: false, reason: `"${found.title}" has changed. Please choose its type again.` };
      }
    }
    const product = variant
      ? {
          ...found,
          price_cents: variant.price_cents ?? found.price_cents,
          inventory_status: variant.inventory_status,
          quantity_available: variant.quantity_available,
        }
      : found;
    const name = typedTitle(product.title, variant);
    if (!purchasable(product.inventory_status)) {
      return { ok: false, reason: `"${name}" can't be purchased yet.` };
    }
    if (
      product.inventory_status === "ready_to_ship" &&
      product.quantity_available != null &&
      product.quantity_available < input.quantity
    ) {
      return { ok: false, reason: `Not enough stock of "${name}".` };
    }
    lines.push({ product, variant, quantity: input.quantity });
  }

  // One store, one currency per order (EIKON is the only store today; the
  // guard keeps a multi-merchant future from silently mixing sellers).
  const first = lines[0].product;
  if (lines.some((l) => l.product.store_id !== first.store_id)) {
    return { ok: false, reason: "Please check out one store at a time." };
  }
  if (lines.some((l) => l.product.currency !== first.currency)) {
    return { ok: false, reason: "Please check out one currency at a time." };
  }

  // Read the destination BEFORE the order row exists, so a Connect lookup that
  // fails leaves no half-built order behind. Fails soft to null, which is the
  // pre-Connect shape.
  const payouts = await getStorePayouts(first.store_id);
  const connected = canChargeThroughConnect(payouts) ? payouts : null;

  // ── Cart deals, the standing offers and the free-shipping threshold ────
  // All come from the owner's settings (lib/shop/settings.ts), which answer
  // "off" until their migrations have run. A deal is recomputed here
  // from the database price, the supplier cost and the SERVER's stamp of when
  // the line entered this cart, so nothing the client sends can make one; the
  // cart banner is a preview of this, never an input to it.
  //
  // PURIFY'S OWN STORES ONLY. On a connected store the money is the seller's:
  // a discount or free shipping there would be Purify spending somebody
  // else's margin. Their products carry no sourcing cost either, so the deal
  // could not pass its floor anyway; this says it in one place.
  const { settings } = await readShopSettings();
  const cartDeal = connected ? { ...settings.cartDeal, enabled: false } : settings.cartDeal;
  const deals: Record<string, ActiveDeal> = await activeDealsForCart(createAdminClient(), {
    cartToken: opts.cartToken,
    cfg: cartDeal,
    now: Date.now(),
  }).catch((e: unknown) => {
    // A deal that cannot be read is a full-price sale, never a failed one.
    console.warn("[shop] cart deal read failed", (e as Error).message);
    return {};
  });

  // ── The standing offers: the prayer corner set and the multi-buy ───────
  // Priced by lib/shop/promotions.ts, the same function the cart previews
  // with, here from the database's prices and the database's idea of what
  // each piece is. Each unit is charged the lowest single price it qualifies
  // for (deal, set, multi-buy), never a discount on a discount. Purify's own
  // store only, for the reason the cart deal is.
  const promotions = connected ? NO_PROMOTIONS : promotionsOf(settings);
  const priced = priceCart(
    lines.map((l) => {
      const deal = deals[l.product.slug];
      const usable = deal && deal.listCents === l.product.price_cents ? deal : null;
      return {
        slug: l.product.slug,
        quantity: l.quantity,
        listCents: l.product.price_cents,
        role: roleOf(l.product),
        eligible: !connected && isEikonProduct(l.product),
        dealUnitCents: usable?.unitCents ?? null,
        dealPercent: usable?.percent ?? null,
      };
    }),
    promotions,
  );
  // One charged line per segment. A line splits only when some of its units
  // take the set price and the rest do not (two icons, one rope, one cross),
  // and then each part is its own Stripe line and its own order row, so every
  // row's unit_price_cents is exactly what that unit cost.
  const charged = priced.segments.map((s) => ({ ...s, product: lines[s.line].product, variant: lines[s.line].variant }));

  const itemsTotal = priced.itemsCents;
  const proShipping = await hasProShipping(user.id);
  const threshold = connected ? null : settings.freeShippingThresholdCents;
  const overThreshold = threshold != null && itemsTotal >= threshold;
  const shipping = proShipping || overThreshold ? 0 : flatShippingCents();

  // Who ships this. An independent seller has no supplier to wait on, so an
  // order of theirs must never open on the sourcing path: EIKON's stages are
  // real work by real people and describe nobody else's warehouse.
  const sellerType = await sellerTypeFor(first.seller_id);
  const path = fulfillmentPathFor(sellerType);
  const feeCents = connected
    ? applicationFeeCents({
        itemsTotalCents: itemsTotal,
        shippingCents: shipping,
        commissionRateBps: connected.commission_rate_bps,
      })
    : 0;

  // Create the order first so the Stripe session carries our id, not
  // the other way round: if the webhook never arrives the order stays
  // 'pending' and is visible in admin.
  const admin = createAdminClient();
  const { data: order, error } = await admin
    .from("shop_orders")
    .insert({
      user_id: user.id,
      store_id: first.store_id,
      seller_id: first.seller_id,
      email: user.email,
      items_total_cents: itemsTotal,
      shipping_cents: shipping,
      tax_cents: 0,
      total_cents: itemsTotal + shipping,
      currency: first.currency,
      payment_status: "pending",
      // Always `pending` until money arrives. The stage it enters when paid
      // rides on the session (fulfillmentOnPaid in ./webhookSettlement), so
      // an abandoned checkout is never shown to anyone as awaiting sourcing.
      fulfillment_status: "pending",
    })
    .select("id")
    .single();
  if (error || !order) {
    console.warn("[shop] order insert failed", error?.message);
    return { ok: false, reason: "Couldn't start checkout. Please try again." };
  }
  const orderId = order.id as string;

  // unit_price_cents is what is CHARGED, discount or not, so the webhook's
  // amount check, refunds and earnings all keep reading one column. The two
  // discount columns ride only on a line that has one, so an order with none
  // never names a column the database might not have yet. The type sold rides
  // the same way: only on a line that has one, which exists only where the
  // variants' SQL has run. Its name is also in the line's title, copied at the
  // sale ("Christ Flag · Greek · 60 x 90 cm"), so every reader of an order (the
  // email, the order pages, the packing slip, the label) shows the type sold.
  const itemRows = (withDiscounts: boolean) =>
    charged.map((s) => ({
      order_id: orderId,
      product_id: s.product.id,
      title: typedTitle(s.product.title, s.variant),
      unit_price_cents: s.unitCents,
      quantity: s.quantity,
      ...(s.variant ? { variant_id: s.variant.id, variant_label: s.variant.label } : {}),
      ...(withDiscounts && s.kind ? { list_price_cents: s.listCents, discount_kind: s.kind } : {}),
    }));
  let { error: itemsErr } = await admin.from("shop_order_items").insert(itemRows(true));
  if (itemsErr && charged.some((s) => s.kind)) {
    // Recorded without the why rather than not at all. 'set_bundle' and
    // 'multi_buy' pass discount_kind's CHECK only once
    // 20261002000100_shop_promotions.sql has widened it, and the charged price is
    // the column every reader actually uses.
    console.warn("[shop] order items insert failed, retrying without discount columns", itemsErr.message);
    ({ error: itemsErr } = await admin.from("shop_order_items").insert(itemRows(false)));
  }
  if (itemsErr) {
    // AN ORDER WITH NO LINES MUST NEVER REACH STRIPE. This insert used to be
    // unchecked: had it failed, the buyer could pay for a row with nothing on
    // it, the webhook would mark it paid (the totals match), and there would
    // be nothing to ship. Cancelled the way the cancel route cancels, so it
    // reads as an abandoned checkout and not as money owed.
    console.warn("[shop] order items insert failed", itemsErr.message);
    await admin
      .from("shop_orders")
      .update({ payment_status: "cancelled", fulfillment_status: "cancelled", updated_at: new Date().toISOString() })
      .eq("id", orderId)
      .eq("payment_status", "pending");
    return { ok: false, reason: "Couldn't start checkout. Please try again." };
  }

  // Record the checkout clickwrap (the API refused the request unless the
  // buyer ticked the box). Best-effort: a failed audit row never blocks a
  // sale, it only logs.
  {
    const { error: acceptErr } = await admin.from("terms_acceptances").insert({
      user_id: user.id,
      email: user.email,
      context: "checkout",
      terms_version: TERMS_VERSION,
      order_id: orderId,
    });
    if (acceptErr) {
      console.warn("[shop] terms acceptance insert failed", acceptErr.message);
    }
  }

  // Dynamic import: the Stripe SDK loads only on this enabled path.
  const { default: Stripe } = await import("stripe");
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      client_reference_id: orderId,
      customer_email: user.email ?? undefined,
      line_items: charged.map((s) => {
        // The type's own picture, where it has one, and its name after the product's.
        const image = pictureOf(s.product, s.variant)?.media_url ?? s.product.media[0]?.media_url;
        return {
          quantity: s.quantity,
          price_data: {
            currency: s.product.currency,
            unit_amount: s.unitCents,
            product_data: {
              name: typedTitle(s.product.title, s.variant),
              // A discount is said on the Stripe page too, with the price it
              // came off, so the buyer sees the same saving they were shown.
              description:
                discountNote(s, s.product.currency, multiBuyMinFor(promotions.multiBuy, s.percent)) ?? s.product.subtitle ?? undefined,
              images: image && image.startsWith("http") ? [image] : undefined,
            },
          },
        };
      }),
      shipping_address_collection: { allowed_countries: ["US"] },
      shipping_options: [
        {
          shipping_rate_data: {
            type: "fixed_amount",
            fixed_amount: { amount: shipping, currency: first.currency },
            display_name: proShipping
              ? "Free shipping (Purify Pro)"
              : overThreshold && threshold != null
                ? `Free shipping on orders over ${formatPrice(threshold, first.currency)}`
                : "Standard shipping",
          },
        },
      ],
      // Destination charge, or nothing at all. An empty payment_intent_data
      // is not equivalent to omitting it for every Stripe API version, so the
      // spread is conditional on the whole block rather than on each field.
      ...(connected
        ? {
            payment_intent_data: {
              application_fee_amount: feeCents,
              transfer_data: { destination: connected.stripe_account_id },
              on_behalf_of: connected.stripe_account_id,
            },
          }
        : {}),
      success_url: `${origin}/shop/checkout/success?order=${orderId}`,
      // The cancelled page cancels the pending order server-side (and
      // expires the session), so walking away from Stripe never leaves a
      // phantom "awaiting payment" order in the buyer's list. A single
      // buy-now links back to its product; a cart checkout back to the cart.
      cancel_url:
        lines.length === 1
          ? `${origin}/shop/checkout/cancelled?order=${orderId}&product=${first.slug}`
          : `${origin}/shop/checkout/cancelled?order=${orderId}&from=cart`,
      metadata: {
        order_id: orderId,
        product_slug: first.slug,
        // Any special-order line puts an EIKON order on the sourcing path,
        // from the moment it is paid.
        [FULFILLMENT_ON_PAID_KEY]: initialFulfillmentStatus(
          path,
          lines.some((l) => l.product.inventory_status === "special_order"),
        ),
        ...(charged.some((s) => s.kind === "cart_deal") ? { cart_deal: "1" } : {}),
        ...(charged.some((s) => s.kind === "set_bundle") ? { set_bundle: "1" } : {}),
        ...(charged.some((s) => s.kind === "multi_buy") ? { multi_buy: "1" } : {}),
      },
    });
    if (!session.url) {
      return { ok: false, reason: "Couldn't start checkout. Please try again." };
    }
    await admin
      .from("shop_orders")
      .update({ stripe_session_id: session.id })
      .eq("id", orderId);

    // Freeze what was charged, AFTER the session exists so a Stripe rejection
    // leaves no fee row claiming a commission on a charge that never happened.
    // Best-effort: the console renders a missing fee as unknown rather than as
    // zero, so a failure here is visible instead of fabricated.
    if (connected) {
      await recordOrderFee({
        order_id: orderId,
        stripe_account_id: connected.stripe_account_id,
        commission_rate_bps: connected.commission_rate_bps,
        commission_base_cents: itemsTotal,
        application_fee_cents: feeCents,
      });
    }
    return { ok: true, url: session.url, orderId };
  } catch (e) {
    console.warn("[shop] stripe session failed", (e as Error).message);
    return { ok: false, reason: "Couldn't start checkout. Please try again." };
  }
}
