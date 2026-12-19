import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

const testWeb = vi.hoisted(() => ({ on: false }));
vi.mock("@/lib/testWeb", () => ({ isTestWeb: () => testWeb.on }));

import { categoryIndexable, shopPublicRobots, shopSitemapPaths } from "../seo";

// What of the shop a search engine may list (2026-12-19; Ven's Search Console showed every shop page kept out of
// Google, the shop layout's noindex never lifted at launch). The layout stays noindex, so a page made later is kept
// out unless it says otherwise; the public pages say so.

const SHOP = path.join(process.cwd(), "app/(app)/shop");
const PUBLIC = new Set(["page.tsx", "policies/page.tsx", "category/[category]/page.tsx", "[store]/page.tsx", "icons/[slug]/page.tsx"]);

function pages(dir: string, rel = ""): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    const r = rel ? `${rel}/${name}` : name;
    if (statSync(full).isDirectory()) return pages(full, r);
    return name === "page.tsx" ? [r] : [];
  });
}

describe("the shop's pages and search engines", () => {
  const all = pages(SHOP);

  it("keeps the shop layout noindex, so a new shop page is kept out until it says otherwise", () => {
    const layout = readFileSync(path.join(SHOP, "layout.tsx"), "utf8");
    expect(layout).toContain("robots: { index: false, follow: false }");
  });

  it("lists the home, the policies, the categories, a live store and each piece, and nothing else", () => {
    for (const p of PUBLIC) expect(all, p).toContain(p);
    for (const p of all) {
      const src = readFileSync(path.join(SHOP, p), "utf8");
      if (PUBLIC.has(p)) expect(src, p).toContain("robots: shopPublicRobots()");
      // The cart, checkout, orders, messages, requests, selling, the seller's screens, the ambassador's page, support
      // and the apps' detail routes keep the layout's noindex.
      else expect(src, p).not.toMatch(/shopPublicRobots|index:\s*true/);
    }
    expect(all.filter((p) => !PUBLIC.has(p)).length).toBeGreaterThan(20);
  });

  it("lists a category only while a piece is published in it", () => {
    const src = readFileSync(path.join(SHOP, "category/[category]/page.tsx"), "utf8");
    expect(src).toContain("categoryIndexable(category, await listPublishedProductIndex())");
    const pieces = [{ slug: "wall-cross", category: "crosses" }];
    expect(categoryIndexable("crosses", pieces)).toBe(true);
    expect(categoryIndexable("books", pieces)).toBe(false);
    expect(categoryIndexable("all", pieces)).toBe(true);
    expect(categoryIndexable("all", [])).toBe(false);
  });
});

describe("shopPublicRobots", () => {
  afterEach(() => {
    testWeb.on = false;
  });

  it("lets the main web's public pages be listed", () => {
    expect(shopPublicRobots()).toEqual({ index: true, follow: true });
  });

  it("never lets the test web be listed", () => {
    testWeb.on = true;
    expect(shopPublicRobots()).toEqual({ index: false, follow: false });
  });
});

describe("the shop in the sitemap", () => {
  it("names the home, the policies, the categories with pieces, the live stores and every published piece", () => {
    const paths = shopSitemapPaths({
      pieces: [
        { slug: "christ-flag-greek", category: "flags" },
        { slug: "three-beam-byzantine-wall-cross", category: "crosses" },
      ],
      stores: ["eikon"],
      categories: ["christ", "crosses", "flags", "books"],
    });
    expect(paths).toEqual([
      "/shop",
      "/shop/policies",
      "/shop/category/all",
      "/shop/category/crosses",
      "/shop/category/flags",
      "/shop/eikon",
      "/shop/icons/christ-flag-greek",
      "/shop/icons/three-beam-byzantine-wall-cross",
    ]);
  });

  it("names only the home and the policies when the catalog cannot be read", () => {
    expect(shopSitemapPaths({ pieces: [], stores: [], categories: ["crosses"] })).toEqual(["/shop", "/shop/policies"]);
  });

  it("is read by the sitemap while the shop is open", () => {
    const src = readFileSync(path.join(process.cwd(), "app/sitemap.ts"), "utf8");
    expect(src).toMatch(/if \(shopEnabled\(\)\) \{[\s\S]*?shopSitemapPaths\(\{ pieces, stores, categories: Object\.keys\(CATEGORY_LABELS\) \}\)/);
  });
});
