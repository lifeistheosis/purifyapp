// The admin's save of a product's types (docs/plans/v2.1/shop-variants.md): checked before anything is written; the
// product's availability taken from its types and its own count left to them; each type kept by its id (a cart holds
// it), the one gone deleted, the main one written last so two are never main; each type's picture found again among
// the photos saved anew. A save that does not carry the types names none of their columns, and takes nothing away.

import { beforeEach, describe, expect, it, vi } from "vitest";

type Op = { table: string; op: string; values?: unknown; filters: [string, ...unknown[]][] };
const state = vi.hoisted(() => ({ ops: [] as Op[] }));

vi.mock("@/lib/admin/access", () => ({ getAdminUser: async () => ({ id: "admin-1", email: "owner@example.com" }) }));
vi.mock("@/lib/admin/activityLog", () => ({ logActivity: async () => {} }));
vi.mock("@/lib/email/stockAlerts", () => ({ scheduleBackInStock: () => {} }));
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    from(table: string) {
      const make = (op: string, values?: unknown) => {
        const rec: Op = { table, op, values, filters: [] };
        state.ops.push(rec);
        const result = () => {
          if (table === "shop_stores") return { data: { id: "store-1", seller_id: "seller-1" }, error: null };
          if (table === "shop_products" && op === "select") return { data: { inventory_status: "special_order" }, error: null };
          if (table === "shop_product_media" && op === "insert")
            return { data: (values as { media_url: string }[]).map((m, i) => ({ id: `new-photo-${i}`, media_url: m.media_url })), error: null };
          return { data: null, error: null };
        };
        const chain: Record<string, unknown> = {};
        for (const f of ["eq", "not", "in", "order", "limit"]) chain[f] = (...a: unknown[]) => (rec.filters.push([f, ...a]), chain);
        chain.select = () => chain;
        chain.maybeSingle = async () => result();
        chain.single = async () => result();
        chain.then = (ok: (v: unknown) => unknown) => Promise.resolve(result()).then(ok);
        return chain;
      };
      return {
        select: () => make("select"),
        insert: (v: unknown) => make("insert", v),
        update: (v: unknown) => make("update", v),
        delete: () => make("delete"),
        upsert: (v: unknown) => make("upsert", v),
      };
    },
  }),
}));

const { POST } = await import("@/app/api/admin/shop/products/route");

const PHOTO_G = "https://avbqyvjgcrucjwevwixt.supabase.co/storage/v1/object/public/shop-media/g.png";
const PHOTO_R = "https://avbqyvjgcrucjwevwixt.supabase.co/storage/v1/object/public/shop-media/r.png";
const GREEK = "11111111-1111-4111-8111-111111111111";
const body = (over: Record<string, unknown> = {}) => ({
  id: "22222222-2222-4222-8222-222222222222",
  slug: "christ-flag",
  title: "Christ Flag",
  priceCents: 2499,
  category: "flags",
  classification: "textile",
  inventoryStatus: "out_of_stock",
  quantityAvailable: 4,
  dispatchMinDays: 7,
  dispatchMaxDays: 14,
  status: "published",
  media: [
    { mediaUrl: PHOTO_G, altText: "Greek flag" },
    { mediaUrl: PHOTO_R, altText: "Russian flag" },
  ],
  ...over,
});
const types = () => ({
  options: [{ name: "Style", values: ["Greek", "Russian"] }],
  variants: [
    { id: GREEK, options: { Style: "Greek" }, label: "Greek", priceCents: null, inventoryStatus: "special_order", quantityAvailable: null, sku: "G-1", pictureUrl: PHOTO_G, isDefault: true, active: true },
    { options: { Style: "Russian" }, label: "Russian", priceCents: 2999, inventoryStatus: "out_of_stock", quantityAvailable: 0, sku: null, pictureUrl: PHOTO_R, isDefault: false, active: true },
  ],
});
const save = (b: Record<string, unknown>) => POST(new Request("http://x/api/admin/shop/products", { method: "POST", body: JSON.stringify(b) }));
const productUpdate = () => state.ops.find((o) => o.table === "shop_products" && o.op === "update")?.values as Record<string, unknown>;
const typeOps = () => state.ops.filter((o) => o.table === "shop_product_variants");

beforeEach(() => {
  state.ops.length = 0;
});

describe("saving a product's types", () => {
  it("writes the types: the product's availability from them, its count theirs, each picture found again", async () => {
    const res = await save(body(types()));
    expect(res.status).toBe(200);
    expect(productUpdate()).toMatchObject({ options: types().options, inventory_status: "special_order", quantity_available: null, price_cents: 2499 });
    const ops = typeOps().map((o) => o.op);
    // The one gone deleted (all but the kept id), the main let go, the new type in, the main one last.
    expect(ops).toEqual(["delete", "update", "insert", "update"]);
    expect(typeOps()[0].filters).toContainEqual(["not", "id", "in", `(${GREEK})`]);
    expect(typeOps()[1].values).toEqual({ is_default: false });
    expect(typeOps()[2].values).toMatchObject({ label: "Russian", price_cents: 2999, media_id: "new-photo-1", is_default: false, position: 1 });
    expect(typeOps()[3].values).toMatchObject({ label: "Greek", price_cents: null, sku: "G-1", media_id: "new-photo-0", is_default: true, position: 0 });
    expect(typeOps()[3].filters).toContainEqual(["eq", "id", GREEK]);
  });

  it("refuses types that cannot be saved, in words, writing nothing", async () => {
    const t = types();
    t.variants[1].isDefault = true;
    const res = await save(body(t));
    expect(res.status).toBe(400);
    expect((await res.json()).error).toMatch(/one main type/);
    expect(state.ops.filter((o) => o.op !== "select")).toEqual([]);
  });

  it("a save without the types names none of their columns and takes none away", async () => {
    const res = await save(body());
    expect(res.status).toBe(200);
    expect(productUpdate()).not.toHaveProperty("options");
    expect(productUpdate()).toMatchObject({ inventory_status: "out_of_stock", quantity_available: 4 });
    expect(typeOps()).toEqual([]);
  });

  it("taking the choices away takes every type away", async () => {
    const res = await save(body({ options: null, variants: [] }));
    expect(res.status).toBe(200);
    expect(productUpdate()).toMatchObject({ options: null, inventory_status: "out_of_stock", quantity_available: 4 });
    expect(typeOps().map((o) => [o.op, o.filters])).toEqual([["delete", [["eq", "product_id", "22222222-2222-4222-8222-222222222222"]]]]);
  });
});

// A photo's style (his word, 2026-12-17: "allow me to assign certain photo to a certain style"): kept where it names
// one of the product's choices and one of its values; the column named only when a photo has one.
describe("saving a photo's style", () => {
  const photoInsert = () => state.ops.find((o) => o.table === "shop_product_media" && o.op === "insert")?.values as Record<string, unknown>[];

  it("keeps a style that names the product's choice and value, and every type for the rest", async () => {
    const res = await save(
      body({
        ...types(),
        media: [
          { mediaUrl: PHOTO_G, altText: "Greek flag", optionValue: { Style: "Greek" } },
          { mediaUrl: PHOTO_R, altText: "Russian flag" },
        ],
      }),
    );
    expect(res.status).toBe(200);
    expect(photoInsert().map((r) => r.option_value)).toEqual([{ Style: "Greek" }, null]);
  });

  it("drops a style the product does not have, and then names no column", async () => {
    const res = await save(
      body({
        ...types(),
        media: [
          { mediaUrl: PHOTO_G, altText: "Greek flag", optionValue: { Style: "Serbian" } },
          { mediaUrl: PHOTO_R, altText: "Russian flag", optionValue: { Colour: "Red" } },
        ],
      }),
    );
    expect(res.status).toBe(200);
    for (const r of photoInsert()) expect(r).not.toHaveProperty("option_value");
  });

  it("a product without types keeps no style on its photos", async () => {
    const res = await save(body({ media: [{ mediaUrl: PHOTO_G, altText: "Greek flag", optionValue: { Style: "Greek" } }] }));
    expect(res.status).toBe(200);
    expect(photoInsert()[0]).not.toHaveProperty("option_value");
  });
});
