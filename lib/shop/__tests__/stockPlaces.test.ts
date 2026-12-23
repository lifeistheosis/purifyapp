import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import type { StockOrder, StockPiece } from "@/lib/shop/stockPlan";
import { mustBuy, shelfWords, stockView, listingWords, soldOut, waitWords } from "@/lib/shop/stockPlaces";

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

describe("the words on a piece", () => {
  const line = { status: "special_order" as const, inStock: null, waiting: 0, boxNeeds: 0 };

  it("says who waits, and how it stands when nobody does", () => {
    expect(waitWords({ ...line, waiting: 1 })).toBe("1 buyer is waiting");
    expect(waitWords({ ...line, waiting: 2, boxNeeds: 3 })).toBe("2 buyers are waiting, 3 for the EIKON Box");
    expect(waitWords(line)).toBe("Bought when it sells");
  });

  it("speaks for a listing over all its types", () => {
    expect(listingWords([{ status: "ready_to_ship", inStock: 3 }, { status: "special_order", inStock: 1 }])).toBe("4 on the shelf");
    expect(listingWords([{ status: "out_of_stock", inStock: 0 }, { status: "special_order", inStock: null }])).toBe("Bought when it sells");
    expect(listingWords([{ status: "out_of_stock", inStock: 0 }, { status: "out_of_stock", inStock: null }])).toBe("Sold out");
  });

  it("calls a listing sold out only when no type of it can be bought", () => {
    expect(soldOut([{ status: "out_of_stock", inStock: null }])).toBe(true);
    expect(soldOut([{ status: "out_of_stock", inStock: 2 }])).toBe(false);
    expect(soldOut([{ status: "out_of_stock", inStock: 0 }, { status: "ready_to_ship", inStock: 1 }])).toBe(false);
    expect(soldOut([])).toBe(false);
  });
});

// A tap that lands twice must not buy twice, and the editor saves the count it was opened with, so it may not open on
// an old one. scripts/shop-admin-walk.mjs does both in a browser.
describe("saving a change to the stock", () => {
  const src = readFileSync("components/admin/shop/useStock.ts", "utf8");

  it("sends one change at a time", () => {
    expect(src).toMatch(/if \(sending\.current\) return;\s*sending\.current = true;\s*setBusy\(true\);/);
  });

  it("reads the stock and the listings again before the buttons come back", () => {
    expect(src).toMatch(/await Promise\.allSettled\(\[reload\(\), then\.current\?\.\(\)\]\);\s*sending\.current = false;\s*setBusy\(false\);/);
    expect(readFileSync("components/admin/tabs/ShopTab.tsx", "utf8")).toContain("const stock = useStock(read);");
    expect(readFileSync("components/admin/shop/pieces.tsx", "utf8")).toMatch(/<ToolbarButton touch disabled=\{act\.busy\} onClick=\{onEdit\}>/);
  });
});

// 2026-12-23: a buyer of a listing he then paused was in no list at all.
describe("a piece taken off sale", () => {
  const gone = { key: "lamp", productId: "lamp", variantId: null, title: "Lamp", label: null, photo: null, status: "special_order" as const, inStock: null, soldLast30: 1, waiting: 1, boxNeeds: 0, unitCostCents: null, offSale: true };

  it("is still to buy for the buyer who waits, and says it is not on sale", () => {
    const view = stockView([gone], []);
    expect(view.buy.map((l) => [l.key, l.must])).toEqual([["lamp", 1]]);
    expect(waitWords(view.buy[0])).toBe("1 buyer is waiting. Not on sale now");
  });

  it("is never one to fill the shelf with", () => {
    expect(stockView([{ ...gone, waiting: 0 }], []).spare.lines).toEqual([]);
    expect(shelfWords(gone)).toBe("Not on sale now");
  });
});

describe("a buyer waits, and one is here", () => {
  const piece = { key: "cross", productId: "cross", variantId: null, title: "Cross", label: null, photo: null, status: "ready_to_ship" as const, inStock: 1, soldLast30: 0, waiting: 2, boxNeeds: 0, unitCostCents: null };

  it("is his to put aside, and he buys only what is still short", () => {
    const view = stockView([piece], []);
    expect(view.ready.map((l) => l.ready)).toEqual([1]);
    expect(view.buy.map((l) => l.must)).toEqual([1]);
    expect(stockView([{ ...piece, waiting: 0 }], []).ready).toEqual([]);
    expect(stockView([{ ...piece, inStock: null }], []).ready).toEqual([]);
  });

  it("never asks him to buy what is back from a refund", () => {
    const view = stockView([{ ...piece, inStock: 0, waiting: 1, back: 1 }], []);
    expect(view.buy).toEqual([]);
    expect(view.ready.map((l) => [l.ready, l.back])).toEqual([[0, 1]]);
    expect(stockView([{ ...piece, inStock: 0, waiting: 0 }], []).ready).toEqual([]);
  });
});
