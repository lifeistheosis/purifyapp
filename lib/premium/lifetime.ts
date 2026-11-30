// Plus for life: twenty Founding Members at $249, then $299 (2.0, the website
// first). His words, 2026-11-30: "I want it to be the most expensive
// subscription"; "just stick with 299 for lifetime"; "we could do $2.49 for the
// first 20"; "20 spots is good. I like that." With the upgrade credit, the same
// day: a member who pays for a plan has that plan's price taken off their first
// payment for a higher one, once (docs/plans/v2.0/founding-lifetime.md).
//
// The money rules, as the gift card's (lib/gifts/card.ts) and the shop's
// (lib/shop/webhookSettlement.ts, F-03): the price is set here on the server and
// nowhere else; the page sends nothing but the wish to buy; the webhook grants
// nothing unless the session was paid in full, in this currency, to the cent of
// what its own metadata says it costs. The Stripe session id is the
// idempotency key (supabase/migrations/20261130041430_plus_for_life.sql).
// Pure, with the database injected, so all of it is tested.

/** The offer, as he set it. PLAN_PRICE_CENTS (lib/premium/plans.ts) mirrors the two prices. */
export const LIFETIME = {
  cents: 29900,
  foundingCents: 24900,
  foundingPlaces: 20,
  currency: "usd",
  /** The date a lifetime grant writes into plus_until: far enough, and still a date every reader parses. */
  until: "2999-12-31T00:00:00.000Z",
} as const;

/** How a lifetime checkout is told from a shop order and the gifts. */
export const LIFETIME_KIND = "plus_lifetime";

/**
 * The upgrade credit: the price of the plan a member pays for, rounded to the
 * dollar so the prices stay whole ($289 and $279, not $289.01), taken off once.
 * Not on top of the founders' $249, which is already the lowest price.
 */
export const UPGRADE_CREDIT_CENTS = { plus: 1000, pro: 2000 } as const;
export type Credit = keyof typeof UPGRADE_CREDIT_CENTS;

/** The checkout lasts 30 minutes (Stripe's least); a founding place is held an hour past it. */
export const CHECKOUT_MINUTES = 30;
export const HOLD_PAST_CHECKOUT_MINUTES = 60;

/** Whether an entitlements date is a lifetime grant's. */
export function isLifetimeUntil(until: string | null | undefined): boolean {
  if (!until) return false;
  const t = Date.parse(until);
  return Number.isFinite(t) && new Date(t).getUTCFullYear() >= 2900;
}

/** What a checkout costs, in cents. */
export function priceFor(p: { founding: boolean; credit: Credit | null }): number {
  if (p.founding) return LIFETIME.foundingCents;
  return LIFETIME.cents - (p.credit ? UPGRADE_CREDIT_CENTS[p.credit] : 0);
}

/** The stores and the website's billing: a member on one of these pays for their plan. */
const PAID_SOURCES = new Set(["google", "apple", "stripe"]);

export type PlanRow = { plus_until?: string | null; pro_until?: string | null; plus_source?: string | null } | null | undefined;

/**
 * The credit a member has toward Plus for life: Pro's when they pay for Pro,
 * Plus's when they pay for Plus, none when their Plus is a gift, a comp, a
 * trial or already for life. `periodType` is the store's word on their latest
 * event (public.plus_events.period_type): a free trial has paid nothing yet.
 */
export function creditFor(row: PlanRow, periodType: string | null | undefined, now: Date = new Date()): Credit | null {
  if (!row || !PAID_SOURCES.has(row.plus_source ?? "")) return null;
  if ((periodType ?? "").toUpperCase() === "TRIAL") return null;
  const t = now.getTime();
  const live = (iso: string | null | undefined) => !!iso && !isLifetimeUntil(iso) && Date.parse(iso) > t;
  if (live(row.pro_until)) return "pro";
  if (live(row.plus_until)) return "plus";
  return null;
}

/** What the server writes into the checkout's metadata. A buyer cannot touch it. */
export function lifetimeMetadata(p: { userId: string; foundingNumber: number | null; credit: Credit | null }): Record<string, string> {
  const founding = p.foundingNumber !== null;
  return {
    kind: LIFETIME_KIND,
    user_id: p.userId,
    founding_number: founding ? String(p.foundingNumber) : "",
    credit: founding || !p.credit ? "" : p.credit,
    cents: String(priceFor({ founding, credit: founding ? null : p.credit })),
  };
}

export type LifetimeSession = {
  id: string;
  payment_status?: string | null;
  amount_total?: number | null;
  currency?: string | null;
  payment_intent?: string | { id?: string } | null;
  metadata?: Record<string, string> | null;
};

export type LifetimeOrder = { userId: string; foundingNumber: number | null; credit: Credit | null; cents: number };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Whether a Stripe session is a lifetime purchase. */
export function isLifetimeSession(session: { metadata?: Record<string, string> | null } | null | undefined): boolean {
  return session?.metadata?.kind === LIFETIME_KIND;
}

/**
 * The purchase a session's metadata describes, with its price worked out again
 * here rather than read from it: null when the metadata is not one we wrote,
 * or when its price is not the one these rules give.
 */
export function lifetimeOf(session: LifetimeSession): LifetimeOrder | null {
  const m = session.metadata ?? {};
  if (m.kind !== LIFETIME_KIND || !UUID.test(m.user_id ?? "")) return null;
  let foundingNumber: number | null = null;
  if (m.founding_number) {
    const n = Number(m.founding_number);
    if (!Number.isInteger(n) || n < 1 || n > LIFETIME.foundingPlaces) return null;
    foundingNumber = n;
  }
  const credit = m.credit === "plus" || m.credit === "pro" ? m.credit : null;
  if (m.credit && !credit) return null;
  if (foundingNumber !== null && credit) return null;
  const cents = priceFor({ founding: foundingNumber !== null, credit });
  if (String(cents) !== m.cents) return null;
  return { userId: m.user_id, foundingNumber, credit, cents };
}

/** Paid in full: card money landed, in dollars, to the cent of what the purchase costs. */
export function paidInFull(session: LifetimeSession): boolean {
  const order = lifetimeOf(session);
  return (
    !!order &&
    session.payment_status === "paid" &&
    (session.currency ?? "").toLowerCase() === LIFETIME.currency &&
    session.amount_total === order.cents
  );
}

const intentOf = (s: LifetimeSession): string | null =>
  typeof s.payment_intent === "string" ? s.payment_intent : (s.payment_intent?.id ?? null);

export type LifetimeDb = {
  rpc: (fn: string, args: Record<string, unknown>) => PromiseLike<{ data: unknown; error: { code?: string; message: string } | null }>;
};

export type LifetimeResult =
  | { result: "granted"; order: LifetimeOrder; foundingNumber: number | null; placeLost: boolean }
  | { result: "duplicate" }
  | { result: "owned"; order: LifetimeOrder }
  | { result: "unpaid" }
  | { result: "invalid" }
  | { result: "failed" };

/**
 * Settle a completed checkout: the purchase, the founding place and Plus for
 * life, in one database transaction (grant_plus_lifetime). `placeLost` is a
 * founding checkout that came back without a number, for the owner to settle
 * by hand.
 */
export async function settleLifetimeSession(db: LifetimeDb, session: LifetimeSession): Promise<LifetimeResult> {
  const order = lifetimeOf(session);
  if (!order) return { result: "invalid" };
  if (!paidInFull(session)) return { result: "unpaid" };
  const { data, error } = await db.rpc("grant_plus_lifetime", {
    p_user: order.userId,
    p_session: session.id,
    p_payment_intent: intentOf(session),
    p_cents: order.cents,
    p_credit: order.credit,
    p_number: order.foundingNumber,
  });
  if (error) return { result: "failed" };
  const row = (Array.isArray(data) ? data[0] : data) as { result?: string; founding_number?: number | null } | null;
  if (row?.result === "duplicate") return { result: "duplicate" };
  if (row?.result === "owned") return { result: "owned", order };
  if (row?.result !== "granted") return { result: "failed" };
  const foundingNumber = row.founding_number ?? null;
  return { result: "granted", order, foundingNumber, placeLost: order.foundingNumber !== null && foundingNumber === null };
}

/** A checkout Stripe says expired: its held place goes back. */
export async function releaseExpired(db: LifetimeDb, session: LifetimeSession): Promise<"released" | "none" | "failed"> {
  const m = session.metadata ?? {};
  const n = Number(m.founding_number);
  if (m.kind !== LIFETIME_KIND || !UUID.test(m.user_id ?? "") || !Number.isInteger(n) || n < 1 || n > LIFETIME.foundingPlaces) return "none";
  const { data, error } = await db.rpc("release_founding_place", { p_number: n, p_user: m.user_id, p_session: session.id });
  if (error) return "failed";
  return data === true ? "released" : "none";
}

/** What the pricing card says: the price a reader would pay today and why. */
export type LifetimeQuote = {
  open: boolean;
  foundingLeft: number;
  foundingPlaces: number;
  cents: number;
  foundingCents: number;
  /** The price this reader pays now: the founders' while a place is left, else the price less their credit. */
  youPay: number;
  credit: Credit | null;
  owned: boolean;
  foundingNumber: number | null;
};

export function quoteFor(p: {
  open: boolean;
  foundingLeft: number;
  credit: Credit | null;
  owned: boolean;
  foundingNumber: number | null;
}): LifetimeQuote {
  const left = Math.max(0, Math.min(LIFETIME.foundingPlaces, Math.floor(p.foundingLeft)));
  const founding = left > 0;
  return {
    open: p.open,
    foundingLeft: left,
    foundingPlaces: LIFETIME.foundingPlaces,
    cents: LIFETIME.cents,
    foundingCents: LIFETIME.foundingCents,
    youPay: priceFor({ founding, credit: founding ? null : p.credit }),
    credit: founding ? null : p.credit,
    owned: p.owned,
    foundingNumber: p.foundingNumber,
  };
}

/** "$249", "$289": whole dollars as the card says them. */
export function dollars(cents: number): string {
  return Number.isInteger(cents / 100) ? `$${cents / 100}` : `$${(cents / 100).toFixed(2)}`;
}
