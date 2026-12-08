/**
 * Goals with a day: an amount free in the bank by a day he names, on his
 * Goals page beside the levels (his word, 2026-12-07: a goal of so much
 * "saved up in EXTRA money" by a day, which "excludes the next subscription
 * prices and fees for shipping and sourcing items", and "im referring to
 * Purify's admin").
 *
 * So a dollar counts toward one only once everything owed is held back:
 *
 *   in the bank      every Mercury account's balance (lib/owner/mercury.server.ts)
 *   less the bills   a month of the app's running costs, the next ones due
 *                    (monthlyCosts in goals.server.ts: the bank's last whole
 *                    months, or his cost lines until the bank holds one)
 *   less the orders  paid shop orders not sent yet: the goods still to buy, at
 *                    their cost in Catalogue, and the shipping each buyer paid,
 *                    taken as the label's cost
 *   less the boxes   EIKON boxes made and not sent yet, each at its ceiling
 *                    (lib/premium/boxBudget.ts), as the old ladder costed them
 *
 * What is left is the extra, and the goal is reached when the extra stands at
 * its amount. Never guessed: no bank, no figure; a part that cannot be read is
 * named in `missing` and the page says the extra leaves it out; an item with
 * no cost in Catalogue is counted and named, never priced at zero.
 *
 * His goals live only in the panel's settings (site_settings, beside his
 * marks). The repository is public and holds none of them.
 *
 * Pure: the route reads, this counts.
 */

const DAY_MS = 86_400_000;

export type DayGoal = {
  name: string;
  /** The amount to have free, in cents. */
  cents: number;
  /** The day, YYYY-MM-DD. */
  by: string;
};

/** What is held back from the bank before a dollar counts as extra. Null: could not be read. */
export type HeldBack = {
  /** A month of the app's running costs: the next bills. */
  billsCents: number | null;
  /** Where the bills figure came from: the bank's last whole months, or his cost lines. */
  billsFrom: "bank" | "lines" | null;
  /** Paid orders not sent yet: the goods still to buy and their labels. */
  ordersCents: number | null;
  orders: number;
  /** Items in those orders still to buy that have no cost in Catalogue: counted, left out of the sum. */
  unknownItems: number;
  /** EIKON boxes made and not sent yet, each at its ceiling. */
  boxesCents: number | null;
  boxes: number;
};

export type DayGoalProgress = DayGoal & {
  /** The extra now; null when the bank could not be read. */
  extraCents: number | null;
  /** How far the extra has come to the amount, 0 to 100. */
  pct: number;
  /** What is still to come; null without the bank. */
  toGoCents: number | null;
  /** Days left, today and the day itself included; 0 once the day has passed. */
  daysLeft: number;
  /** What must come in free a week, on average, to make it by the day; null once reached, past, or without the bank. */
  aWeekCents: number | null;
  reached: boolean;
  passed: boolean;
};

export type DayGoalsData = {
  goals: DayGoalProgress[];
  /** Every account's balance together, in cents; null when the bank could not be read. */
  bankCents: number | null;
  /** Why the bank is not counted, when it is not. */
  bankNote: string | null;
  held: HeldBack;
  /** The parts that could not be read, and so are not held back. */
  missing: string[];
};

/** Whole days from `from` to `to`, both YYYY-MM-DD (UTC calendar days). */
export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MS);
}

/** A real calendar day, written YYYY-MM-DD. */
export function isDay(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const t = Date.parse(`${s}T00:00:00Z`);
  return Number.isFinite(t) && new Date(t).toISOString().slice(0, 10) === s;
}

/** The extra: the bank less every part held back that could be read. */
export function extraOf(bankCents: number | null, held: HeldBack): number | null {
  if (bankCents === null) return null;
  return bankCents - (held.billsCents ?? 0) - (held.ordersCents ?? 0) - (held.boxesCents ?? 0);
}

export function dayGoals(
  goals: readonly DayGoal[],
  input: { bankCents: number | null; bankNote: string | null; held: HeldBack; today: string },
): DayGoalsData {
  const { held, today } = input;
  const extra = extraOf(input.bankCents, held);
  const missing: string[] = [];
  if (held.billsCents === null) missing.push("the bills");
  if (held.ordersCents === null) missing.push("the open orders");
  if (held.boxesCents === null) missing.push("the boxes to send");

  const out = [...goals]
    .sort((a, b) => (a.by === b.by ? a.cents - b.cents : a.by < b.by ? -1 : 1))
    .map((g): DayGoalProgress => {
      const daysLeft = Math.max(0, daysBetween(today, g.by) + 1);
      const passed = daysLeft === 0;
      const reached = extra !== null && extra >= g.cents;
      const toGo = extra === null ? null : Math.max(0, g.cents - extra);
      const pct = extra === null || g.cents <= 0 ? 0 : Math.min(100, Math.max(0, Math.floor((extra / g.cents) * 100)));
      // Under a week left, the whole of what is to go is this week's.
      const weeks = Math.max(1, daysLeft / 7);
      const aWeek = toGo === null || reached || passed ? null : Math.ceil(toGo / weeks);
      return { ...g, extraCents: extra, pct: reached ? 100 : pct, toGoCents: toGo, daysLeft, aWeekCents: aWeek, reached, passed };
    });

  return { goals: out, bankCents: input.bankCents, bankNote: input.bankNote, held, missing };
}

// ── What is held back: the shop's open orders ───────────────────────────

export type OpenOrder = {
  fulfillment_status: string;
  shipping_cents: number | null;
  items?: { product_id: string | null; quantity: number | null }[] | null;
};

/** An order sent, or one that will never be: nothing more to pay for it. */
export const DONE_STATES: readonly string[] = ["shipped", "delivered", "cancelled", "refunded"];

/** Before the supplier order is placed, its goods are still to buy. */
export const TO_BUY_STATES: readonly string[] = ["pending", "supplier_order_needed"];

/**
 * What the paid orders not sent yet will still cost: each one's label (the
 * shipping its buyer paid, taken as the label's cost) and, before its supplier
 * order is placed, its goods at their cost in Catalogue. An item with no cost
 * there is counted in `unknownItems` and left out of the sum.
 */
export function heldForOrders(
  orders: readonly OpenOrder[],
  costByProduct: ReadonlyMap<string, number | null>,
): { cents: number; orders: number; unknownItems: number } {
  let cents = 0;
  let count = 0;
  let unknownItems = 0;
  for (const o of orders) {
    if (DONE_STATES.includes(o.fulfillment_status)) continue;
    count += 1;
    cents += Math.max(0, o.shipping_cents ?? 0);
    if (!TO_BUY_STATES.includes(o.fulfillment_status)) continue;
    for (const it of o.items ?? []) {
      const q = Math.max(0, it.quantity ?? 0);
      const c = it.product_id ? costByProduct.get(it.product_id) : undefined;
      if (typeof c === "number" && Number.isFinite(c)) cents += c * q;
      else unknownItems += q;
    }
  }
  return { cents, orders: count, unknownItems };
}

// ── The email ────────────────────────────────────────────────────────────

/** The goals to mail: reached, and before their day is out. The ledger mails each one once. */
export function dayGoalsToMail(data: DayGoalsData | null | undefined): DayGoalProgress[] {
  return (data?.goals ?? []).filter((g) => g.reached && !g.passed);
}

/** The email ledger's key for one: its day, its amount and its name, so a goal changed is a new goal. */
export function dayGoalMailKey(g: DayGoal): string {
  const name = g.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
  return `goal_day:${g.by}:${g.cents}:${name || "goal"}`;
}
