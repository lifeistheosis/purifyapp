import type { Metadata } from "next";

import { isTestWeb } from "@/lib/testWeb";

import { piecePath } from "./address";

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
