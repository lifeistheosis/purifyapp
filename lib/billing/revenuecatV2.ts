import "server-only";

// RevenueCat API v2, the two calls Plus for life needs to stop double billing
// (his word, 2026-11-30: "lets fix the double billing"; docs/plans/v2.0/founding-lifetime.md).
//
//   GET  /v2/projects/{project}/customers/{customer}/subscriptions
//        A member's subscriptions: the store, whether it will renew, and when
//        the current period ends. Scope customer_information:subscriptions:read.
//   POST /v2/projects/{project}/subscriptions/{id}/actions/cancel
//        Turns renewal off for a Web Billing subscription (store "rc_billing");
//        the member keeps it to the end of the period they paid for. Scope
//        customer_information:subscriptions:read_write. RevenueCat documents it
//        for Web Billing alone: a Google Play or App Store subscription is the
//        member's to cancel, and Purify reminds them instead.
//
// A v2 secret key, its own (REVENUECAT_V2_SECRET_KEY), with the project's id
// (REVENUECAT_PROJECT_ID): the older read-only key (REVENUECAT_REST_API_KEY,
// lib/billing/revenuecatRest.ts) is v1, which v2 does not take. The customer
// id is the Supabase user id, as everywhere else (the app sets RevenueCat's
// appUserID to it). Never throws: a failure is null or "failed", and the
// caller tells the owner.
//
// Pure where it can be: the fetch is injected, so the calls are tested.

const BASE = "https://api.revenuecat.com/v2";

export type RcSubscription = {
  id: string;
  /** "rc_billing" (the website), "play_store", "app_store", "stripe", "promotional", ... */
  store: string;
  status: string;
  /** "will_renew", "will_not_renew", ... */
  auto_renewal_status: string;
  /** Milliseconds since the epoch, or null. */
  current_period_ends_at: number | null;
  /** The end of the last period charged for. Later than the one above only when the next period is paid already ("has_already_renewed"). */
  ends_at: number | null;
  /** The next period is another product's: a step up or down that waits for this one to end. */
  changes_product: boolean;
  gives_access: boolean;
  /** The entitlements' lookup keys ("plus", "pro"), when RevenueCat includes them; null when it does not. */
  entitlements: string[] | null;
  /** "production", or "sandbox" for test money. */
  environment: string;
  /** "purchased", or "family_shared" when somebody else in the family pays. */
  ownership: string;
  /** A payment that has not cleared yet. */
  pending_payment: boolean;
};

type RawEntitlements = { items?: { lookup_key?: unknown; id?: unknown }[] } | null | undefined;

/** The lookup keys of a subscription's entitlements, or null when the list is not there. */
export function entitlementKeys(raw: RawEntitlements): string[] | null {
  if (!raw || !Array.isArray(raw.items)) return null;
  return raw.items.flatMap((e) => (typeof e.lookup_key === "string" ? [e.lookup_key] : typeof e.id === "string" ? [e.id] : []));
}

type Env = Record<string, string | undefined>;

export function revenuecatV2Configured(env: Env = process.env): boolean {
  return !!env.REVENUECAT_V2_SECRET_KEY?.trim() && !!env.REVENUECAT_PROJECT_ID?.trim();
}

function setup(env: Env) {
  const key = env.REVENUECAT_V2_SECRET_KEY?.trim();
  const project = env.REVENUECAT_PROJECT_ID?.trim();
  return key && project ? { key, project: encodeURIComponent(project) } : null;
}

/** A member's subscriptions (the first hundred, which is every one a member has), or null when they could not be read. */
export async function listSubscriptions(customerId: string, fetchImpl: typeof fetch = fetch, env: Env = process.env): Promise<RcSubscription[] | null> {
  const s = setup(env);
  if (!s) return null;
  try {
    const res = await fetchImpl(`${BASE}/projects/${s.project}/customers/${encodeURIComponent(customerId)}/subscriptions?limit=100`, {
      headers: { Authorization: `Bearer ${s.key}` },
      signal: AbortSignal.timeout(8000),
    });
    // A member RevenueCat has never seen has no subscriptions.
    if (res.status === 404) return [];
    if (!res.ok) return null;
    const body = (await res.json()) as { items?: (Partial<Omit<RcSubscription, "entitlements">> & { entitlements?: RawEntitlements; pending_changes?: { product?: unknown } | null })[] };
    // An answer without its list is no answer, never "they have nothing".
    if (!Array.isArray(body.items)) return null;
    return body.items.flatMap((it) =>
      typeof it.id === "string" && typeof it.store === "string"
        ? [
            {
              id: it.id,
              store: it.store,
              status: String(it.status ?? "unknown"),
              auto_renewal_status: String(it.auto_renewal_status ?? "unknown"),
              current_period_ends_at: typeof it.current_period_ends_at === "number" ? it.current_period_ends_at : null,
              ends_at: typeof it.ends_at === "number" ? it.ends_at : null,
              changes_product: it.pending_changes?.product != null,
              gives_access: it.gives_access === true,
              entitlements: entitlementKeys(it.entitlements),
              environment: String(it.environment ?? "unknown"),
              ownership: String(it.ownership ?? "unknown"),
              pending_payment: it.pending_payment === true,
            },
          ]
        : [],
    );
  } catch {
    return null;
  }
}

/** Turn renewal off for a website (Web Billing) subscription. */
export async function cancelWebSubscription(subscriptionId: string, fetchImpl: typeof fetch = fetch, env: Env = process.env): Promise<"cancelled" | "failed"> {
  const s = setup(env);
  if (!s) return "failed";
  try {
    const res = await fetchImpl(`${BASE}/projects/${s.project}/subscriptions/${encodeURIComponent(subscriptionId)}/actions/cancel`, {
      method: "POST",
      headers: { Authorization: `Bearer ${s.key}` },
      signal: AbortSignal.timeout(8000),
    });
    return res.ok ? "cancelled" : "failed";
  } catch {
    return "failed";
  }
}

/**
 * Refund a website (Web Billing) subscription's latest payment, which also ends
 * it at once (RevenueCat: "Cancel a Web Billing subscription by refunding the
 * most recent payment. The customer will immediately lose access to the
 * associated entitlements."). For a Plus charge that should never have
 * happened: a member who holds Plus for life, or pays for Pro, keeps Plus
 * through that.
 */
export async function refundWebSubscription(subscriptionId: string, fetchImpl: typeof fetch = fetch, env: Env = process.env): Promise<"refunded" | "failed"> {
  const s = setup(env);
  if (!s) return "failed";
  try {
    const res = await fetchImpl(`${BASE}/projects/${s.project}/subscriptions/${encodeURIComponent(subscriptionId)}/actions/refund`, {
      method: "POST",
      headers: { Authorization: `Bearer ${s.key}` },
      signal: AbortSignal.timeout(8000),
    });
    return res.ok ? "refunded" : "failed";
  } catch {
    return "failed";
  }
}
