import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { KEEP_AT_LEAST, keepOf, neverOrdered, onOrderOf, statusAfter, stockPlan, takeFromStock, toOrder, type StockOrder, type StockPiece, shareOut, leftHere, stillTaken } from "../stockPlan";

// The shop's stock (his word, 2026-12-19): in stock and on order, how much to order (pieces never ordered included),
// an order's units taken from stock, and a piece that runs out turned to special order by itself.
const piece = (key: string, over: Partial<StockPiece> = {}): StockPiece => ({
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
  unitCostCents: 400,
  ...over,
});
const order = (key: string, qty: number, received = false): StockOrder => ({
  id: `${key}-${qty}`,
  key,
  qty,
  paidCents: qty * 400,
  orderedAt: "2026-12-18T10:00:00Z",
  receivedAt: received ? "2026-12-19T10:00:00Z" : null,
});

describe("the shop's stock", () => {
  it("keeps a month of sales on hand, and never fewer than two", () => {
    expect(keepOf({ soldLast30: 0 })).toBe(KEEP_AT_LEAST);
    expect(keepOf({ soldLast30: 5 })).toBe(5);
  });

  it("orders what keeps the shelf, the waiting buyers and the box covered, less what is in hand and on order", () => {
    // Keeps 2, two buyers wait, the box needs 3: 7, less 1 in hand and 2 on order: order 4.
    expect(toOrder(piece("cross", { inStock: 1, waiting: 2, boxNeeds: 3 }), 2)).toBe(4);
    expect(toOrder(piece("cross", { inStock: 9 }), 0)).toBe(0);
  });

  it("counts a piece never ordered, so the whole shop can be stocked", () => {
    const orders = [order("rope", 3)];
    expect(neverOrdered(piece("flag"), orders)).toBe(true);
    expect(neverOrdered(piece("rope"), orders)).toBe(false);
    const plan = stockPlan([piece("flag"), piece("rope")], orders);
    expect(plan.toOrder.find((l) => l.key === "flag")).toMatchObject({ never: true, toOrder: 2, toOrderCents: 800 });
    // Three on order cover the rope's two.
    expect(plan.toOrder.find((l) => l.key === "rope")).toBeUndefined();
  });

  it("holds a purchase on order until it is received", () => {
    const orders = [order("rope", 3), order("rope", 2, true)];
    expect(onOrderOf("rope", orders)).toBe(3);
    const plan = stockPlan([piece("rope", { inStock: 2 })], orders);
    expect(plan.open).toHaveLength(1);
    expect(plan.totals).toMatchObject({ inStock: 2, onOrder: 3 });
  });

  it("turns a piece that runs out to special order, and back to in stock when pieces arrive", () => {
    expect(statusAfter("ready_to_ship", 0)).toBe("special_order");
    expect(statusAfter("special_order", 4)).toBe("ready_to_ship");
    expect(statusAfter("out_of_stock", 1)).toBe("ready_to_ship");
    expect(statusAfter("ready_to_ship", 3)).toBe("ready_to_ship");
    expect(statusAfter("coming_soon", 5)).toBe("coming_soon");
    expect(statusAfter("ready_to_ship", null)).toBe("ready_to_ship");
  });

  it("takes an order's units from stock first, the rest to order for its buyer", () => {
    expect(takeFromStock(3, 2)).toEqual({ taken: 2, toSource: 0 });
    expect(takeFromStock(1, 3)).toEqual({ taken: 1, toSource: 2 });
    expect(takeFromStock(null, 2)).toEqual({ taken: 0, toSource: 2 });
  });

  it("puts the buyers waiting first, and says what has no price to count", () => {
    const plan = stockPlan([piece("a", { waiting: 0 }), piece("b", { waiting: 2, unitCostCents: null })], []);
    expect(plan.toOrder.map((l) => l.key)).toEqual(["b", "a"]);
    expect(plan.totals).toMatchObject({ toOrder: 6, toOrderCents: 800, unpriced: 1 });
  });
});

describe("the stock's SQL, for his yes", () => {
  const SQL = readFileSync(path.join(process.cwd(), "supabase/migrations/20261219031042_shop_stock.sql"), "utf8");

  it("adds purchases on order and a log of every change, written to run twice and admin only", () => {
    expect(SQL).toContain("create table if not exists public.shop_stock_orders");
    expect(SQL).toContain("create table if not exists public.shop_stock_moves");
    expect(SQL).toContain("received_at timestamptz,");
    expect(SQL).toContain("alter table public.shop_stock_moves enable row level security");
    expect(SQL).not.toMatch(/create policy/i);
    expect(SQL).toContain("create or replace function public.shop_apply_paid_inventory(p_order_id uuid)");
  });

  it("writes each unit a paid order takes against that order, and turns a piece that runs out to special order", () => {
    expect(SQL).toContain("-least(v.quantity_available, s.qty), 'sale', p_order_id");
    expect(SQL).toContain("-least(p.quantity_available, s.plain), 'sale', p_order_id");
    // In hand at none: special order, for a type and for a product; never out of stock by itself.
    expect(SQL.match(/then 'special_order'/g)).toHaveLength(2);
    expect(SQL).not.toMatch(/quantity_available - s\.(qty|plain) <= 0\s+then 'out_of_stock'/);
  });

  // The payment step tested hard (docs/plans/shop/stock/sqltest.mjs runs both on a real Postgres, in two sessions).
  // Written after 20261219031042 had gone to production as it stood at 60ae92d28, so it was held for his yes, and at
  // his yes ("Yes to the changed stock SQL") became a migration of its own.
  const HELD = readFileSync(path.join(process.cwd(), "supabase/migrations/20261219085846_shop_stock_payment_lock.sql"), "utf8");

  it("keeps the first migration as production ran it; the hardening is a migration of its own, the step and nothing else", () => {
    expect(SQL).not.toMatch(/for update;/);
    expect(HELD).toContain("create or replace function public.shop_apply_paid_inventory(p_order_id uuid)");
    expect(HELD).not.toMatch(/create table|alter table|create (unique )?index|drop |create policy/i);
    expect(HELD).toContain("grant execute on function public.shop_apply_paid_inventory(uuid) to service_role;");
    // Everything the first step did, it still does.
    expect(HELD).toContain("-least(v.quantity_available, s.qty), 'sale', p_order_id");
    expect(HELD).toContain("-least(p.quantity_available, s.plain), 'sale', p_order_id");
    expect(HELD.match(/then 'special_order'/g)).toHaveLength(2);
  });

  it("locks the order's pieces before it reads them, so two payments for the last one cannot both take it", () => {
    const body = HELD.slice(HELD.indexOf("create or replace function public.shop_apply_paid_inventory"));
    const lockTypes = body.search(/perform 1 from public\.shop_product_variants v[\s\S]*?order by v\.id\s+for update;/);
    const lockProducts = body.search(/perform 1 from public\.shop_products p[\s\S]*?order by p\.id\s+for update;/);
    const firstRead = body.indexOf("insert into public.shop_stock_moves");
    expect(lockTypes).toBeGreaterThan(-1);
    expect(lockProducts).toBeGreaterThan(lockTypes);
    expect(firstRead).toBeGreaterThan(lockProducts);
  });

  it("sends a buyer who paid after the piece ran out to the supplier, from pending only, with a line in history", () => {
    expect(HELD).toContain("set fulfillment_status = 'supplier_order_needed',");
    expect(HELD).toContain("where id = p_order_id and fulfillment_status = 'pending'");
    expect(HELD).toContain("insert into public.shop_order_events (order_id, from_status, to_status, note)");
    expect(HELD).toContain("v.quantity_available is not null and v.quantity_available < s.qty");
    expect(HELD).toContain("p.quantity_available is not null and p.quantity_available < s.plain");
  });
});

describe("shareOut", () => {
  const short = [
    { orderId: "late", paidAt: "2026-12-09T00:00:00Z", left: 2 },
    { orderId: "first", paidAt: "2026-12-01T00:00:00Z", left: 1 },
  ];

  it("serves the first who paid first, and gives no more than there is", () => {
    expect(shareOut(2, short)).toEqual([{ orderId: "first", qty: 1 }, { orderId: "late", qty: 1 }]);
    expect(shareOut(9, short)).toEqual([{ orderId: "first", qty: 1 }, { orderId: "late", qty: 2 }]);
    expect(shareOut(0, short)).toEqual([]);
    expect(shareOut(3, [])).toEqual([]);
  });
});

describe("what an order took, once it goes backwards", () => {
  const took = [{ order_id: "a", at: "2026-12-02T00:00:00.5+00:00" }];
  const step = (from_status: string | null, to_status: string, at: string) => ({ order_id: "a", from_status, to_status, at });

  it("is its own no more once it is sent again, but is while he only corrects a stage", () => {
    expect(stillTaken(took, [])).toEqual(took);
    expect(stillTaken(took, [step("shipped", "supplier_order_needed", "2026-12-09T00:00:00Z")])).toEqual([]);
    expect(stillTaken(took, [step("shipped", "packaged", "2026-12-09T00:00:00Z")])).toEqual(took);
    expect(stillTaken(took, [step("supplier_order_placed", "supplier_order_needed", "2026-12-09T00:00:00Z")])).toEqual(took);
    // What it took for the second parcel is its own.
    expect(stillTaken(took, [step("delivered", "supplier_order_needed", "2026-12-01T00:00:00Z")])).toEqual(took);
  });

  it("is still here after a refund, unless it was posted since", () => {
    expect(leftHere(took, [step(null, "packaged", "2026-12-03T00:00:00Z")])).toEqual(took);
    expect(leftHere(took, [step("packaged", "shipped", "2026-12-03T00:00:00Z")])).toEqual([]);
  });
});
