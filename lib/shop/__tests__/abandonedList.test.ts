import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { ABANDON_AFTER_MS } from "../abandonedCheckouts";
import { abandonmentStats, unpaidCheckouts, type MetricsOrder } from "../commerceMetrics";

// Admin, Orders, Abandoned checkouts (his word, 2026-12-18: "shows no data; fix it"). A buyer who backs out of Stripe
// has the checkout cancelled at once, and the sweep cancels the rest after a day, so a list of pending alone was
// always empty. Every test here fails on the old list.
const NOW = Date.parse("2026-12-18T20:00:00Z");
const order = (id: string, payment_status: MetricsOrder["payment_status"], agoMs: number, user_id: string | null = null): MetricsOrder => ({
  id,
  user_id,
  store_id: null,
  total_cents: 2999,
  payment_status,
  created_at: new Date(NOW - agoMs).toISOString(),
});

describe("abandoned checkouts, listed", () => {
  const orders = [
    order("backed-out", "cancelled", 5 * 60_000),
    order("on-the-payment-page", "pending", 10 * 60_000),
    order("walked-away", "pending", ABANDON_AFTER_MS + 60_000),
    order("swept", "cancelled", 3 * 86_400_000),
    order("paid", "paid", 2 * 3_600_000),
    order("refunded", "refunded", 2 * 86_400_000),
  ];

  it("lists every checkout never paid, a backed-out one as abandoned and a young one as in flight", () => {
    const listed = unpaidCheckouts(orders, NOW);
    expect(listed.map((o) => [o.id, o.stale])).toEqual([
      ["backed-out", true],
      ["on-the-payment-page", false],
      ["walked-away", true],
      ["swept", true],
    ]);
  });

  it("counts the same checkouts abandoned as the Revenue tab's rate does", () => {
    const listed = unpaidCheckouts(orders, NOW);
    const stats = abandonmentStats(orders, NOW);
    expect(listed.filter((o) => o.stale).length).toBe(stats.abandoned);
    expect(listed.filter((o) => !o.stale).length).toBe(stats.open);
  });

  it("reads cancelled checkouts as well as pending ones, by that rule", () => {
    const route = readFileSync(path.join(process.cwd(), "app/api/admin/carts/route.ts"), "utf8");
    expect(route).toContain('.in("payment_status", ["pending", "cancelled"])');
    expect(route).toContain("const abandoned = unpaidCheckouts(orders, now).map((o) => ({");
    expect(route).not.toContain('.eq("payment_status", "pending")');
  });
});
