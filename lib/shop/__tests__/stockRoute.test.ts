import { readFileSync, readdirSync } from "node:fs";

import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * The stock's route on a pretend database that knows the real one's columns (read from supabase/migrations). On
 * 2026-12-22 the live page failed whole on a photo column that did not exist; nothing here had asked for it.
 */

type Row = Record<string, unknown>;
const db: { tables: Record<string, Row[]>; frozen: string | null } = { tables: {}, frozen: null };

/** Each shop table's columns, from what creates and alters it. */
const COLUMNS = (() => {
  const sql = readdirSync("supabase/migrations")
    .sort()
    .map((f) => readFileSync(`supabase/migrations/${f}`, "utf8").replace(/--.*$/gm, ""))
    .join("\n");
  const of = (table: string) => {
    const out = new Set<string>();
    for (const m of sql.matchAll(new RegExp(`create table (?:if not exists )?(?:public\\.)?${table}\\s*\\(([\\s\\S]*?)\\n\\);`, "gi")))
      for (const line of m[1].split("\n")) {
        const c = /^\s*([a-z_]+)\s+[a-z]/i.exec(line);
        if (c) out.add(c[1]);
      }
    for (const m of sql.matchAll(new RegExp(`alter table (?:if exists )?(?:only )?(?:public\\.)?${table}\\b([\\s\\S]*?);`, "gi")))
      for (const c of m[1].matchAll(/add column (?:if not exists )?([a-z_]+)/gi)) out.add(c[1]);
    return out;
  };
  const cache = new Map<string, Set<string>>();
  return (table: string) => cache.get(table) ?? (cache.set(table, of(table)), cache.get(table)!);
})();

/** As much of the Supabase client as the route uses. A column the database does not have is an error, as it is there. */
function query(table: string) {
  let rows = () => db.tables[table] ?? [];
  let bad: string | null = null;
  let patch: Row | null = null;
  let one = false;
  let gone = false;
  const need = (c: string) => {
    if (!COLUMNS(table).has(c)) bad ??= `column ${table}.${c} does not exist`;
  };
  const keep = (c: string, f: (v: unknown) => boolean) => {
    need(c);
    const before = rows;
    rows = () => before().filter((r) => f(r[c] ?? null));
    return api;
  };
  const api = {
    select: (list: string) => (list.split(",").forEach((c) => need(c.trim())), api),
    insert: (r: Row | Row[]) => {
      const put = (Array.isArray(r) ? r : [r]).map((x, n) => ({ id: `${table}-${(db.tables[table] ?? []).length + n}`, ...(table === "shop_stock_orders" ? { received_at: null } : {}), ...(table === "shop_stock_moves" ? { at: new Date().toISOString() } : {}), ...x }));
      put.forEach((x) => Object.keys(x).forEach(need));
      (db.tables[table] ??= []).push(...put);
      rows = () => put;
      return api;
    },
    delete: () => ((gone = true), api),
    update: (p: Row) => (Object.keys(p).forEach(need), (patch = p), api),
    eq: (c: string, v: unknown) => keep(c, (x) => x === v),
    is: (c: string, v: null) => keep(c, (x) => x === v),
    in: (c: string, vs: unknown[]) => keep(c, (x) => vs.includes(x)),
    not: (c: string, _op: string, v: null) => keep(c, (x) => x !== v),
    gte: (c: string, v: string) => keep(c, (x) => typeof x === "string" && x >= v),
    order: (c: string) => (need(c), api),
    limit: () => api,
    single: () => ((one = true), api),
    then: (done: (r: { data: unknown; error: { message: string } | null }) => unknown) => {
      if (bad) return Promise.resolve(done({ data: null, error: { message: bad } }));
      const hit = patch && db.frozen === table ? [] : rows();
      if (patch) for (const r of hit) Object.assign(r, patch);
      if (gone) db.tables[table] = db.tables[table].filter((r) => !hit.includes(r));
      return Promise.resolve(done({ data: one ? hit[0] : hit.map((r) => ({ ...r })), error: null }));
    },
  };
  return api;
}

vi.mock("server-only", () => ({}));
vi.mock("@/lib/admin/access", () => ({ getAdminUser: async () => ({ id: "him" }) }));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: () => ({ from: query }) }));

const U = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const [cross, bracelet, lamp, silver, both, old] = [1, 2, 3, 21, 22, 23].map(U);
const product = (id: string, title: string, more: Row = {}) => ({
  id,
  slug: title,
  title,
  inventory_status: "special_order",
  quantity_available: null,
  price_cents: 2999,
  status: "published",
  deleted_at: null,
  ...more,
});
const type = (id: string, label: string, more: Row = {}) => ({
  id,
  product_id: bracelet,
  label,
  inventory_status: "special_order",
  quantity_available: 0,
  active: true,
  is_default: false,
  price_cents: null,
  options: {},
  media_id: null,
  position: 0,
  ...more,
});
const sale = (n: number, line: Row, stage = "supplier_order_needed") => {
  db.tables.shop_orders.push({ id: `order-${n}`, paid_at: "2026-12-01T00:00:00Z", payment_status: "paid", fulfillment_status: stage });
  db.tables.shop_order_items.push({ order_id: `order-${n}`, variant_id: null, quantity: 1, ...line });
};

beforeEach(() => {
  db.tables = {
    shop_products: [product(cross, "Wall cross"), product(bracelet, "Bracelet"), product(lamp, "Lamp", { status: "paused" })],
    shop_product_variants: [type(silver, "Silver", { is_default: true }), type(both, "Both", { price_cents: 5098 }), type(old, "Old", { active: false })],
    shop_product_media: [],
    shop_product_sourcing: [],
    shop_stock_orders: [],
    shop_stock_moves: [],
    shop_orders: [],
    shop_order_items: [],
    shop_order_events: [],
    eikon_drops: [],
    eikon_drop_claims: [],
    eikon_box_items: [],
    eikon_stock_items: [],
  };
});

const read = async () => {
  const { GET } = await import("@/app/api/admin/shop/stock/route");
  const res = await GET();
  const body = (await res.json()) as {
    error?: string;
    pieces: { key: string; title: string; label: string | null; waiting: number; offSale?: boolean }[];
    orders: { key: string }[];
  };
  expect(body.error).toBeUndefined();
  return body;
};
const send = async (body: Row) => {
  const { POST } = await import("@/app/api/admin/shop/stock/route");
  return POST(new Request("http://x", { method: "POST", body: JSON.stringify(body) }));
};

describe("the stock's route", () => {
  it("knows the tables it reads", () => {
    for (const t of Object.keys(db.tables)) expect(COLUMNS(t).size, t).toBeGreaterThan(3);
    expect(COLUMNS("shop_product_media").has("position")).toBe(false);
  });

  it("lists what is on sale, each type its own piece, and asks for no column the database lacks", async () => {
    expect((await read()).pieces.map((p) => p.label ?? p.title)).toEqual(["Wall cross", "Silver", "Both"]);
  });

  it("keeps a buyer in sight when the piece is taken off sale, or the type is", async () => {
    sale(1, { product_id: lamp });
    sale(2, { product_id: bracelet, variant_id: old, quantity: 2 });
    const waits = (await read()).pieces.filter((p) => p.waiting);
    expect(waits.map((p) => [p.label ?? p.title, p.waiting, p.offSale])).toEqual([
      ["Old", 2, true],
      ["Lamp", 1, true],
    ]);
  });

  it("gives a sale that names no type to the main type", async () => {
    sale(1, { product_id: bracelet });
    expect((await read()).pieces.filter((p) => p.waiting).map((p) => p.label)).toEqual(["Silver"]);
  });

  it("shows no piece off sale that nobody asks for, nor a sale already sent", async () => {
    sale(1, { product_id: lamp }, "shipped");
    expect((await read()).pieces.some((p) => p.title === "Lamp")).toBe(false);
  });

  it("still receives a purchase of a piece taken off sale", async () => {
    db.tables.shop_stock_orders.push({
      id: U(90),
      product_id: lamp,
      variant_id: null,
      qty: 2,
      paid_cents: 900,
      ordered_at: "2026-12-10T00:00:00Z",
      received_at: null,
    });
    expect((await read()).pieces.find((p) => p.key === lamp)).toMatchObject({ title: "Lamp", offSale: true });
    expect((await send({ action: "receive", order_id: U(90) })).status).toBe(200);
    expect(db.tables.shop_products.find((p) => p.id === lamp)?.quantity_available).toBe(2);
    expect((await send({ action: "receive", order_id: U(90) })).status).toBe(409);
  });

  it("puts a purchase whose type was deleted in the main type's count, where the page shows it", async () => {
    db.tables.shop_stock_orders.push({
      id: U(91),
      product_id: bracelet,
      variant_id: null,
      qty: 3,
      paid_cents: null,
      ordered_at: "2026-12-10T00:00:00Z",
      received_at: null,
    });
    expect((await read()).orders[0].key).toBe(`${bracelet}:${silver}`);
    expect((await send({ action: "receive", order_id: U(91) })).status).toBe(200);
    expect(db.tables.shop_product_variants.find((v) => v.id === silver)?.quantity_available).toBe(3);
  });

  it("says what is here but a buyer's, until it is posted", async () => {
    db.tables.shop_products[0].quantity_available = 2;
    sale(1, { product_id: cross }, "packaged");
    sale(2, { product_id: cross }, "shipped");
    db.tables.shop_stock_moves.push({ id: "m1", product_id: cross, variant_id: null, delta: -1, reason: "sale", order_id: "order-1", at: "2026-12-02T00:00:00Z" }, { id: "m2", product_id: cross, variant_id: null, delta: -1, reason: "sale", order_id: "order-2", at: "2026-12-02T00:00:00Z" });
    expect((await read()).pieces.find((p) => p.key === cross)).toMatchObject({ inStock: 2, aside: 1, waiting: 0 });
  });

  it("puts one already here aside for the buyer who waits, and nothing where nobody does", async () => {
    Object.assign(db.tables.shop_products[0], { quantity_available: 1, inventory_status: "ready_to_ship" });
    expect((await send({ action: "aside", product_id: cross })).status).toBe(409);
    sale(1, { product_id: cross });
    const res = await send({ action: "aside", product_id: cross });
    expect(await res.json()).toMatchObject({ ok: true, count: 0, given: 1, status: "special_order" });
    expect((await read()).pieces.find((p) => p.key === cross)).toMatchObject({ waiting: 0, aside: 1 });
  });

  it("gives an arrival to a buyer whose order he already marked bought or on its way", async () => {
    sale(1, { product_id: cross }, "inbound_to_eikon");
    db.tables.shop_stock_orders.push({ id: U(94), product_id: cross, variant_id: null, qty: 1, paid_cents: 500, ordered_at: "2026-12-10T00:00:00Z", received_at: null });
    expect(await (await send({ action: "receive", order_id: U(94) })).json()).toMatchObject({ given: 1, count: 0 });
  });

  it("changes nothing at all when the count cannot be written", async () => {
    sale(1, { product_id: cross });
    db.tables.shop_stock_orders.push({ id: U(95), product_id: cross, variant_id: null, qty: 1, paid_cents: 500, ordered_at: "2026-12-10T00:00:00Z", received_at: null });
    db.frozen = "shop_products";
    expect((await send({ action: "receive", order_id: U(95) })).status).toBe(500);
    db.frozen = null;
    expect(db.tables.shop_stock_moves).toEqual([]);
    expect(db.tables.shop_stock_orders[0].received_at).toBeNull();
    expect((await send({ action: "receive", order_id: U(95) })).status).toBe(200);
  });

  // Until 2026-12-23 a piece that came in for a buyer joined the count the shop sells from, and stayed there after it
  // was posted to that buyer: the next shopper bought a piece that was not here, and was in no list to buy.
  it("gives what arrives to the buyers who wait, the first who paid first, and sells only what is left", async () => {
    sale(1, { product_id: cross });
    db.tables.shop_orders[0].paid_at = "2026-12-05T00:00:00Z";
    sale(2, { product_id: cross });
    db.tables.shop_stock_orders.push({ id: U(92), product_id: cross, variant_id: null, qty: 1, paid_cents: 500, ordered_at: "2026-12-10T00:00:00Z", received_at: null });
    expect((await send({ action: "receive", order_id: U(92) })).status).toBe(200);
    const shop = () => db.tables.shop_products.find((p) => p.id === cross)!;
    expect(shop().quantity_available ?? 0).toBe(0);
    expect(shop().inventory_status).toBe("special_order");
    expect(db.tables.shop_stock_moves.filter((m) => m.reason === "sale").map((m) => [m.order_id, m.delta])).toEqual([["order-2", -1]]);
    expect((await read()).pieces.find((p) => p.key === cross)?.waiting).toBe(1);
    // Two more come: one is the other buyer's, one is the shop's to sell.
    db.tables.shop_stock_orders.push({ id: U(93), product_id: cross, variant_id: null, qty: 2, paid_cents: 900, ordered_at: "2026-12-12T00:00:00Z", received_at: null });
    await send({ action: "receive", order_id: U(93) });
    expect([shop().quantity_available, shop().inventory_status]).toEqual([1, "ready_to_ship"]);
    expect((await read()).pieces.find((p) => p.key === cross)?.waiting).toBe(0);
  });

  // A replacement and a refund both send an order backwards, and what it took must follow.
  const step = (n: number, from: string, to: string, at: string) => db.tables.shop_order_events.push({ order_id: `order-${n}`, from_status: from, to_status: to, at });
  const took = (n: number, at: string) => db.tables.shop_stock_moves.push({ id: `took-${n}`, product_id: cross, variant_id: null, delta: -1, reason: "sale", order_id: `order-${n}`, at });
  const wallCross = async () => (await read()).pieces.find((p) => p.key === cross);

  it("asks him to buy again for a buyer whose order is sent again: the first one left with the first parcel", async () => {
    sale(1, { product_id: cross });
    took(1, "2026-12-02T00:00:00Z");
    expect(await wallCross()).toMatchObject({ waiting: 0, aside: 1 });
    step(1, "packaged", "shipped", "2026-12-03T00:00:00Z");
    step(1, "shipped", "supplier_order_needed", "2026-12-10T00:00:00Z");
    const again = await wallCross();
    expect(again).toMatchObject({ waiting: 1 });
    expect(again).not.toHaveProperty("aside");
    // The new one is that buyer's when it arrives.
    db.tables.shop_stock_orders.push({ id: U(96), product_id: cross, variant_id: null, qty: 1, paid_cents: 500, ordered_at: "2026-12-11T00:00:00Z", received_at: null });
    expect(await (await send({ action: "receive", order_id: U(96) })).json()).toMatchObject({ given: 1, count: 0 });
    expect(await wallCross()).toMatchObject({ waiting: 0, aside: 1 });
  });

  it("keeps in sight what a refunded order never got, and puts it back at his word", async () => {
    sale(1, { product_id: cross });
    took(1, "2026-12-02T00:00:00Z");
    Object.assign(db.tables.shop_orders[0], { payment_status: "refunded", fulfillment_status: "refunded", outbound_tracking: null });
    expect(await wallCross()).toMatchObject({ back: 1, waiting: 0 });
    expect(await (await send({ action: "back", product_id: cross, here: true })).json()).toMatchObject({ count: 1, status: "ready_to_ship", given: 0 });
    const after = await wallCross();
    expect(after).toMatchObject({ inStock: 1 });
    expect(after).not.toHaveProperty("back");
    expect((await send({ action: "back", product_id: cross, here: true })).status).toBe(409);
  });

  it("gives what comes back from a refund to a buyer who waits, and drops it when he says it is not here", async () => {
    sale(1, { product_id: cross });
    took(1, "2026-12-02T00:00:00Z");
    Object.assign(db.tables.shop_orders[0], { payment_status: "refunded", fulfillment_status: "refunded", outbound_tracking: null });
    sale(2, { product_id: cross });
    expect(await (await send({ action: "back", product_id: cross, here: true })).json()).toMatchObject({ count: 0, given: 1 });
    expect(await wallCross()).toMatchObject({ waiting: 0, aside: 1 });
    Object.assign(db.tables.shop_orders[1], { payment_status: "refunded", fulfillment_status: "refunded", outbound_tracking: null });
    expect(await wallCross()).toMatchObject({ back: 1 });
    expect((await send({ action: "back", product_id: cross, here: false })).status).toBe(200);
    const gone = await wallCross();
    expect(gone).toMatchObject({ inStock: 0 });
    expect(gone).not.toHaveProperty("back");
  });

  it("settles a refund whose order named no type, on the main type he answers for", async () => {
    sale(1, { product_id: bracelet });
    db.tables.shop_stock_moves.push({ id: "m1", product_id: bracelet, variant_id: null, delta: -1, reason: "sale", order_id: "order-1", at: "2026-12-02T00:00:00Z" });
    Object.assign(db.tables.shop_orders[0], { payment_status: "refunded", fulfillment_status: "refunded", outbound_tracking: null });
    const main = async () => (await read()).pieces.find((p) => p.key === `${bracelet}:${silver}`);
    expect(await main()).toMatchObject({ back: 1 });
    expect(await (await send({ action: "back", product_id: bracelet, variant_id: silver, here: true })).json()).toMatchObject({ count: 1 });
    expect(await main()).not.toHaveProperty("back");
  });

  it("does not look for what was posted before the refund", async () => {
    for (const n of [1, 2]) {
      sale(n, { product_id: cross });
      took(n, "2026-12-02T00:00:00Z");
      Object.assign(db.tables.shop_orders[n - 1], { payment_status: "refunded", fulfillment_status: "refunded", outbound_tracking: n === 1 ? "9400" : null });
    }
    step(2, "packaged", "shipped", "2026-12-03T00:00:00Z");
    expect(await wallCross()).not.toHaveProperty("back");
  });
});
