import "server-only";

import { unstable_cache } from "next/cache";

import { eventBySlug } from "@/lib/history/events";
import { IS_STATIC_EXPORT } from "@/lib/platform/buildTarget";
import { getSaint } from "@/lib/saints/saints";
import { categoryCounts, getProduct, getStore, listLiveStores, listProducts, relatedProducts } from "@/lib/shop/catalog";
import { flatShippingCents } from "@/lib/shop/checkout";
import { checkoutEnabled, shopEnabled } from "@/lib/shop/flags";
import type { ShopSeed } from "@/lib/shop/seed";
import { promotionsOf, readShopSettings } from "@/lib/shop/settings";
import type {
  ShopCategory,
  ShopConfig,
  ShopHomeData,
  ShopProductDetail,
  ShopProductSubject,
  ShopSaintCard,
  ShopStoreData,
  ShopSubjectChip,
} from "@/lib/shop/types";

/**
 * What the shop's public pages are drawn from, answered in one place: the addresses under /api/shop/catalog/, which the
 * apps and every page ask, and (2026-12-24) the website's own pages, which carry the answer with them.
 *
 * WHY THE PAGES CARRY IT. Each shop page was a shell that asked for its piece once it was open. Google reads such a page
 * through its own browser, but our robots.txt shuts /api/ to it, so in place of every piece it met "We couldn't reach the
 * shop. Check your connection and try again." (found in the lists of his Search Console, docs/plans/v2.1/
 * search-console.md, "The lists inside the rows"). With the answer in it the page is whole for a search engine, and for a
 * reader it opens on the piece and not on its outline. It is asked again behind, as it always was, so a price or a stock
 * changed since is put right at once; and the price that is charged is worked out again at checkout, never from a page.
 *
 * In the apps nothing changes: their pages are built once and carried whole, so a price there would be old by the next
 * day. They ask, as before.
 */

/** Subject chip resolved into Purify's own content, server-side, so the shop
 *  client never has to bundle the saints/history registries. */
function subjectChip(s: ShopProductSubject): ShopSubjectChip {
  if (s.subject_type === "saint") {
    const saint = getSaint(s.subject_slug);
    if (saint) return { label: saint.name, href: `/saints/${saint.slug}` };
  }
  if (s.subject_type === "event") {
    const event = eventBySlug(s.subject_slug);
    if (event)
      return {
        label: event.shortTitle ?? event.title,
        href: `/history/${event.slug}`,
      };
  }
  const fallback: Record<ShopProductSubject["subject_type"], string> = {
    saint: s.subject_slug.replace(/-/g, " "),
    christ: "Christ",
    theotokos: "The Theotokos",
    feast: s.subject_slug.replace(/-/g, " "),
    event: s.subject_slug.replace(/-/g, " "),
    council: s.subject_slug.replace(/-/g, " "),
  };
  return { label: fallback[s.subject_type], href: null };
}

export async function homeAnswer(): Promise<ShopHomeData> {
  const [featured, readyToShip, recent, stores, categories] = await Promise.all([
    listProducts({ limit: 8 }),
    listProducts({ inventory: "ready_to_ship", limit: 8 }),
    listProducts({ limit: 12 }),
    listLiveStores(),
    categoryCounts(),
  ]);
  return { featured, readyToShip, recent, stores, eikon: stores[0] ?? null, categories };
}

/** A piece with its related ones, what it shows and its store's policies; null where there is none to show. */
export async function pieceAnswer(slug: string): Promise<ShopProductDetail | null> {
  const product = await getProduct(slug);
  if (!product) return null;
  const [related, store] = await Promise.all([relatedProducts(product), getStore(product.store.slug)]);
  const saintSubject = product.subjects.find((s) => s.subject_type === "saint");
  const resolved = saintSubject ? getSaint(saintSubject.subject_slug) : null;
  const saint: ShopSaintCard = resolved ? { name: resolved.name, slug: resolved.slug, shortBio: resolved.shortBio } : null;
  return {
    product,
    related,
    chips: product.subjects.map(subjectChip),
    saint,
    storeShippingMd: store?.shipping_policy_md ?? null,
    storeReturnMd: store?.return_policy_md ?? null,
  };
}

/** A live store with its pieces; null for one that is not live. */
export async function storeAnswer(slug: string): Promise<ShopStoreData | null> {
  const store = await getStore(slug);
  if (!store || store.status !== "live") return null;
  return { store, products: await listProducts({ storeSlug: slug, limit: 60 }) };
}

export async function configAnswer(): Promise<ShopConfig> {
  const { settings } = await readShopSettings();
  return {
    checkoutEnabled: checkoutEnabled(),
    flatShippingCents: flatShippingCents(),
    freeShippingThresholdCents: settings.freeShippingThresholdCents,
    showCartDemand: false,
    promotions: promotionsOf(settings) as ShopConfig["promotions"],
  };
}

// ── What a page carries ────────────────────────────────────────────────

/** How long an answer is kept for the pages: every visit is a page of its own on the website, and the shop changes at a person's pace. */
const KEEP_SECONDS = 60;

const kept = {
  home: unstable_cache(homeAnswer, ["shop-home"], { revalidate: KEEP_SECONDS }),
  piece: unstable_cache(pieceAnswer, ["shop-piece"], { revalidate: KEEP_SECONDS }),
  store: unstable_cache(storeAnswer, ["shop-store"], { revalidate: KEEP_SECONDS }),
  config: unstable_cache(configAnswer, ["shop-config"], { revalidate: KEEP_SECONDS }),
  products: unstable_cache((category: ShopCategory | null) => listProducts({ category: category ?? undefined, limit: 60 }), ["shop-products"], {
    revalidate: KEEP_SECONDS,
  }),
};

type Page = { page: "home" } | { page: "piece"; slug: string } | { page: "store"; slug: string } | { page: "category"; category: string };

/**
 * The answers a page would ask for, for it to carry. Nothing in the apps' export, and nothing where the shop is shut; and
 * nothing when the catalogue cannot be read just now, so the page still opens and asks for itself, as it did.
 */
export async function shopSeed(of: Page): Promise<ShopSeed> {
  if (IS_STATIC_EXPORT || !shopEnabled()) return {};
  try {
    if (of.page === "home") {
      const [home, config, catalogue] = await Promise.all([kept.home(), kept.config(), kept.products(null)]);
      return { home, config, catalogue };
    }
    if (of.page === "piece") {
      const [piece, config, catalogue] = await Promise.all([kept.piece(of.slug), kept.config(), kept.products(null)]);
      return piece ? { piece, config, catalogue } : {};
    }
    if (of.page === "store") {
      const store = await kept.store(of.slug);
      return store ? { store } : {};
    }
    const [home, products] = await Promise.all([kept.home(), kept.products(of.category === "all" ? null : (of.category as ShopCategory))]);
    return { home, category: { name: of.category, products } };
  } catch (e) {
    console.warn(`[shop] this page opens without its answer: ${(e as Error).message}`);
    return {};
  }
}
