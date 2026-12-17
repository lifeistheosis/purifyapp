// Photos per style (his word, 2026-12-17: "allow me to assign certain photo to a certain style (if there are multiple
// styles enabled)"; docs/plans/v2.1/shop-variants.md): what the product page shows for the chosen type.

import { describe, expect, it } from "vitest";

import type { ShopProductMedia, ShopProductVariant } from "../types";
import { photoStyle, photosFor, pictureOf, valuePictures } from "../variants";

const photo = (id: string, style?: Record<string, string>): ShopProductMedia => ({
  id,
  media_url: `https://example.com/${id}.jpg`,
  alt_text: id,
  sort_order: 0,
  is_primary: false,
  ...(style ? { option_value: style } : {}),
});
const type = (id: string, options: Record<string, string>, media_id: string | null = null): ShopProductVariant => ({
  id,
  options,
  label: Object.values(options).join(" / "),
  price_cents: null,
  inventory_status: "special_order",
  quantity_available: null,
  sku: null,
  media_id,
  is_default: false,
  position: 0,
});

const black = type("t-black", { Style: "Black" });
const silver = type("t-silver", { Style: "Silver" }, "silver-2");
const bracelet = {
  options: [{ name: "Style", values: ["Black", "Silver"] }],
  variants: [black, silver],
  price_cents: 1999,
  inventory_status: "special_order" as const,
  quantity_available: null,
  media: [
    photo("black-1", { Style: "Black" }),
    photo("silver-1", { Style: "Silver" }),
    photo("wrist"),
    photo("black-2", { Style: "Black" }),
    photo("silver-2", { Style: "Silver" }),
  ],
};
const ids = (m: ShopProductMedia[]) => m.map((x) => x.id);

describe("a photo's style as kept", () => {
  it("reads a choice and its value, and anything else as every type", () => {
    expect(photoStyle({ Style: "Silver" })).toEqual({ Style: "Silver" });
    for (const raw of [null, undefined, "Silver", ["Style"], {}, { Style: "" }, { Style: 3 }, { " ": "Silver" }]) expect(photoStyle(raw)).toBeNull();
  });
});

describe("the photos shown for the chosen type", () => {
  it("shows its style's photos and those for every type, in his order, its own picture first", () => {
    expect(ids(photosFor(bracelet, silver))).toEqual(["silver-2", "silver-1", "wrist"]);
    expect(ids(photosFor(bracelet, black))).toEqual(["black-1", "wrist", "black-2"]);
  });

  it("gives a type with no picture of its own the first photo of its style", () => {
    expect(pictureOf(bracelet, black)?.id).toBe("black-1");
    expect(pictureOf(bracelet, silver)?.id).toBe("silver-2");
  });

  it("lets the style's photos stand for its value in the choice", () => {
    expect([...(valuePictures(bracelet, "Style")?.entries() ?? [])].map(([v, m]) => [v, m.id])).toEqual([
      ["Black", "black-1"],
      ["Silver", "silver-2"],
    ]);
  });

  it("shows every photo, as before, where none is given to a style, where no type is chosen, or where none would show", () => {
    const plain = { ...bracelet, media: bracelet.media.map((m) => ({ ...m, option_value: null })) };
    expect(photosFor(plain, black)).toBe(plain.media);
    expect(photosFor(bracelet, null)).toBe(bracelet.media);
    const onlySilver = { ...bracelet, media: [photo("silver-1", { Style: "Silver" })] };
    expect(ids(photosFor(onlySilver, black))).toEqual(["silver-1"]);
  });

  it("matches a photo on the one choice it names, whatever the other", () => {
    const sized = {
      ...bracelet,
      options: [
        { name: "Style", values: ["Black", "Silver"] },
        { name: "Size", values: ["S", "M"] },
      ],
      media: [photo("black", { Style: "Black" }), photo("silver", { Style: "Silver" }), photo("ruler", { Size: "M" })],
    };
    expect(ids(photosFor(sized, type("bs", { Style: "Black", Size: "S" })))).toEqual(["black"]);
    expect(ids(photosFor(sized, type("bm", { Style: "Black", Size: "M" })))).toEqual(["black", "ruler"]);
    expect(ids(photosFor(sized, type("sm", { Style: "Silver", Size: "M" })))).toEqual(["silver", "ruler"]);
  });
});
