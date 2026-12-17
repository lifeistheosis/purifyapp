import { describe, expect, it } from "vitest";

import { noteParts, whatItIs } from "@/components/admin/shop/ProductFacts";

describe("the admin's product facts, minimal (docs/plans/shop/product-facts.md)", () => {
  it("says what it is once: the section and the kind", () => {
    expect(whatItIs({ category: "jewelry", classification: "jewelry", kind: "bracelet" })).toBe("Jewelry · Bracelet");
    expect(whatItIs({ category: "jewelry", classification: "jewelry", kind: null })).toBe("Jewelry");
    expect(whatItIs({ category: "saints", classification: "wooden" })).toBe("Saints · Wooden Icon");
  });
  it("folds the import's photo addresses behind their words, and keeps a lone address as a link", () => {
    const parts = noteParts(
      "Imported 2026-12-17 from https://www.temu.com/x.html\nPhotos copied into our storage from: https://a.test/1.jpg, https://a.test/2.jpg,\nhttps://a.test/3.jpg",
    );
    expect(parts).toEqual([
      { words: "Imported 2026-12-17 from", links: ["https://www.temu.com/x.html"] },
      { words: "Photos copied into our storage from:", links: ["https://a.test/1.jpg", "https://a.test/2.jpg", "https://a.test/3.jpg"] },
    ]);
  });
});
