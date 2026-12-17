import { describe, expect, it } from "vitest";

import { BUNDLE_PRESETS, bundlePrice, retailOf, savingPercent } from "../bundles";

describe("bundles: retail and discount presets (docs/plans/shop/bundle-discount.md)", () => {
  it("fills the retail from the items, each at its own price or the product's", () => {
    expect(retailOf([{ price_cents: 2999 }, { price_cents: null }], 2999)).toBe(5998);
  });
  it("takes a preset off the retail, to the cent", () => {
    expect(BUNDLE_PRESETS).toEqual([10, 15, 20, 25]);
    expect(bundlePrice(5998, 15)).toBe(5098);
    expect(bundlePrice(5998, 10)).toBe(5398);
  });
  it("shows a saving only where the retail is above the price", () => {
    expect(savingPercent(5098, 5998)).toBe(15);
    expect(savingPercent(5998, 5998)).toBeNull();
    expect(savingPercent(5098, null)).toBeNull();
  });
});

describe("the product page's bundle price", () => {
  it("shows a type's retail only where it is above the type's price", async () => {
    const { shownFor } = await import("../variants");
    const base = { price_cents: 2999, inventory_status: "special_order", quantity_available: null, media: [], variants: [] } as never;
    const v = (price: number | null, retail: number | null | undefined) =>
      ({ id: "v", options: {}, label: "Both", price_cents: price, compare_at_cents: retail, inventory_status: "special_order", quantity_available: null, sku: null, media_id: null, is_default: false }) as never;
    expect(shownFor(base, v(5098, 5998))).toMatchObject({ priceCents: 5098, retailCents: 5998 });
    expect(shownFor(base, v(5998, 5998)).retailCents).toBeNull();
    expect(shownFor(base, v(5098, undefined)).retailCents).toBeNull();
    expect(shownFor(base, null).retailCents).toBeNull();
  });
});
