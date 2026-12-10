import { beforeEach, describe, expect, it, vi } from "vitest";

import { MIN_TOKEN_LENGTH, printGate } from "@/lib/print/auth";
import { ITEM_LINES, labelOf, printable, QUEUE_DAYS, queueOf, SAMPLE_ORDER, type LabelOrder } from "@/lib/print/label";

// The label printer's packing slip (his word, 2026-12-10; docs/shop/print-helper.md).

const NOW = new Date("2026-12-10T18:00:00Z");
const KEY = "k".repeat(MIN_TOKEN_LENGTH + 8);
const order = (over: Partial<LabelOrder> = {}): LabelOrder => ({
  id: "6f1c2b9a-4d3e-4a51-9c8e-0b1a2c3d4e5f",
  created_at: "2026-12-10T15:00:00Z",
  payment_status: "paid",
  fulfillment_status: "supplier_order_needed",
  shipping_address: { name: "Maria Papadopoulou", address: { line1: "12 Oak Lane", line2: "Apt 3", city: "Astoria", state: "NY", postal_code: "11102", country: "US" } },
  items: [
    { title: "Icon of the Theotokos", quantity: 1 },
    { title: "Prayer rope, 33 knots", quantity: 2 },
  ],
  ...over,
});

describe("the slip a paid order prints", () => {
  it("says who it goes to, the order and its day, what is in the parcel, and the thank-you line", () => {
    const l = labelOf(order());
    expect(l.shipTo).toEqual(["Maria Papadopoulou", "12 Oak Lane", "Apt 3", "Astoria, NY 11102", "United States"]);
    expect(l.items).toEqual(["1 × Icon of the Theotokos", "2 × Prayer rope, 33 knots"]);
    expect(l.more).toBeNull();
    expect(l.day).toBe("Dec 10, 2026");
    expect(l.number).toMatch(/^EIK-/);
    expect(l.thanks).toBe(`Thank you. Every piece is chosen, checked and packed by hand. Questions: support@purifyapp.net, quoting ${l.number}.`);
    // No prices on it: a slip in a parcel may be a gift.
    expect(JSON.stringify(l)).not.toMatch(/\$|USD/);
  });

  it("keeps a long parcel to the lines that fit, and counts the rest", () => {
    const items = Array.from({ length: 9 }, (_, i) => ({ title: `Piece ${i + 1}`, quantity: i === 8 ? 3 : 1 }));
    const l = labelOf(order({ items }));
    expect(l.items).toHaveLength(ITEM_LINES - 1);
    expect(l.more).toBe("+ 6 more pieces");
  });

  it("says so when an order has no address", () => {
    expect(labelOf(order({ shipping_address: null })).shipTo).toEqual([]);
  });
});

describe("the queue", () => {
  it("prints paid orders that have not left, from the last two weeks, oldest first, by id and number alone", () => {
    const rows = [
      order({ id: "00000000-0000-4000-8000-000000000003", created_at: "2026-12-09T10:00:00Z" }),
      order({ id: "00000000-0000-4000-8000-000000000001", created_at: "2026-12-08T10:00:00Z" }),
      order({ id: "00000000-0000-4000-8000-000000000002", fulfillment_status: "shipped" }),
      order({ id: "00000000-0000-4000-8000-000000000004", payment_status: "pending" }),
      order({ id: "00000000-0000-4000-8000-000000000005", fulfillment_status: "cancelled" }),
      order({ id: "00000000-0000-4000-8000-000000000006", created_at: new Date(NOW.getTime() - (QUEUE_DAYS + 1) * 86_400_000).toISOString() }),
    ];
    const q = queueOf(rows, NOW);
    expect(q.map((o) => o.id)).toEqual(["00000000-0000-4000-8000-000000000001", "00000000-0000-4000-8000-000000000003"]);
    expect(Object.keys(q[0]).sort()).toEqual(["id", "number"]);
    expect(printable(order({ fulfillment_status: "packaged" }), NOW)).toBe(true);
    expect(printable(order({ payment_status: "refunded" }), NOW)).toBe(false);
  });
});

describe("the helper's key", () => {
  it("opens nothing until it is set, and only to the exact key", () => {
    expect(printGate("Bearer " + KEY, undefined)).toEqual({ ok: false, status: 503, error: "Printing is not set up on this website." });
    expect(printGate("Bearer short", "short")).toMatchObject({ ok: false, status: 503 });
    expect(printGate(null, KEY)).toMatchObject({ ok: false, status: 401 });
    expect(printGate("Bearer " + KEY + "x", KEY)).toMatchObject({ ok: false, status: 401 });
    expect(printGate("bearer " + KEY, KEY)).toEqual({ ok: true });
  });
});

describe("the routes", () => {
  const db = vi.hoisted(() => ({ rows: [] as unknown[], one: null as unknown }));
  vi.mock("@/lib/supabase/admin", () => {
    const chain: Record<string, unknown> = {};
    for (const m of ["select", "eq", "gte", "order"]) chain[m] = () => chain;
    chain.limit = async () => ({ data: db.rows, error: null });
    chain.maybeSingle = async () => ({ data: db.one, error: null });
    return { createAdminClient: () => ({ from: () => chain }) };
  });

  beforeEach(() => {
    vi.stubEnv("PRINT_HELPER_TOKEN", KEY);
    db.rows = [];
    db.one = null;
  });

  it("answers the queue to the key alone, with no address in it", async () => {
    const { GET } = await import("@/app/api/print/queue/route");
    expect((await GET(new Request("https://purifyapp.net/api/print/queue"))).status).toBe(401);
    db.rows = [order({ created_at: new Date(Date.now() - 3_600_000).toISOString() })];
    const res = await GET(new Request("https://purifyapp.net/api/print/queue", { headers: { authorization: "Bearer " + KEY } }));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.orders).toHaveLength(1);
    expect(JSON.stringify(body)).not.toMatch(/Oak Lane|Papadopoulou/);
  });

  it("draws a label only for an order the queue would print, and the sample for the test print", async () => {
    const { GET } = await import("@/app/api/print/label/[id]/route");
    const ask = (id: string, key = KEY) =>
      GET(new Request(`https://purifyapp.net/api/print/label/${id}`, { headers: { authorization: "Bearer " + key } }), { params: Promise.resolve({ id }) });
    expect((await ask("sample", "x".repeat(40))).status).toBe(401);
    expect((await ask("not-an-id")).status).toBe(404);
    db.one = order({ fulfillment_status: "shipped" });
    expect((await ask(order().id)).status).toBe(404);
    const sample = await ask("sample");
    expect(sample.status).toBe(200);
    expect(sample.headers.get("content-type")).toBe("image/png");
    expect(SAMPLE_ORDER.shipping_address).toMatchObject({ name: "Test Print" });
  });
});
