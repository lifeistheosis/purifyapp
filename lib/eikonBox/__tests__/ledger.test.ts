import { describe, expect, it } from "vitest";

import { boxCost, marginPerBox, owed, paidFrom, type PaidEvent } from "../ledger";
import type { StockItem } from "../stock";

// Each member's ledger (his word, 2026-12-18): boxes owed one for each month paid and kept if they cancel, the revenue
// brought, each box's cost from its items' exact costs, and the box's margin against that revenue.
const ev = (type: string, price: number, from: string, to: string, over: Partial<PaidEvent> = {}): PaidEvent => ({
  type,
  environment: "PRODUCTION",
  price_usd: price,
  takehome: 0.85,
  purchased_at: from,
  expires_at: to,
  ...over,
});

describe("the box ledger", () => {
  it("owes a box for each month paid: a year is twelve, a month one, kept if they cancel", () => {
    const yearly = paidFrom([ev("INITIAL_PURCHASE", 59.99, "2026-01-05T00:00:00Z", "2027-01-05T00:00:00Z"), ev("CANCELLATION", 0, "2026-01-05T00:00:00Z", "2027-01-05T00:00:00Z")]);
    expect(yearly).toEqual({ months: 12, grossCents: 5999, takeCents: 5099 });
    const monthly = paidFrom([
      ev("INITIAL_PURCHASE", 6.99, "2026-10-01T00:00:00Z", "2026-11-01T00:00:00Z"),
      ev("RENEWAL", 6.99, "2026-11-01T00:00:00Z", "2026-12-01T00:00:00Z"),
      ev("EXPIRATION", 0, "2026-11-01T00:00:00Z", "2026-12-01T00:00:00Z"),
    ]);
    expect(monthly.months).toBe(2);
    expect(owed(monthly, 1)).toEqual({ owed: 2, sent: 1, left: 1 });
  });

  it("leaves test money out, and takes a refund's money and months back", () => {
    expect(paidFrom([ev("INITIAL_PURCHASE", 59.99, "2026-01-05T00:00:00Z", "2027-01-05T00:00:00Z", { environment: "SANDBOX" })]).months).toBe(0);
    const refunded = paidFrom([ev("INITIAL_PURCHASE", 6.99, "2026-10-01T00:00:00Z", "2026-11-01T00:00:00Z"), ev("CANCELLATION", -6.99, "2026-10-01T00:00:00Z", "2026-11-01T00:00:00Z")]);
    expect(refunded).toEqual({ months: 0, grossCents: 0, takeCents: 0 });
  });

  const shelf: StockItem[] = [
    { id: "cross", name: "Wall cross", kind: "goods", photo_url: null, on_hand: 10, unit_cost_cents: 420 },
    { id: "plus", name: "Plus card", kind: "goods", photo_url: null, on_hand: 50, unit_cost_cents: 35 },
    { id: "outer", name: "Outer box", kind: "packaging", photo_url: null, on_hand: 25, unit_cost_cents: 90 },
    { id: "tape", name: "Tape", kind: "packaging", photo_url: null, on_hand: 2, unit_cost_cents: 400 },
    { id: "loose", name: "No cost yet", kind: "goods", photo_url: null, on_hand: 1 },
  ];
  const kit = [
    { item_id: "outer", qty: 1, lasts: 1 },
    { item_id: "tape", qty: 1, lasts: 20 },
  ];

  it("costs a box from its goods, the kit's share and the postage; with a cost unknown, no figure", () => {
    // cross 4.20 + Plus card 0.35 + outer 0.90 + a twentieth of a $4 roll 0.20 + postage 4.50 = 10.15
    expect(boxCost([{ item_id: "cross", qty: 1 }, { item_id: "plus", qty: 1 }], kit, shelf, 450)).toBe(1015);
    expect(boxCost([{ item_id: "loose", qty: 1 }], kit, shelf, 450)).toBeNull();
    expect(boxCost([{ item_id: "cross", qty: 1 }], kit, shelf, null)).toBeNull();
  });

  it("sets a box's share of what a member pays against its cost", () => {
    const yearly = { months: 12, grossCents: 5999, takeCents: 5099 };
    // $50.99 over twelve boxes is $4.25 a box; a $10.15 box loses $5.90.
    expect(marginPerBox(yearly, 1015)).toEqual({ inCents: 425, marginCents: -590 });
    expect(marginPerBox({ months: 0, grossCents: 0, takeCents: 0 }, 1015)).toBeNull();
  });
});
