import { describe, expect, it } from "vitest";

import type { StockOrder, StockPiece } from "@/lib/shop/stockPlan";
import { mustBuy, shelfWords, stockView } from "@/lib/shop/stockPlaces";

const piece = (key: string, s: Partial<StockPiece> = {}): StockPiece => ({
  key,
  productId: key,
  variantId: null,
  title: key,
  label: null,
  photo: null,
  status: "special_order",
  inStock: null,
  soldLast30: 0,
  waiting: 0,
  boxNeeds: 0,
  unitCostCents: 1000,
  ...s,
});
const order = (key: string, qty: number, receivedAt: string | null = null): StockOrder => ({ id: `o-${key}`, key, qty, paidCents: null, orderedAt: "2026-12-18T00:00:00Z", receivedAt });

describe("the stock, by what it asks of him (2026-12-23)", () => {
  it("asks him to buy only what someone waits for", () => {
    const v = stockView([piece("icon", { waiting: 1 }), piece("ring"), piece("rope")], []);
    expect(v.buy.map((l) => [l.key, l.must])).toEqual([["icon", 1]]);
    expect(v.counts.buy).toBe(1);
    // The other two would only fill the shelf: said apart, and never in what he must buy.
    expect(v.spare.lines.map((l) => l.key)).toEqual(["ring", "rope"]);
    expect(v.spare.units).toBe(4);
    expect(v.spare.cents).toBe(4000);
  });

  it("does not ask twice for what the shelf holds or what is on its way", () => {
    expect(mustBuy({ waiting: 2, boxNeeds: 0, inStock: 1, onOrder: 1 })).toBe(0);
    expect(mustBuy({ waiting: 2, boxNeeds: 1, inStock: 1, onOrder: 0 })).toBe(2);
    const v = stockView([piece("icon", { waiting: 1 })], [order("icon", 1)]);
    expect(v.buy).toEqual([]);
    expect(v.counts.coming).toBe(1);
  });

  it("counts a purchase that arrived as here, not as coming", () => {
    const v = stockView([piece("rope", { inStock: 5, soldLast30: 3 })], [order("rope", 5, "2026-12-20T00:00:00Z")]);
    expect([v.counts.coming, v.counts.shelf, v.counts.sold]).toEqual([0, 5, 3]);
  });

  it("says what a buyer meets", () => {
    expect(shelfWords({ status: "ready_to_ship", inStock: 2 })).toBe("2 on the shelf");
    expect(shelfWords({ status: "special_order", inStock: null })).toBe("Bought when it sells");
    expect(shelfWords({ status: "out_of_stock", inStock: null })).toBe("Sold out");
  });
});
