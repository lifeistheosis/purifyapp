import fs from "node:fs";
import path from "node:path";

import { describe, expect, it, vi } from "vitest";

import { factsScript, pieceFacts } from "@/lib/shop/seo";
import type { ShopProductFull, ShopProductVariant } from "@/lib/shop/types";

// The shop, as Google meets it (2026-12-24, found in his Search Console's lists). Every shop page asked for its piece once
// it was open, from an address our robots.txt shuts to Google, so in place of each piece Google read "We couldn't reach the
// shop. Check your connection and try again." What he would notice if this broke: a shop nobody ever finds in a search.
const ROOT = process.cwd();
const read = (f: string) => fs.readFileSync(path.join(ROOT, f), "utf8");

const PIECE = {
  id: "p1",
  slug: "virgin-of-vladimir-icon-with-engraved-frame",
  title: "Virgin of Vladimir Icon",
  subtitle: "With a carved frame",
  description_md: "## About it\n\nA **silver** icon, [read more](/saints).\n\n- hand carved\n- blessed",
  price_cents: 2999,
  currency: "usd",
  category: "theotokos",
  inventory_status: "special_order",
  quantity_available: null,
  materials: "Wood",
  media: [{ id: "m1", media_url: "https://img.example/a.webp", alt_text: "", sort_order: 0, is_primary: true }],
  subjects: [],
  store: { slug: "eikon", public_name: "EIKON", ownership_disclosure: null },
  review_count: 4,
  rating_total: 20,
  variants: [],
} as unknown as ShopProductFull;

describe("a piece's facts for a search engine", () => {
  it("says what it is, what it costs and whether it can be had, at its own address", () => {
    const f = pieceFacts(PIECE) as Record<string, unknown> & { offers: Record<string, unknown> };
    expect(f["@type"]).toBe("Product");
    expect(f.name).toBe("Virgin of Vladimir Icon");
    expect(f.description).toBe("With a carved frame. About it A silver icon, read more. hand carved blessed");
    expect(f.image).toEqual(["https://img.example/a.webp"]);
    expect(f.brand).toEqual({ "@type": "Brand", name: "EIKON" });
    // Ordered in for the buyer: a back order, never "in stock".
    expect(f.offers).toMatchObject({ "@type": "Offer", price: "29.99", priceCurrency: "USD", availability: "https://schema.org/BackOrder" });
    expect(String(f.offers.url)).toMatch(/^https:\/\/[^/]+\/shop\/icons\/[a-z0-9-]+$/);
  });

  it("gives the range of a piece of several types, and the best any of them can be had", () => {
    const type = (price_cents: number | null, inventory_status: string) => ({ id: String(price_cents), options: {}, label: "", price_cents, inventory_status }) as unknown as ShopProductVariant;
    const f = pieceFacts({ ...PIECE, variants: [type(null, "out_of_stock"), type(4500, "ready_to_ship")] }) as { offers: Record<string, unknown> };
    expect(f.offers).toMatchObject({ "@type": "AggregateOffer", lowPrice: "29.99", highPrice: "45.00", offerCount: 2, availability: "https://schema.org/InStock" });
  });

  it("tells it of no reviews, which the admin can enter by hand", () => {
    expect(JSON.stringify(pieceFacts(PIECE))).not.toMatch(/rating|review/i);
  });

  it("cannot be ended by a seller's words", () => {
    const text = factsScript(pieceFacts({ ...PIECE, title: "</script><script>alert(1)</script>" }));
    expect(text).not.toContain("<");
    expect(JSON.parse(text).name).toBe("</script><script>alert(1)</script>");
  });
});

describe("the shop's pages on the website", () => {
  const PAGES: [string, string, string][] = [
    ["app/(app)/shop/page.tsx", 'shopSeed({ page: "home" })', "ShopHomeClient"],
    ["app/(app)/shop/category/[category]/page.tsx", 'shopSeed({ page: "category", category })', "CategoryClient"],
    ["app/(app)/shop/[store]/page.tsx", 'shopSeed({ page: "store", slug })', "StoreClient"],
    ["app/(app)/shop/icons/[slug]/page.tsx", 'shopSeed({ page: "piece", slug })', "ProductDetailClient"],
    ["app/(app)/shop/[store]/[piece]/page.tsx", 'shopSeed({ page: "piece", slug })', "ProductDetailClient"],
  ];

  it.each(PAGES)("%s carries its answer, and its screen looks there first", (page, seed, screen) => {
    expect(read(page)).toContain(`<ShopSeedProvider seed={await ${seed}}>`);
    const code = read(`components/shop/${screen}.tsx`);
    expect(code).toContain("const seed = useShopSeed();");
    expect(code).toMatch(/seed\.(home|category|store)|pieceOf\(seed, slug\)/);
  });

  it("write a piece's facts on both of a piece's pages", () => {
    for (const page of [PAGES[3][0], PAGES[4][0]]) expect(read(page)).toMatch(/!IS_STATIC_EXPORT && \(\s*<script type="application\/ld\+json"[^\n]*factsScript\(pieceFacts\(product\)\)/);
  });

  it("answer as the addresses the apps ask do, from one place", () => {
    for (const [route, answer] of [["home", "homeAnswer()"], ["config", "configAnswer()"], ["product/[slug]", "pieceAnswer(slug)"], ["store/[slug]", "storeAnswer(slug)"]]) {
      expect(read(`app/api/shop/catalog/${route}/route.ts`), route).toContain(`await ${answer}`);
    }
  });
});

describe("what a page carries", () => {
  const catalog = vi.hoisted(() => ({
    listProducts: vi.fn(async () => [{ slug: "a" }]),
    listLiveStores: vi.fn(async () => [{ slug: "eikon", status: "live" }]),
    categoryCounts: vi.fn(async () => ({ theotokos: 1 })),
    getProduct: vi.fn(async (slug: string) => (slug === "a" ? { slug: "a", store: { slug: "eikon" }, subjects: [] } : null)),
    getStore: vi.fn(async (slug: string) => (slug === "eikon" ? { slug, status: "live" } : { slug, status: "draft" })),
    relatedProducts: vi.fn(async () => []),
  }));
  const build = vi.hoisted(() => ({ IS_STATIC_EXPORT: false }));
  vi.mock("next/cache", () => ({ unstable_cache: (f: unknown) => f }));
  vi.mock("@/lib/shop/catalog", () => catalog);
  vi.mock("@/lib/shop/flags", () => ({ shopEnabled: () => true, checkoutEnabled: () => true }));
  vi.mock("@/lib/shop/settings", () => ({ readShopSettings: async () => ({ settings: { freeShippingThresholdCents: 5000 } }), promotionsOf: () => null }));
  vi.mock("@/lib/shop/checkout", () => ({ flatShippingCents: () => 499 }));
  vi.mock("@/lib/platform/buildTarget", () => build);

  it("is everything its screen would ask for", async () => {
    const { shopSeed } = await import("@/lib/shop/answers.server");
    expect(Object.keys(await shopSeed({ page: "home" })).sort()).toEqual(["catalogue", "config", "home"]);
    expect(Object.keys(await shopSeed({ page: "piece", slug: "a" })).sort()).toEqual(["catalogue", "config", "piece"]);
    expect(Object.keys(await shopSeed({ page: "category", category: "all" })).sort()).toEqual(["category", "home"]);
    expect((await shopSeed({ page: "store", slug: "eikon" })).store?.store.slug).toBe("eikon");
  });

  it("is nothing for a piece that is gone or a store that is not open yet, nor when the catalogue cannot be read", async () => {
    const { shopSeed } = await import("@/lib/shop/answers.server");
    expect(await shopSeed({ page: "piece", slug: "gone" })).toEqual({});
    expect(await shopSeed({ page: "store", slug: "a-draft" })).toEqual({});
    catalog.listProducts.mockRejectedValueOnce(new Error("down"));
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(await shopSeed({ page: "home" })).toEqual({});
  });

  it("is nothing in the apps, whose pages are built once and would carry an old price", async () => {
    vi.resetModules();
    build.IS_STATIC_EXPORT = true;
    const { shopSeed } = await import("@/lib/shop/answers.server");
    expect(await shopSeed({ page: "home" })).toEqual({});
    build.IS_STATIC_EXPORT = false;
  });
});
