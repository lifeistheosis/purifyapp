// Plus for life, and the member's other billing: nobody pays twice (his word,
// 2026-11-30: "lets fix the double billing"; docs/plans/v2.0/founding-lifetime.md).
//
// Three layers, decided here and carried out in lifetimeBilling.server.ts:
//   1. At the purchase: a Plus subscription on the website is turned off for
//      them (RevenueCat cancels Web Billing, the period paid for still runs);
//      one in Google Play or the App Store, which only the member can cancel,
//      is named in the thank-you email with its steps and the day of the next
//      charge. A Pro subscription they pay for carries on: Plus for life is not Pro.
//   2. Three days before that charge, if it is still set to renew, one reminder.
//   3. If a Plus renewal charges them anyway, the owner is told to refund it and
//      the member is written to; the store's "payment failed" and "membership
//      active" emails, which would read as a reason to pay again, are not sent
//      to a member who holds Plus for life.
//
// Pure, so every rule is tested (lib/premium/__tests__/lifetimeBilling.test.ts).

import type { GoogleSub } from "@/lib/billing/revenuecatGoogle";
import type { RcSubscription } from "@/lib/billing/revenuecatV2";

export type Store = "google" | "apple";

/** RevenueCat's word for a store, as Purify says it; null for a store Purify does not sell through. */
export function storeOf(rcStore: string): Store | "web" | null {
  if (rcStore === "play_store") return "google";
  if (rcStore === "app_store" || rcStore === "mac_app_store") return "apple";
  if (rcStore === "rc_billing") return "web";
  return null;
}

/** The store a member pays for Pro through, from their entitlements row; null when they do not pay for Pro. */
export function proPaidThrough(row: { pro_until?: string | null; plus_source?: string | null } | null | undefined, now: Date): Store | "web" | null {
  if (!row?.pro_until || Date.parse(row.pro_until) <= now.getTime()) return null;
  if (row.plus_source === "google") return "google";
  if (row.plus_source === "apple") return "apple";
  if (row.plus_source === "stripe") return "web";
  return null;
}

/** A subscription that will charge again: set to renew, and not over. */
export function willCharge(s: Pick<RcSubscription, "auto_renewal_status" | "status">): boolean {
  return s.auto_renewal_status === "will_renew" && s.status !== "expired";
}

export type OtherBilling = {
  /** Website Plus subscriptions to turn off now (RevenueCat API v2). */
  cancel: string[];
  /** Google Play Plus subscriptions to turn off now (RevenueCat API v1). */
  cancelGoogle: { productId: string; storeTransactionId: string }[];
  /** Subscriptions only the member can cancel (the App Store; Google Play while it cannot be read), and the day (YYYY-MM-DD) each would charge next. */
  remind: { id: string; store: Store; chargeOn: string | null }[];
  /** A Pro subscription they pay for, which carries on. */
  keepsPro: boolean;
};

const day = (ms: number | null) => (ms === null ? null : new Date(ms).toISOString().slice(0, 10));

/**
 * What to do about each subscription still set to charge. A subscription is
 * the member's Pro when its entitlements say so, or, when RevenueCat does not
 * say, when it is the store their Pro is paid through.
 */
export function planOtherBilling(
  subs: readonly RcSubscription[],
  proStore: Store | "web" | null,
  /** The member's Google Play subscriptions read through API v1, or null when they cannot be: then Google Play is reminded, not cancelled. */
  google: readonly GoogleSub[] | null = null,
): OtherBilling {
  const plan: OtherBilling = { cancel: [], cancelGoogle: [], remind: [], keepsPro: false };
  if (google) {
    for (const g of google) {
      if (!g.renewing) continue;
      if (g.isPro) plan.keepsPro = true;
      else if (g.storeTransactionId) plan.cancelGoogle.push({ productId: g.productId, storeTransactionId: g.storeTransactionId });
      else plan.remind.push({ id: g.productId, store: "google", chargeOn: g.expiresAt ? g.expiresAt.slice(0, 10) : null });
    }
  }
  for (const s of subs) {
    if (!willCharge(s)) continue;
    const where = storeOf(s.store);
    if (!where) continue;
    // Google Play read through API v1 above is decided there.
    if (where === "google" && google) continue;
    const isPro = s.entitlements ? s.entitlements.some((e) => /pro/i.test(e)) : proStore !== null && where === proStore;
    if (isPro) {
      plan.keepsPro = true;
      continue;
    }
    if (where === "web") plan.cancel.push(s.id);
    else plan.remind.push({ id: s.id, store: where, chargeOn: day(s.current_period_ends_at) });
  }
  return plan;
}

const DAY_MS = 86_400_000;

/** Whether a charge is close enough for the one reminder: within three days, and not past. */
export function remindNow(chargeAtMs: number | null, now: Date): boolean {
  if (chargeAtMs === null) return false;
  const left = chargeAtMs - now.getTime();
  return left > 0 && left <= 3 * DAY_MS;
}

/**
 * The store webhook's event, for a member who holds a higher plan (Plus for
 * life, or Pro they pay for): a charge for Plus they no longer need is a Plus
 * renewal or purchase that is not Pro.
 */
export function chargedTwice(eventType: string, isPro: boolean): boolean {
  return !isPro && (eventType === "RENEWAL" || eventType === "INITIAL_PURCHASE");
}

/**
 * Pro a member pays for, far enough ahead that a Plus charge beside it is a
 * second charge: a day's margin, so the renewal that carries a member down from
 * Pro to Plus at Pro's end (a store's downgrade) is never taken for one.
 */
export function paysForProAhead(row: { pro_until?: string | null; plus_source?: string | null } | null | undefined, now: Date): boolean {
  if (!proPaidThrough(row, now)) return false;
  return Date.parse(row!.pro_until as string) - now.getTime() > DAY_MS;
}
