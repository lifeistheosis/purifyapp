import "server-only";

// Google Play subscriptions, through RevenueCat's API v1: the only way a server
// can stop one or refund it (his word, 2026-11-30: "if you buy one
// subscription, it cancels the other subscription, and if you get double
// billed, it should refund the old subscription"). RevenueCat's API v2 cancels
// and refunds Web Billing alone (lib/billing/revenuecatV2.ts).
//
//   GET  /v1/subscribers/{app_user_id}
//        The member's subscriptions by product, with the store, the end of
//        the period, whether they turned renewal off, and the transaction id.
//   POST /v1/subscribers/{app_user_id}/subscriptions/{store_transaction_identifier}/cancel
//        "Cancels a Google subscription. The subscription remains valid until
//        its expiration time, but it will not renew."
//   POST /v1/subscribers/{app_user_id}/subscriptions/{product_identifier}/revoke
//        "Immediately revokes access to a Google Subscription and issues a
//        refund for the last purchase."
//
// A v1 secret key of its own (REVENUECAT_V1_SECRET_KEY): the older key the
// admin reads with (REVENUECAT_REST_API_KEY) is read-only by design. Never
// throws; the fetch is injected so the calls are tested.

const BASE = "https://api.revenuecat.com/v1/subscribers";

type Env = Record<string, string | undefined>;

export function revenuecatGoogleConfigured(env: Env = process.env): boolean {
  return !!env.REVENUECAT_V1_SECRET_KEY?.trim();
}

export type GoogleSub = {
  productId: string;
  storeTransactionId: string | null;
  /** The product the member's Pro entitlement comes from. */
  isPro: boolean;
  /** RevenueCat's own word that they pay for this Pro: named by the entitlement, in a paid period that runs a day ahead or more. */
  paysForPro: boolean;
  /** Still set to charge: not over, and renewal not turned off. */
  renewing: boolean;
  /** The end of the period paid for, as RevenueCat gives it. */
  expiresAt: string | null;
};

type RawSub = {
  store?: string;
  expires_date?: string | null;
  unsubscribe_detected_at?: string | null;
  refunded_at?: string | null;
  store_transaction_id?: string | null;
  /** "normal", "intro" and "prepaid" are paid for; "trial" and "promotional" are not. */
  period_type?: string;
  is_sandbox?: boolean;
  /** "PURCHASED", or "FAMILY_SHARED". */
  ownership_type?: string;
  billing_issues_detected_at?: string | null;
};

const PAID_PERIODS = new Set(["normal", "intro", "prepaid"]);
const DAY_MS = 86_400_000;

/** The member's Google Play subscriptions, or null when RevenueCat could not be read. */
export async function googleSubscriptions(appUserId: string, now: Date = new Date(), fetchImpl: typeof fetch = fetch, env: Env = process.env): Promise<GoogleSub[] | null> {
  const key = env.REVENUECAT_V1_SECRET_KEY?.trim();
  if (!key) return null;
  try {
    const res = await fetchImpl(`${BASE}/${encodeURIComponent(appUserId)}`, { headers: { Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    const body = (await res.json()) as { subscriber?: { subscriptions?: Record<string, RawSub>; entitlements?: Record<string, { product_identifier?: string }> } };
    const subs = body.subscriber?.subscriptions ?? {};
    const named = body.subscriber?.entitlements?.pro?.product_identifier ?? null;
    // A Pro granted free in RevenueCat's dashboard ("rc_promo_...") names no product of a store: a Pro they pay for is
    // then known by its own name, never taken for Plus.
    const pro = named?.startsWith("rc_promo_") ? null : named;
    return Object.entries(subs).flatMap(([productId, s]) => {
      if (s.store !== "play_store") return [];
      const left = s.expires_date && !s.refunded_at ? Date.parse(s.expires_date) - now.getTime() : 0;
      const paid = PAID_PERIODS.has(s.period_type ?? "") && !s.is_sandbox && s.ownership_type !== "FAMILY_SHARED" && !s.billing_issues_detected_at;
      return [
        {
          productId,
          storeTransactionId: s.store_transaction_id ?? null,
          isPro: pro !== null ? productId === pro : /pro/i.test(productId),
          paysForPro: productId === pro && paid && left > DAY_MS,
          renewing: left > 0 && !s.unsubscribe_detected_at,
          expiresAt: s.expires_date ?? null,
        },
      ];
    });
  } catch {
    return null;
  }
}

async function post(url: string, env: Env, fetchImpl: typeof fetch): Promise<boolean> {
  const key = env.REVENUECAT_V1_SECRET_KEY?.trim();
  if (!key) return false;
  try {
    const res = await fetchImpl(url, { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, signal: AbortSignal.timeout(8000) });
    return res.ok;
  } catch {
    return false;
  }
}

/** Turn renewal off for a Google Play subscription; the period paid for still runs. */
export async function cancelGoogle(appUserId: string, storeTransactionId: string, fetchImpl: typeof fetch = fetch, env: Env = process.env): Promise<"cancelled" | "failed"> {
  const ok = await post(`${BASE}/${encodeURIComponent(appUserId)}/subscriptions/${encodeURIComponent(storeTransactionId)}/cancel`, env, fetchImpl);
  return ok ? "cancelled" : "failed";
}

/** Refund a Google Play subscription's last payment and end it at once. */
export async function refundGoogle(appUserId: string, productId: string, fetchImpl: typeof fetch = fetch, env: Env = process.env): Promise<"refunded" | "failed"> {
  const ok = await post(`${BASE}/${encodeURIComponent(appUserId)}/subscriptions/${encodeURIComponent(productId)}/revoke`, env, fetchImpl);
  return ok ? "refunded" : "failed";
}
