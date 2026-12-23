import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { pieceKey, stockFromRows } from "../stockRows";

// The shop's stock from the database's rows (docs/plans/shop/stock.md): each piece a product or one of its types.
const NOW = new Date("2026-12-19T12:00:00Z");
const base = {
  now: NOW,
  media: [
    { product_id: "cross", media_url: "/b.png", sort_order: 1 },
    { product_id: "cross", media_url: "/a.png", sort_order: 0 },
  ],
  supplierCost: new Map([["flag", 386]]),
};

describe("the shop's stock, from its rows", () => {
  it("makes a piece of each product, and of each active type of a product that has them", () => {
    const { pieces } = stockFromRows({
      ...base,
      products: [
        { id: "cross", slug: "cross", title: "Wall cross", inventory_status: "ready_to_ship", quantity_available: 3 },
        { id: "bracelet", slug: "bracelet", title: "Bracelet", inventory_status: "special_order", quantity_available: null },
      ],
      variants: [
        { id: "black", product_id: "bracelet", label: "Black", inventory_status: "special_order", quantity_available: 1, active: true },
        { id: "old", product_id: "bracelet", label: "Old", inventory_status: "special_order", quantity_available: null, active: false },
      ],
      sold: [],
      taken: [],
      orders: [],
      box: [],
    });
    expect(pieces.map((p) => p.key)).toEqual(["cross", pieceKey("bracelet", "black")]);
    expect(pieces[0]).toMatchObject({ photo: "/a.png", inStock: 3, label: null });
    expect(pieces[1]).toMatchObject({ label: "Black", inStock: 1, variantId: "black" });
  });

  it("counts the month's sales, and the buyers still waiting less what the shelf gave them", () => {
    const { pieces } = stockFromRows({
      ...base,
      products: [{ id: "flag", slug: "flag", title: "Flag", inventory_status: "special_order", quantity_available: 0 }],
      variants: [],
      sold: [
        { order_id: "o1", product_id: "flag", variant_id: null, quantity: 2, paid_at: "2026-12-18T10:00:00Z", fulfillment_status: "supplier_order_needed" },
        { order_id: "o2", product_id: "flag", variant_id: null, quantity: 1, paid_at: "2026-10-01T10:00:00Z", fulfillment_status: "supplier_order_needed" },
        { order_id: "o3", product_id: "flag", variant_id: null, quantity: 4, paid_at: "2026-12-10T10:00:00Z", fulfillment_status: "shipped" },
      ],
      // Order o1 took one from the shelf: one of its two still waits.
      taken: [{ order_id: "o1", product_id: "flag", variant_id: null, delta: -1 }],
      orders: [],
      box: [],
    });
    expect(pieces[0]).toMatchObject({ soldLast30: 6, waiting: 2 });
  });

  it("prices a piece by its purchases, else by its listing's supplier price; and adds the box's need", () => {
    const { pieces, orders } = stockFromRows({
      ...base,
      products: [
        { id: "flag", slug: "flag", title: "Flag", inventory_status: "special_order", quantity_available: null },
        { id: "rope", slug: "rope", title: "Rope", inventory_status: "special_order", quantity_available: null },
      ],
      variants: [],
      sold: [],
      taken: [],
      orders: [{ id: "s1", product_id: "rope", variant_id: null, qty: 5, paid_cents: 1950, ordered_at: "2026-12-18T16:00:00Z", received_at: null }],
      box: [{ product_id: "rope", variant_id: null, qty: 3 }],
    });
    expect(pieces.find((p) => p.key === "flag")?.unitCostCents).toBe(386);
    expect(pieces.find((p) => p.key === "rope")).toMatchObject({ unitCostCents: 390, boxNeeds: 3 });
    expect(orders).toEqual([{ id: "s1", key: "rope", qty: 5, paidCents: 1950, orderedAt: "2026-12-18T16:00:00Z", receivedAt: null }]);
  });
});

describe("the stock's route", () => {
  const ROUTE = readFileSync(path.join(process.cwd(), "app/api/admin/shop/stock/route.ts"), "utf8");

  it("is the admin's alone, and receives a purchase once", () => {
    expect(ROUTE.match(/if \(!\(await getAdminUser\(\)\)\) return NextResponse\.json\(\{ error: "Forbidden" \}, \{ status: 403 \}\)/g)).toHaveLength(2);
    expect(ROUTE).toContain('.is("received_at", null)');
    expect(ROUTE).toContain("That purchase is already received.");
  });

  it("changes a count only where it still is what was read, and sets the status by the rule", () => {
    const SHELF = readFileSync(path.join(process.cwd(), "lib/shop/stockShelf.ts"), "utf8");
    expect(ROUTE).toContain('moveShopCount(admin, order.product_id, order.variant_id ?? (await mainType(admin, order.product_id)), (n) => n + order.qty, { reason: "receive", stock_order_id: order.id })');
    expect(SHELF).toContain('write.is("quantity_available", null) : write.eq("quantity_available", was.quantity_available)');
    expect(SHELF).toContain("const status = statusAfter(was.inventory_status, count);");
  });
});

describe("an order's lines against the shelf", async () => {
  const { stockWord } = await import("@/components/admin/needed/OrderStory");
  const sides = { fromStockByOrder: { o1: { cross: 2, rope: 1 } } };
  const order = { id: "o1", fulfillment_status: "pending" };

  it("says from stock, to order, or both, from the units the paid order took", () => {
    expect(stockWord(order, { product_id: "cross", quantity: 2 }, sides)).toBe("From stock");
    expect(stockWord(order, { product_id: "rope", quantity: 3 }, sides)).toBe("1 from stock · 2 to order");
    expect(stockWord(order, { product_id: "flag", quantity: 1 }, sides)).toBe("To order");
  });

  it("says nothing once the order is past the shelf, or before the stock SQL has run", () => {
    expect(stockWord({ id: "o1", fulfillment_status: "shipped" }, { product_id: "cross", quantity: 2 }, sides)).toBeNull();
    expect(stockWord(order, { product_id: "cross", quantity: 2 }, {})).toBe("To order");
  });
});

describe("what a piece sells for", () => {
  it("is its type's own price, or the listing's", () => {
    const { pieces } = stockFromRows({
      now: new Date("2026-12-23T12:00:00Z"),
      products: [
        { id: "cross", slug: "cross", title: "Wall cross", inventory_status: "ready_to_ship", quantity_available: 3, price_cents: 1499 },
        { id: "bracelet", slug: "bracelet", title: "Bracelet", inventory_status: "special_order", quantity_available: null, price_cents: 2999 },
      ],
      variants: [
        { id: "black", product_id: "bracelet", label: "Black", inventory_status: "special_order", quantity_available: 1, active: true, price_cents: 3499 },
        { id: "white", product_id: "bracelet", label: "White", inventory_status: "special_order", quantity_available: null, active: true, price_cents: null },
      ],
      media: [],
      sold: [],
      taken: [],
      orders: [],
      supplierCost: new Map(),
      box: [],
    });
    expect(pieces.map((p) => [p.key, p.priceCents])).toEqual([
      ["cross", 1499],
      ["bracelet:black", 3499],
      ["bracelet:white", 2999],
    ]);
  });
});

// His real pieces, 2026-12-23: a bracelet in Silver, Black and both; an icon in two kinds and the pair.
describe("a piece with types", () => {
  const read = (orders: Parameters<typeof stockFromRows>[0]["orders"] = []) =>
    stockFromRows({
      now: new Date("2026-12-23T12:00:00Z"),
      products: [{ id: "bracelet", slug: "bracelet", title: "Bracelet", inventory_status: "special_order", quantity_available: null, price_cents: 2999 }],
      variants: [
        { id: "silver", product_id: "bracelet", label: "Silver", inventory_status: "special_order", quantity_available: null, active: true, price_cents: null, options: { Colour: "Silver" } },
        { id: "both", product_id: "bracelet", label: "Bundle (Silver + Black)", inventory_status: "special_order", quantity_available: 1, active: true, price_cents: 5098, options: { Colour: "Both" }, media_id: "m4" },
        { id: "black", product_id: "bracelet", label: "Black", inventory_status: "special_order", quantity_available: 0, active: true, price_cents: 2999, options: { Colour: "Black" } },
        { id: "gold", product_id: "bracelet", label: "Gold", inventory_status: "special_order", quantity_available: 0, active: true, price_cents: null, options: { Colour: "Gold" } },
      ],
      media: [
        { id: "m3", product_id: "bracelet", media_url: "/silver.png", sort_order: 3, option_value: { Colour: "Silver" } },
        { id: "m1", product_id: "bracelet", media_url: "/black.png", sort_order: 0, is_primary: true, option_value: { Colour: "Black" } },
        { id: "m4", product_id: "bracelet", media_url: "/both.png", sort_order: 4 },
      ],
      sold: [],
      taken: [],
      orders,
      supplierCost: new Map([["bracelet", 700]]),
      box: [],
    }).pieces;

  it("wears each type's own photo, and the listing's first where a type has none", () => {
    expect(read().map((p) => p.photo)).toEqual(["/silver.png", "/both.png", "/black.png", "/black.png"]);
  });

  it("never lends the listing's cost to a type at a price of its own", () => {
    expect(read().map((p) => p.unitCostCents)).toEqual([700, null, 700, 700]);
    const bought = read([{ id: "o", product_id: "bracelet", variant_id: "both", qty: 2, paid_cents: 2600, ordered_at: "2026-12-20T00:00:00Z", received_at: null }]);
    expect(bought.find((p) => p.variantId === "both")?.unitCostCents).toBe(1300);
  });
});
