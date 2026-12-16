// The shop's variants at checkout (docs/plans/v2.1/shop-variants.md; his word, 2026-12-15: "variants is going to be
// a same product but different type"): the type a line names is priced, stocked and named from the database, never
// from the buyer's page; a line naming none (the 1.9 and 2.0 apps) buys the main type at the product's own price; a
// type that is not the product's, or sold out, or a product whose types could not be read, is refused before any
// order exists; and a product of one type is sold exactly as before.

import { beforeEach, describe, expect, it, vi } from "vitest";

const EIKON = "eikon-store";
const GREEK_60 = "11111111-1111-4111-8111-111111111111";
const GREEK_90 = "22222222-2222-4222-8222-222222222222";
const RUSSIAN_60 = "33333333-3333-4333-8333-333333333333";

type Product = Record<string, unknown>;
const type = (id: string, style: string, size: string, over: Product = {}): Product => ({
  id,
  options: { Style: style, Size: size },
  label: `${style} · ${size}`,
  price_cents: null,
  inventory_status: "special_order",
  quantity_available: null,
  sku: null,
  media_id: style === "Greek" ? "m-greek" : "m-russian",
  is_default: false,
  position: 0,
  ...over,
});
const flag = (over: Product = {}): Product => ({
  id: "p-flag",
  slug: "christ-flag",
  title: "Christ Flag",
  subtitle: null,
  status: "published",
  inventory_status: "special_order",
  quantity_available: null,
  price_cents: 2499,
  currency: "usd",
  store_id: EIKON,
  seller_id: "seller-1",
  classification: "textile",
  category: "flags",
  media: [
    { id: "m-greek", media_url: "https://cdn.example/greek.png" },
    { id: "m-russian", media_url: "https://cdn.example/russian.png" },
  ],
  options: [
    { name: "Style", values: ["Greek", "Russian"] },
    { name: "Size", values: ["60 x 90 cm", "90 x 150 cm"] },
  ],
  variants: [
    type(GREEK_60, "Greek", "60 x 90 cm", { is_default: true, position: 0 }),
    type(GREEK_90, "Greek", "90 x 150 cm", { price_cents: 3499, position: 1 }),
    type(RUSSIAN_60, "Russian", "60 x 90 cm", { position: 2 }),
  ],
  ...over,
});
const icon = (over: Product = {}): Product => ({
  ...flag(),
  id: "p-icon",
  slug: "icon",
  title: "Icon of the Theotokos",
  price_cents: 4500,
  inventory_status: "ready_to_ship",
  quantity_available: 5,
  classification: "painted",
  category: "icons",
  media: [{ id: "m-icon", media_url: "https://cdn.example/icon.jpg" }],
  options: null,
  variants: undefined,
  ...over,
});

const state = vi.hoisted(() => ({
  products: {} as Record<string, Record<string, unknown>>,
  writes: [] as { table: string; op: string; values: unknown }[],
  sessions: [] as Record<string, unknown>[],
}));

vi.mock("@/lib/shop/eikon", async (orig) => ({ ...(await orig<typeof import("@/lib/shop/eikon")>()), EIKON_STORE_ID: "eikon-store", isEikonProduct: (p: { store_id?: string }) => p?.store_id === "eikon-store" }));
vi.mock("@/lib/shop/flags", () => ({ checkoutEnabled: () => true }));
vi.mock("@/lib/shop/catalog", () => ({ getProduct: async (slug: string) => state.products[slug] ?? null }));
vi.mock("@/lib/shop/cartDealServer", () => ({ activeDealsForCart: async () => ({}) }));
vi.mock("@/lib/shop/settings", async (orig) => ({
  ...(await orig<typeof import("@/lib/shop/settings")>()),
  readShopSettings: async () => ({
    settings: {
      cartDeal: { enabled: false },
      setDiscount: { enabled: false, percent: 0 },
      multiBuy: { enabled: false, minItems: 0, percent: 0, steps: [] },
      freeShippingThresholdCents: null,
    },
  }),
}));
vi.mock("@/lib/shop/payouts", () => ({ getStorePayouts: async () => null, recordOrderFee: async () => {} }));
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    from(table: string) {
      return {
        select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: table === "shop_sellers" ? { seller_type: "purify" } : null }) }) }),
        insert(values: unknown) {
          state.writes.push({ table, op: "insert", values });
          if (table === "shop_orders") return { select: () => ({ single: async () => ({ data: { id: "order-1" }, error: null }) }) };
          return Promise.resolve({ error: null });
        },
        update(values: unknown) {
          state.writes.push({ table, op: "update", values });
          const chain = { eq: () => Object.assign(Promise.resolve({ error: null }), chain) };
          return chain;
        },
      };
    },
  }),
}));
vi.mock("stripe", () => ({
  default: class {
    checkout = {
      sessions: {
        create: async (args: Record<string, unknown>) => {
          state.sessions.push(args);
          return { id: "cs_test_1", url: "https://checkout.stripe.com/c/pay/cs_test_1" };
        },
      },
    };
  },
}));

const { createCheckout } = await import("@/lib/shop/checkout");
const BUYER = { id: "55555555-5555-4555-8555-555555555555", email: "buyer@example.com" };
const ORIGIN = "https://purifyapp.net";

beforeEach(() => {
  process.env.STRIPE_SECRET_KEY = "sk_test_x";
  state.products = { "christ-flag": flag(), icon: icon() };
  state.writes.length = 0;
  state.sessions.length = 0;
});

const order = () => state.writes.find((w) => w.table === "shop_orders" && w.op === "insert")?.values as Record<string, number>;
const rows = () => state.writes.find((w) => w.table === "shop_order_items")?.values as Record<string, unknown>[];
const stripeLines = () =>
  (state.sessions[0].line_items as { quantity: number; price_data: { unit_amount: number; product_data: { name: string; images?: string[] } } }[]);

describe("checkout with types", () => {
  it("prices the type the line names from the database, and names it on the order line and on Stripe's", async () => {
    const r = await createCheckout([{ productSlug: "christ-flag", quantity: 2, variantId: GREEK_90 }], BUYER, ORIGIN);
    expect(r).toMatchObject({ ok: true });
    expect(order().items_total_cents).toBe(2 * 3499);
    expect(rows()).toEqual([
      // The type in the line's own title too, so the email, the order pages, the packing slip and the label say it.
      expect.objectContaining({ product_id: "p-flag", title: "Christ Flag · Greek · 90 x 150 cm", unit_price_cents: 3499, quantity: 2, variant_id: GREEK_90, variant_label: "Greek · 90 x 150 cm" }),
    ]);
    const [line] = stripeLines();
    expect(line.price_data.unit_amount).toBe(3499);
    expect(line.price_data.product_data.name).toBe("Christ Flag · Greek · 90 x 150 cm");
    expect(line.price_data.product_data.images).toEqual(["https://cdn.example/greek.png"]);
  });

  it("a type with no price of its own is sold at the product's, with its own picture", async () => {
    await createCheckout([{ productSlug: "christ-flag", quantity: 1, variantId: RUSSIAN_60 }], BUYER, ORIGIN);
    expect(rows()[0]).toMatchObject({ unit_price_cents: 2499, variant_id: RUSSIAN_60, variant_label: "Russian · 60 x 90 cm" });
    expect(stripeLines()[0].price_data.product_data.images).toEqual(["https://cdn.example/russian.png"]);
  });

  it("a line that names no type (the 1.9 and 2.0 apps) buys the main type at the product's own price", async () => {
    const r = await createCheckout([{ productSlug: "christ-flag", quantity: 1 }], BUYER, ORIGIN);
    expect(r).toMatchObject({ ok: true });
    expect(order().items_total_cents).toBe(2499);
    expect(rows()[0]).toMatchObject({ unit_price_cents: 2499, variant_id: GREEK_60, variant_label: "Greek · 60 x 90 cm" });
  });

  it("two types of one product are two lines, each at its own price", async () => {
    await createCheckout(
      [
        { productSlug: "christ-flag", quantity: 1, variantId: GREEK_60 },
        { productSlug: "christ-flag", quantity: 1, variantId: GREEK_90 },
      ],
      BUYER,
      ORIGIN,
    );
    expect(order().items_total_cents).toBe(2499 + 3499);
    expect(rows().map((r) => [r.variant_id, r.unit_price_cents])).toEqual([
      [GREEK_60, 2499],
      [GREEK_90, 3499],
    ]);
  });

  it("refuses a type that is not the product's, before any order exists", async () => {
    const r = await createCheckout([{ productSlug: "christ-flag", quantity: 1, variantId: "99999999-9999-4999-8999-999999999999" }], BUYER, ORIGIN);
    expect(r).toMatchObject({ ok: false, reason: expect.stringContaining("choose its type again") });
    expect(state.writes).toHaveLength(0);
    expect(state.sessions).toHaveLength(0);
  });

  it("refuses a sold-out type though its product sells, and checks a type's own stock", async () => {
    const vs = (flag().variants as Product[]).map((v) =>
      v.id === RUSSIAN_60 ? { ...v, inventory_status: "out_of_stock" } : v.id === GREEK_90 ? { ...v, inventory_status: "ready_to_ship", quantity_available: 1 } : v,
    );
    state.products["christ-flag"] = flag({ variants: vs });
    expect(await createCheckout([{ productSlug: "christ-flag", quantity: 1, variantId: RUSSIAN_60 }], BUYER, ORIGIN)).toMatchObject({
      ok: false,
      reason: expect.stringContaining("Christ Flag · Russian · 60 x 90 cm"),
    });
    expect(await createCheckout([{ productSlug: "christ-flag", quantity: 2, variantId: GREEK_90 }], BUYER, ORIGIN)).toMatchObject({
      ok: false,
      reason: expect.stringContaining("Not enough stock"),
    });
    expect(state.writes).toHaveLength(0);
  });

  it("never sells a product with choices whose types could not be read", async () => {
    state.products["christ-flag"] = flag({ variants: undefined });
    expect(await createCheckout([{ productSlug: "christ-flag", quantity: 1 }], BUYER, ORIGIN)).toMatchObject({ ok: false });
    state.products["christ-flag"] = flag({ variants: [] });
    expect(await createCheckout([{ productSlug: "christ-flag", quantity: 1, variantId: GREEK_60 }], BUYER, ORIGIN)).toMatchObject({ ok: false });
    expect(state.writes).toHaveLength(0);
  });

  it("sells a product of one type exactly as before: its own price, no type on its line, a type id ignored", async () => {
    await createCheckout([{ productSlug: "icon", quantity: 1, variantId: GREEK_60 }], BUYER, ORIGIN);
    expect(order().items_total_cents).toBe(4500);
    const [row] = rows();
    expect(row).toMatchObject({ product_id: "p-icon", title: "Icon of the Theotokos", unit_price_cents: 4500 });
    expect(row).not.toHaveProperty("variant_id");
    expect(row).not.toHaveProperty("variant_label");
    expect(stripeLines()[0].price_data.product_data.name).toBe("Icon of the Theotokos");
  });
});
