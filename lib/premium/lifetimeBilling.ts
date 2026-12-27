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
// WHO PAYS FOR PRO. The same holds for a member who pays for Pro and for Plus.
// Their entitlements row cannot say that they do. Pro on it may have been given,
// as a gift or a comp, and nothing there records which; plus_source names only
// the store that wrote last, and each renewal of a member's own Plus writes its
// store's name beside the Pro they were given. Read together, the two once
// passed for a Pro paid for in that store, and a member's own payment was
// refunded and their Plus ended (audit F-58). So the row is asked one thing,
// whether Pro runs (proRuns, proAhead), and RevenueCat alone says who pays for
// it (paysForPro). When it cannot say, nothing is refunded and nothing ended.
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

/** The same store from Purify's own word for it (lib/billing/plusSource.ts); null for a gift, a comp, test money or an unknown store, where nobody paid. */
export function storeOfSource(source: string): Store | "web" | null {
  if (source === "google" || source === "apple") return source;
  return source === "stripe" ? "web" : null;
}

const DAY_MS = 86_400_000;

type ProRow = { pro_until?: string | null } | null | undefined;

/** Pro runs on their row: paid for or given, the row cannot say which. */
export function proRuns(row: ProRow, now: Date): boolean {
  return !!row?.pro_until && Date.parse(row.pro_until) > now.getTime();
}

/**
 * Pro runs far enough ahead that a Plus charge beside it may be a second one: a
 * day's margin, so the renewal that carries a member down from Pro to Plus at
 * Pro's end (a store's downgrade) is never taken for one.
 */
export function proAhead(row: ProRow, now: Date): boolean {
  return !!row?.pro_until && Date.parse(row.pro_until) - now.getTime() > DAY_MS;
}

/** The plan RevenueCat names a subscription by, or null when it does not say. Pro may carry Plus too. */
export function planOf(s: Pick<RcSubscription, "entitlements">): "pro" | "plus" | null {
  if (s.entitlements?.includes("pro")) return "pro";
  return s.entitlements?.includes("plus") ? "plus" : null;
}

/** One this member does not pay for: granted in RevenueCat's own dashboard, test money, paid by someone in their family, or a free trial. */
const notTheirPayment = (s: RcSubscription) => s.store === "promotional" || s.environment === "sandbox" || s.ownership === "family_shared" || s.status === "trialing";

export type PaysForPro = "yes" | "no" | "not known";

/**
 * Whether a member pays for Pro, on RevenueCat's word alone.
 *
 *   yes        it names one of their subscriptions Pro, "active, in a paid
 *              period", that runs a day ahead or more.
 *   no         it names everything that gives them access, and none of it is a
 *              Pro they pay for.
 *   not known  it was not read, it shows nothing at all, or one is left unnamed
 *              or unsettled: a grace period, a payment still pending, a store
 *              Purify does not sell through.
 *
 * `google` is what API v1 says of Google Play, asked when `subs` (API v2) does
 * not settle it. It speaks for that store alone, so it can say yes and never no.
 */
export function paysForPro(subs: readonly RcSubscription[] | null, google: readonly GoogleSub[] | null, now: Date): PaysForPro {
  if (google?.some((g) => g.paysForPro)) return "yes";
  const live = (subs ?? []).filter((s) => s.gives_access);
  let known = live.length > 0;
  for (const s of live) {
    if (notTheirPayment(s) || planOf(s) === "plus") continue;
    const ends = s.current_period_ends_at;
    const sold = storeOf(s.store) !== null || s.store === "stripe";
    if (planOf(s) !== "pro" || s.status !== "active" || s.pending_payment || !sold || ends === null) known = false;
    else if (ends - now.getTime() > DAY_MS) return "yes";
  }
  return known ? "no" : "not known";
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
  /** Subscriptions that would charge again and might be a Pro they pay for, which RevenueCat does not name: left on. */
  unsure: number;
};

/**
 * Where a member has Pro, for a subscription RevenueCat does not name: the
 * store they have just paid for it in; "somewhere" when Pro runs on their row,
 * which cannot say who pays for it; null when no Pro runs.
 */
export type ProAt = Store | "web" | "somewhere" | null;

const day = (ms: number | null) => (ms === null ? null : new Date(ms).toISOString().slice(0, 10));

/**
 * What to do about each subscription still set to charge. A subscription is
 * the member's Pro when its entitlements say so, or, when RevenueCat does not
 * say, when it is in the store they have just paid for Pro in. One that might
 * be a Pro they pay for is left on.
 */
export function planOtherBilling(
  subs: readonly RcSubscription[],
  pro: ProAt,
  /** The member's Google Play subscriptions read through API v1, or null when they cannot be: then Google Play is reminded, not cancelled. */
  google: readonly GoogleSub[] | null = null,
): OtherBilling {
  const plan: OtherBilling = { cancel: [], cancelGoogle: [], remind: [], keepsPro: false, unsure: 0 };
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
    const named = planOf(s);
    if (named === "pro" || (named === null && pro === where)) {
      plan.keepsPro = true;
      continue;
    }
    if (named === null && pro === "somewhere") {
      plan.unsure += 1;
      continue;
    }
    if (where === "web") plan.cancel.push(s.id);
    else plan.remind.push({ id: s.id, store: where, chargeOn: day(s.current_period_ends_at) });
  }
  return plan;
}

/** Whether a charge is close enough for the one reminder: within three days, and not past. */
export function remindNow(chargeAtMs: number | null, now: Date): boolean {
  if (chargeAtMs === null) return false;
  const left = chargeAtMs - now.getTime();
  return left > 0 && left <= 3 * DAY_MS;
}

/**
 * The store webhook's event is a payment for Plus: a renewal or a purchase that
 * is not Pro. It is a second payment only beside a higher plan: Plus for life,
 * or a Pro that RevenueCat says they pay for.
 */
export function chargesForPlus(eventType: string, isPro: boolean): boolean {
  return !isPro && (eventType === "RENEWAL" || eventType === "INITIAL_PURCHASE");
}
