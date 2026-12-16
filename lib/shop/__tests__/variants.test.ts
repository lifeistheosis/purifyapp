// The shop's variants as a page and a cart read them (docs/plans/v2.1/shop-variants.md): which products have types,
// the main type, a choice that moves to a mix that is sold, a choice shown by pictures only where each value has its
// own, what the page shows for the chosen type, and what a set or an add-on puts in the cart (the main type, named).

import { describe, expect, it } from "vitest";

import type { ShopProductFull, ShopProductVariant } from "../types";
import { cartLineOf, hasTypes, mainType, pick, shownFor, typedTitle, typesMissing, valueOpen, valuePictures } from "../variants";

const t = (id: string, style: string, size: string, over: Partial<ShopProductVariant> = {}): ShopProductVariant => ({
  id,
  options: { Style: style, Size: size },
  label: `${style} · ${size}`,
  price_cents: null,
  inventory_status: "special_order",
  quantity_available: null,
  sku: null,
  media_id: style === "Greek" ? "m-g" : "m-r",
  is_default: false,
  position: 0,
  ...over,
});
const flag = (over: Partial<ShopProductFull> = {}) =>
  ({
    slug: "christ-flag",
    title: "Christ Flag",
    price_cents: 2499,
    currency: "usd",
    inventory_status: "special_order",
    quantity_available: null,
    media: [
      { id: "m-g", media_url: "https://cdn.example/g.png", alt_text: "Greek", sort_order: 0, is_primary: true },
      { id: "m-r", media_url: "https://cdn.example/r.png", alt_text: "Russian", sort_order: 1, is_primary: false },
    ],
    options: [
      { name: "Style", values: ["Greek", "Russian"] },
      { name: "Size", values: ["60 x 90 cm", "90 x 150 cm"] },
    ],
    // Russian comes only in 60 x 90 cm.
    variants: [
      t("g60", "Greek", "60 x 90 cm", { is_default: true, position: 0 }),
      t("g90", "Greek", "90 x 150 cm", { price_cents: 3499, position: 1 }),
      t("r60", "Russian", "60 x 90 cm", { position: 2 }),
    ],
    ...over,
  }) as unknown as ShopProductFull;

describe("a product's types", () => {
  it("knows a product with types, the main type, and one whose types are missing", () => {
    expect(hasTypes(flag())).toBe(true);
    expect(mainType(flag())?.id).toBe("g60");
    expect(hasTypes(flag({ options: null, variants: undefined }))).toBe(false);
    expect(typesMissing(flag({ variants: undefined }))).toBe(true);
    expect(typesMissing(flag({ options: null, variants: undefined }))).toBe(false);
  });

  it("moves the other choice to a sold mix when the one chosen is not sold", () => {
    const from = flag().variants![1]; // Greek, 90 x 150
    expect(pick(flag(), from, "Style", "Russian").id).toBe("r60");
    expect(pick(flag(), flag().variants![0], "Size", "90 x 150 cm").id).toBe("g90");
  });

  it("shows a choice by pictures only where each value has its own, else in words", () => {
    expect([...(valuePictures(flag(), "Style") ?? new Map()).entries()].map(([v, m]) => [v, m.id])).toEqual([
      ["Greek", "m-g"],
      ["Russian", "m-r"],
    ]);
    expect(valuePictures(flag(), "Size")).toBeNull(); // both sizes show the Greek photo
  });

  it("says a value is open only where a type with it can be bought", () => {
    const sold = flag({ variants: flag().variants!.map((v) => (v.id === "r60" ? { ...v, inventory_status: "out_of_stock" as const } : v)) });
    expect(valueOpen(sold, sold.variants![0], "Style", "Russian")).toBe(false);
    expect(valueOpen(sold, sold.variants![0], "Size", "90 x 150 cm")).toBe(true);
  });

  it("shows the chosen type's price, stock and picture; the product's own where it has no price", () => {
    expect(shownFor(flag(), flag().variants![1])).toMatchObject({ priceCents: 3499, picture: { id: "m-g" } });
    expect(shownFor(flag(), flag().variants![2])).toMatchObject({ priceCents: 2499, picture: { id: "m-r" } });
    expect(shownFor(flag({ options: null, variants: undefined }), null)).toMatchObject({ priceCents: 2499, picture: null });
  });

  it("puts the main type in the cart, named, from a set or an add-on; a product of one type as it is", () => {
    expect(cartLineOf(flag())).toEqual({
      slug: "christ-flag",
      variantId: "g60",
      title: "Christ Flag · Greek · 60 x 90 cm",
      priceCents: 2499,
      currency: "usd",
      imageUrl: "https://cdn.example/g.png",
      imageAlt: "Greek",
    });
    const plain = cartLineOf(flag({ options: null, variants: undefined }));
    expect(plain).not.toHaveProperty("variantId");
    expect(plain.title).toBe("Christ Flag");
    expect(typedTitle("Christ Flag", null)).toBe("Christ Flag");
  });
});
