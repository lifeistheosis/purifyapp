// The shop's made-up addresses answer "not found" for real (his note 39, 2026-12-24; docs/plans/v2.1/search-console.md,
// "Looked at again"). /shop/icons/<anything>, /shop/<anything> and /shop/category/<anything> answered 200 with "Icon not
// found" inside: to a search engine, pages. The pieces of every other kind already answered 404 themselves.
//
// The same on a built website, with the shop's real catalog: scripts/search-engine-walk.mjs.

import { existsSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";

const shop = vi.hoisted(() => ({ answers: true, pieces: {} as Record<string, unknown>, stores: {} as Record<string, unknown> }));

vi.mock("@/lib/platform/buildTarget", async (original) => ({ ...(await original<object>()), IS_STATIC_EXPORT: false }));
vi.mock("@/lib/shop/catalog", () => ({
  catalogAnswers: async () => shop.answers,
  getProduct: async (slug: string) => (shop.answers ? (shop.pieces[slug] ?? null) : null),
  getStore: async (slug: string) => (shop.answers ? (shop.stores[slug] ?? null) : null),
  listLiveStoreSlugs: async () => [],
  listPublishedProductIndex: async () => [],
  listPublishedProductSlugs: async () => [],
}));
vi.mock("@/lib/shop/answers.server", () => ({ shopSeed: async () => null }));
vi.mock("@/lib/shop/seo", () => ({ categoryIndexable: () => false, factsScript: () => "{}", pieceFacts: () => ({}), pieceMetadata: () => ({}), shopPublicRobots: () => undefined }));
vi.mock("@/components/shop/ProductDetailClient", () => ({ ProductDetailClient: () => null }));
vi.mock("@/components/shop/StoreClient", () => ({ StoreClient: () => null }));
vi.mock("@/components/shop/CategoryClient", () => ({ CategoryClient: () => null }));

import CategoryPage from "@/app/(app)/shop/category/[category]/page";
import PiecePage from "@/app/(app)/shop/icons/[slug]/page";
import StorePage from "@/app/(app)/shop/[store]/page";

/** What Next.js reads as a 404 from a page. */
const NOT_FOUND = { digest: "NEXT_HTTP_ERROR_FALLBACK;404" };
const icon = (slug: string) => PiecePage({ params: Promise.resolve({ slug }), searchParams: Promise.resolve({}) });
const store = (slug: string) => StorePage({ params: Promise.resolve({ store: slug }) });
const kind = (category: string) => CategoryPage({ params: Promise.resolve({ category }) });

describe("an address of the shop that names nothing (his note 39)", () => {
  beforeEach(() => {
    shop.answers = true;
    shop.pieces = { "virgin-of-vladimir-icon": { slug: "virgin-of-vladimir-icon", category: "theotokos" } };
    shop.stores = { eikon: { slug: "eikon" } };
  });

  it("is a true 404: no such icon, no such store, no such kind", async () => {
    await expect(icon("zzz-none")).rejects.toMatchObject(NOT_FOUND);
    await expect(store("zzz-none")).rejects.toMatchObject(NOT_FOUND);
    await expect(kind("zzz-none")).rejects.toMatchObject(NOT_FOUND);
  });

  it("leaves what the shop has where it is", async () => {
    await expect(icon("virgin-of-vladimir-icon")).resolves.toBeTruthy();
    await expect(store("eikon")).resolves.toBeTruthy();
    await expect(kind("all")).resolves.toBeTruthy();
    await expect(kind("theotokos")).resolves.toBeTruthy();
  });

  it("never says a piece is gone because the database did not answer", async () => {
    shop.answers = false;
    await expect(icon("virgin-of-vladimir-icon")).resolves.toBeTruthy();
    await expect(store("eikon")).resolves.toBeTruthy();
  });

  it("has no outline before those pages: one that streams first fixes the answer at 200", () => {
    for (const dir of ["app/(app)", "app/(app)/shop", "app/(app)/shop/[store]", "app/(app)/shop/icons", "app/(app)/shop/icons/[slug]", "app/(app)/shop/category"]) {
      expect(existsSync(join(process.cwd(), dir, "loading.tsx")), dir).toBe(false);
    }
  });
});
