/**
 * Each member's EIKON Box ledger (his word, 2026-12-18, relayed by the overseer: "for each member, show the boxes owed
 * (one for each month paid, kept if they cancel: 1 month paid is 1 box owed), the revenue they have brought ... And
 * each box's cost from its items' sourcing costs, so the box's margin against that member's revenue shows; make the
 * sourcing costs exact").
 *
 * Pure: the member's payments (plus_events, kept since 1.9), the shelf's exact costs, the kit and the clock are
 * inputs, so the page and the tests count the same way.
 */

import type { BoxLine } from "./contents";
import type { KitLine, StockItem } from "./stock";

/** What a member has paid, as RevenueCat sent it. */
export type Paid = {
  /** Months paid, each payment's own period (a month 1, a year 12): the boxes owed, kept if they cancel. */
  months: number;
  /** What they paid, in cents (USD). */
  grossCents: number;
  /** What reached Purify after the store's cut and tax, in cents. */
  takeCents: number;
};

/** One row of plus_events, as much of it as the ledger reads. */
export type PaidEvent = {
  type: string;
  environment: string | null;
  price_usd: number | null;
  takehome: number | null;
  purchased_at: string | null;
  expires_at: string | null;
};

/** The events that take money: a first purchase, a renewal, a one-off purchase. */
const PAYS = new Set(["INITIAL_PURCHASE", "RENEWAL", "NON_RENEWING_PURCHASE"]);
const MONTH_MS = 30.44 * 86_400_000;

/**
 * A member's payments added up. A payment's months are its own period, start to end, rounded to whole months (a year
 * is 12); a refund (a negative price) takes its money back and its months with it. Test money (SANDBOX) is not counted.
 */
export function paidFrom(events: PaidEvent[]): Paid {
  let months = 0;
  let grossCents = 0;
  let takeCents = 0;
  for (const e of events) {
    if (e.environment && e.environment !== "PRODUCTION") continue;
    const price = e.price_usd ?? 0;
    if (price === 0) continue;
    const take = e.takehome ?? 1;
    if (price < 0) {
      // A refund: the money back, and the months it paid for no longer owed.
      grossCents += Math.round(price * 100);
      takeCents += Math.round(price * take * 100);
      const span = periodMonths(e);
      months = Math.max(0, months - (span || 1));
      continue;
    }
    if (!PAYS.has(e.type)) continue;
    grossCents += Math.round(price * 100);
    takeCents += Math.round(price * take * 100);
    months += periodMonths(e) || 1;
  }
  return { months, grossCents, takeCents };
}

function periodMonths(e: PaidEvent): number {
  if (!e.purchased_at || !e.expires_at) return 0;
  const span = Date.parse(e.expires_at) - Date.parse(e.purchased_at);
  return Number.isFinite(span) && span > 0 ? Math.max(1, Math.round(span / MONTH_MS)) : 0;
}

/** Boxes owed against boxes sent: "12 owed · 3 sent", and how many are left to send. */
export function owed(paid: Paid, sent: number): { owed: number; sent: number; left: number } {
  return { owed: paid.months, sent, left: Math.max(0, paid.months - sent) };
}

/**
 * What one box costs: its goods at their exact cost, the packing kit's share (a shared roll of tape a part of its
 * cost), and the postage. Null when a thing in it has no cost yet: a margin on a guess is not a margin.
 */
export function boxCost(lines: BoxLine[], kit: KitLine[], items: StockItem[], postageCents: number | null): number | null {
  const cost = (id: string) => items.find((i) => i.id === id)?.unit_cost_cents;
  let cents = 0;
  for (const l of lines) {
    const c = cost(l.item_id);
    if (c == null) return null;
    cents += c * l.qty;
  }
  for (const k of kit) {
    const c = cost(k.item_id);
    if (c == null) return null;
    cents += (c * k.qty) / Math.max(1, k.lasts);
  }
  if (postageCents == null) return null;
  return Math.round(cents + postageCents);
}

/** What one box brings in (Purify's share of a month paid) against what it costs: its margin, in cents. */
export function marginPerBox(paid: Paid, costCents: number): { inCents: number; marginCents: number } | null {
  if (paid.months <= 0) return null;
  const inCents = Math.round(paid.takeCents / paid.months);
  return { inCents, marginCents: inCents - costCents };
}
