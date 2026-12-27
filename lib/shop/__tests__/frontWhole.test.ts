// The shop's front page keeps its promise however the shop grows (docs/plans/shop/front-page.md, "A larger shop"): every
// piece for sale stands on it once, or its kind says "See all". It counted its kinds in the home's short lists (eight,
// eight and twelve pieces) and not in the catalogue, so past about twelve pieces some were on no part of the page and
// nothing said so (round 1's checker, docs/plans/v2.1/desktop/round-1.md, List 1, 4). The real page is drawn here.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ShopHomeClient } from "@/components/shop/ShopHomeClient";
import { ShopSeedProvider } from "@/lib/shop/seed";
import type { ShopHomeData, ShopProductFull } from "@/lib/shop/types";

const KIND_CATEGORY = { icons: "saints", crosses: "crosses", prayer: "prayer_ropes", accessories: "apparel", flags: "flags", home: "home_decor", books: "books" } as const;
type Kind = keyof typeof KIND_CATEGORY;

/** A shop of made-up pieces: how many of each kind, and the kinds with none left. The first is the newest. */
function shopOf(counts: Partial<Record<Kind, number>>, gone: Kind[] = []): ShopProductFull[] {
  const kinds = Object.keys(counts) as Kind[];
  const most = Math.max(...Object.values(counts));
  // Turn by turn, as a shop grows: no kind is all new or all old.
  const order = Array.from({ length: most }, (_, i) => kinds.filter((k) => i < counts[k]!).map((k) => ({ k, i }))).flat();
  return order.map(
    ({ k, i }, at) =>
      ({
        id: `${k}-${i + 1}`,
        slug: `${k}-${i + 1}`,
        title: `${k} ${i + 1}`,
        subtitle: null,
        category: KIND_CATEGORY[k],
        classification: k === "icons" ? "printed_icon" : "other",
        inventory_status: gone.includes(k) ? "out_of_stock" : "ready_to_ship",
        quantity_available: null,
        price_cents: 1000,
        currency: "usd",
        created_at: new Date(Date.UTC(2026, 10, 1) - at * 86_400_000).toISOString(),
        media: [{ id: `m-${k}-${i}`, media_url: `/shop/${k}-${i + 1}.webp`, alt_text: "", is_primary: true, sort_order: 0 }],
        subjects: [],
        variants: [],
        store: { slug: "eikon", public_name: "EIKON" },
      }) as unknown as ShopProductFull,
  );
}

/** The home's answer, cut as the server cuts it (homeAnswer, lib/shop/answers.server.ts). */
function homeOf(all: ShopProductFull[]): ShopHomeData {
  return {
    featured: all.slice(0, 8),
    readyToShip: all.filter((p) => p.inventory_status === "ready_to_ship").slice(0, 8),
    recent: all.slice(0, 12),
    stores: [],
    eikon: null,
    categories: {},
  } as unknown as ShopHomeData;
}

function front(all: ShopProductFull[]) {
  const html = renderToStaticMarkup(
    createElement(ShopSeedProvider, { seed: { home: homeOf(all), catalogue: all } } as Parameters<typeof ShopSeedProvider>[0], createElement(ShopHomeClient)),
  );
  const kind = (id: Kind) => new RegExp(`<section[^>]*(?:id|aria-labelledby)="shop-${id}[^"]*".*?</section>`, "s").exec(html)?.[0] ?? null;
  return { html, kind, pieces: (part: string) => [...part.matchAll(/data-carry="([^"]+)"/g)].map((m) => m[1]) };
}

const SHOPS: [name: string, all: ShopProductFull[]][] = [
  ["13 pieces, a kind of five and a kind of one", shopOf({ icons: 4, crosses: 5, prayer: 3, flags: 1 })],
  ["17 pieces", shopOf({ icons: 6, crosses: 5, prayer: 3, accessories: 2, flags: 1 })],
  ["40 pieces", shopOf({ icons: 14, crosses: 9, prayer: 6, accessories: 5, flags: 4, books: 1, home: 1 })],
  ["17 pieces, a kind of five all sold out", shopOf({ icons: 6, crosses: 5, prayer: 3, accessories: 2, flags: 1 }, ["crosses"])],
];

describe("the shop's front, however many pieces are for sale", () => {
  it.each(SHOPS)("%s: every piece for sale stands on it, or its kind says See all", (_, all) => {
    const { html, kind, pieces } = front(all);
    const missing = all.filter((p) => p.inventory_status !== "out_of_stock" && !pieces(html).some((c) => c.endsWith(p.slug)));
    for (const p of missing) {
      const id = (Object.keys(KIND_CATEGORY) as Kind[]).find((k) => KIND_CATEGORY[k] === p.category)!;
      expect(kind(id), `${p.slug} is not on the front, and its kind is not either`).not.toBeNull();
      expect(kind(id), `${p.slug} is not on the front, and ${id} has no way to it`).toContain(`href="/shop/category/${p.category}"`);
    }
  });

  it.each(SHOPS)("%s: a kind shows four at most, and says See all only when it has more", (_, all) => {
    const { html, kind, pieces } = front(all);
    for (const id of Object.keys(KIND_CATEGORY) as Kind[]) {
      const part = kind(id);
      if (!part) continue;
      const shown = pieces(part);
      expect(shown.length).toBeLessThanOrEqual(4);
      const absent = all.filter((p) => p.category === KIND_CATEGORY[id] && p.inventory_status !== "out_of_stock" && !pieces(html).some((c) => c.endsWith(p.slug)));
      expect(part.includes('href="/shop/category/'), `${id}: ${absent.length} not on the page`).toBe(absent.length > 0);
    }
  });

  it("a kind with nothing left for sale does not stand on it", () => {
    expect(front(SHOPS[3][1]).kind("crosses")).toBeNull();
    expect(front(SHOPS[1][1]).kind("crosses")).not.toBeNull();
  });
});
