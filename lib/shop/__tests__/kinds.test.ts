import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { CATEGORY_LABELS, CLASSIFICATION_LABELS } from "../format";
import { SHOP_KINDS, SHOP_KIND_KEYS, kindsFor, whatItIsKey } from "../kinds";

const en = JSON.parse(readFileSync("lib/i18n/messages/en.json", "utf8")) as Record<string, string>;

describe("what it is: the specific kinds (docs/plans/shop/what-it-is.md)", () => {
  it("names a bracelet under Jewelry, his example", () => {
    expect(kindsFor("jewelry")).toContain("bracelet");
    expect(SHOP_KINDS.bracelet).toMatchObject({ label: "Bracelet", category: "jewelry" });
  });

  it("files every kind under a real section and a classification the installed apps already know", () => {
    for (const k of SHOP_KIND_KEYS) {
      expect(CATEGORY_LABELS, k).toHaveProperty(SHOP_KINDS[k].category);
      expect(CLASSIFICATION_LABELS, k).toHaveProperty(SHOP_KINDS[k].classification);
      // The apps' own bundles carry this key, so they never print a raw key for a product with a kind.
      expect(en[`shop.classification.${SHOP_KINDS[k].classification}`], k).toBeTruthy();
    }
  });

  it("gives every kind a reader-facing label", () => {
    for (const k of SHOP_KIND_KEYS) expect(en[`shop.kind.${k}`], k).toBe(SHOP_KINDS[k].label);
  });

  it("shows the kind where a product has a known one, and the classification otherwise", () => {
    expect(whatItIsKey({ kind: "bracelet", classification: "jewelry" })).toBe("shop.kind.bracelet");
    expect(whatItIsKey({ kind: null, classification: "jewelry" })).toBe("shop.classification.jewelry");
    expect(whatItIsKey({ classification: "wooden" })).toBe("shop.classification.wooden");
    // A kind this build does not know (a newer one) falls back, never a raw key.
    expect(whatItIsKey({ kind: "anklet", classification: "jewelry" })).toBe("shop.classification.jewelry");
  });

  it("keeps the icon sections on their own list", () => {
    for (const c of ["christ", "theotokos", "saints", "feasts"]) expect(kindsFor(c)).toEqual([]);
  });
});

describe("the admin's save route and the kinds", () => {
  const src = readFileSync("app/api/admin/shop/products/route.ts", "utf8");
  it("refuses a kind from another section, and files the classification from the kind", () => {
    expect(src).toContain("SHOP_KINDS[p.kind].category !== p.category");
    expect(src).toContain("classification: p.kind ? SHOP_KINDS[p.kind].classification : p.classification");
  });
});
