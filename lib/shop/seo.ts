import type { Metadata } from "next";

import { isTestWeb } from "@/lib/testWeb";

import { SITE_URL } from "@/lib/site";

import { piecePath } from "./address";
import { CATEGORY_LABELS } from "./format";
import type { ShopInventoryStatus, ShopProductFull } from "./types";

/**
 * What of the shop a search engine may list (2026-12-19; Ven's Search Console showed every shop page kept out of
 * Google, the shop layout's noindex never lifted when the store went public).
 *
 * THE SHOP LAYOUT STAYS NOINDEX, ON PURPOSE. A page under /shop is kept out unless it says otherwise, so a page made
 * later (a buyer's orders, a seller's screen, a form) is never listed by mistake. The public pages say otherwise
 * with shopPublicRobots(): the shop's home, the policies, a category with pieces in it, a live store, and each
 * published piece. lib/shop/__tests__/shopSeo.test.ts holds every page under app/(app)/shop to one of the two.
 *
 * The test web is never listed (lib/testWeb/rules.ts), so there the public pages stay noindex too.
 */
export function shopPublicRobots(): NonNullable<Metadata["robots"]> {
  return isTestWeb() ? { index: false, follow: false } : { index: true, follow: true };
}

/**
 * A piece's head, on its page at any address: its title and words, and, at its own address only, leave to be listed
 * (an old address forwards; lib/shop/address.ts). No price in the title: the head is written at build on the
 * website, and a price there would go stale the moment it changes in the admin.
 */
export function pieceMetadata(piece: { title: string; subtitle?: string | null }, ownAddress: boolean): Metadata {
  return {
    title: `${piece.title} | EIKON`,
    description: piece.subtitle ?? undefined,
    ...(ownAddress ? { robots: shopPublicRobots() } : {}),
  };
}

/**
 * A piece's stock in the words search engines know. A special order is bought today and ordered in for the buyer, which
 * is a back order and never "in stock".
 */
const AVAILABILITY: Record<ShopInventoryStatus, string> = {
  ready_to_ship: "https://schema.org/InStock",
  special_order: "https://schema.org/BackOrder",
  coming_soon: "https://schema.org/OutOfStock",
  out_of_stock: "https://schema.org/OutOfStock",
};

/** A listing's words without its marks, for a machine to read. */
const plain = (md: string) =>
  md
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^\s{0,3}(#{1,6}|>|[-*+]|\d+\.)\s+/gm, "")
    .replace(/[*_`]+/g, "")
    .replace(/\s+/g, " ")
    .trim();

/**
 * A piece as a search engine reads it: what it is, its pictures, its price and whether it can be had (2026-12-24;
 * schema.org's Product). Every word and figure is on the page itself. Two things are left out on purpose: its reviews,
 * because the admin can enter one by hand and Google is told only of buyers' own; and shipping and returns, which the
 * policies page says in full.
 */
export function pieceFacts(piece: ShopProductFull): Record<string, unknown> {
  const url = `${SITE_URL}${piecePath(piece)}`;
  const types = piece.variants ?? [];
  const prices = types.length ? types.map((v) => v.price_cents ?? piece.price_cents) : [piece.price_cents];
  const stock = types.length ? types.map((v) => v.inventory_status) : [piece.inventory_status];
  // Of several types, the best any of them can be had: the page itself says each one's.
  const best = (["ready_to_ship", "special_order", "coming_soon", "out_of_stock"] as const).find((s) => stock.includes(s)) ?? piece.inventory_status;
  const money = (cents: number) => (cents / 100).toFixed(2);
  const low = Math.min(...prices);
  const high = Math.max(...prices);
  const pictures = piece.media.map((m) => new URL(m.media_url, SITE_URL).href);
  const words = [piece.subtitle, piece.description_md].map((w) => plain(w ?? "").replace(/\.$/, "")).filter(Boolean).join(". ");
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: piece.title,
    ...(words ? { description: words.slice(0, 5000) } : {}),
    ...(pictures.length ? { image: pictures.slice(0, 8) } : {}),
    sku: piece.slug,
    brand: { "@type": "Brand", name: piece.store.public_name },
    category: CATEGORY_LABELS[piece.category] ?? piece.category,
    ...(piece.materials ? { material: piece.materials } : {}),
    offers: {
      ...(low === high ? { "@type": "Offer", price: money(low) } : { "@type": "AggregateOffer", lowPrice: money(low), highPrice: money(high), offerCount: types.length }),
      priceCurrency: piece.currency.toUpperCase(),
      availability: AVAILABILITY[best],
      itemCondition: "https://schema.org/NewCondition",
      url,
    },
  };
}

/** Facts written into a page's script: a listing's words are a seller's, so nothing in them can end the script. */
export const factsScript = (facts: unknown): string => JSON.stringify(facts).replace(/</g, "\\u003c");

/** A published piece as the sitemap and a category page's head read it. */
export type IndexedPiece = { slug: string; category: string | null };

/**
 * Whether a category page is worth a search engine's time: one with nothing in it is a thin page, kept out until a
 * piece is published in it. "all" is worth it while anything is published.
 */
export function categoryIndexable(category: string, pieces: readonly IndexedPiece[]): boolean {
  return category === "all" ? pieces.length > 0 : pieces.some((p) => p.category === category);
}

/**
 * The shop's public addresses for the sitemap, in the order a reader meets them: the home, the policies, each
 * category with pieces in it (in the shop's own order), each live store, then each published piece. Pure.
 */
export function shopSitemapPaths(input: {
  pieces: readonly IndexedPiece[];
  stores: readonly string[];
  categories: readonly string[];
}): string[] {
  const categories = ["all", ...input.categories].filter((c) => categoryIndexable(c, input.pieces));
  return [
    "/shop",
    "/shop/policies",
    ...categories.map((c) => `/shop/category/${c}`),
    ...input.stores.map((s) => `/shop/${s}`),
    // Each at its own address, never an old one (lib/shop/address.ts).
    ...input.pieces.map((p) => piecePath(p)),
  ];
}
