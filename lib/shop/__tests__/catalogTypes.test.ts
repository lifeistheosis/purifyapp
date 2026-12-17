// The catalog gives each product with choices its types (docs/plans/v2.1/shop-variants.md), read apart from the
// product so a database without the variants' SQL, or a failed read, never breaks a catalogue read: the product then
// carries no types, and checkout refuses it rather than sell it without one. A product of one type is untouched.

import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  product: null as Record<string, unknown> | null,
  types: [] as Record<string, unknown>[],
  typesError: null as null | { message: string },
  photoStyles: null as null | Record<string, unknown>[],
  asked: [] as string[],
}));

vi.mock("@supabase/ssr", () => ({
  createServerClient: () => ({
    from(table: string) {
      state.asked.push(table);
      const b: Record<string, unknown> = {};
      for (const m of ["select", "eq", "in", "order", "range", "limit"]) b[m] = () => b;
      // A photo's style is read with .not(...) (lib/shop/catalog.ts); a stand-in without styles has no .not, as a
      // read that throws, which must leave the types in place.
      if (state.photoStyles) b.not = () => b;
      b.maybeSingle = async () => ({ data: table === "shop_products" ? state.product : null, error: null });
      b.then = (ok: (v: unknown) => unknown) =>
        Promise.resolve(
          table === "shop_product_variants"
            ? { data: state.typesError ? null : state.types, error: state.typesError }
            : table === "shop_product_media"
              ? { data: state.photoStyles ?? [], error: null }
              : { data: [], error: null },
        ).then(ok);
      return b;
    },
  }),
}));

import { getProduct } from "../catalog";

const base = {
  id: "p-flag",
  slug: "christ-flag",
  title: "Christ Flag",
  status: "published",
  media: [{ id: "m-g", media_url: "https://avbqyvjgcrucjwevwixt.supabase.co/storage/v1/object/public/shop-media/g.png", alt_text: "Greek", sort_order: 0, is_primary: true }],
  subjects: [],
  store: { slug: "eikon", public_name: "EIKON", ownership_disclosure: null, status: "live" },
};

beforeEach(() => {
  state.product = { ...base, options: [{ name: "Style", values: ["Greek", "Russian"] }] };
  state.types = [
    { id: "g", product_id: "p-flag", options: { Style: "Greek" }, label: "Greek", position: 0, is_default: true },
    { id: "r", product_id: "p-flag", options: { Style: "Russian" }, label: "Russian", position: 1, is_default: false },
  ];
  state.typesError = null;
  state.photoStyles = null;
  state.asked = [];
});

describe("the catalog's types", () => {
  it("gives a product with choices its types, in order, without their product id", async () => {
    const p = await getProduct("christ-flag");
    expect(p?.variants?.map((v) => v.id)).toEqual(["g", "r"]);
    expect(p?.variants?.[0]).not.toHaveProperty("product_id");
  });

  it("leaves a product without its types when they cannot be read, never failing the read", async () => {
    state.typesError = { message: 'relation "public.shop_product_variants" does not exist' };
    const p = await getProduct("christ-flag");
    expect(p).not.toBeNull();
    expect(p).not.toHaveProperty("variants");
  });

  it("asks nothing more for a product of one type", async () => {
    state.product = { ...base, options: null };
    const p = await getProduct("christ-flag");
    expect(p).not.toHaveProperty("variants");
    expect(state.asked).not.toContain("shop_product_variants");
  });

  it("gives each photo its style, read apart, and keeps the types when that read throws", async () => {
    state.photoStyles = [{ id: "m-g", option_value: { Style: "Greek" } }];
    const p = await getProduct("christ-flag");
    expect(p?.media[0]?.option_value).toEqual({ Style: "Greek" });
    state.photoStyles = null;
    const q = await getProduct("christ-flag");
    expect(q?.variants?.map((v) => v.id)).toEqual(["g", "r"]);
    expect(q?.media[0]).not.toHaveProperty("option_value");
  });
});
