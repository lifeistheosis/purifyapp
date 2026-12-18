/**
 * What a product is, specifically, under its section (docs/plans/shop/what-it-is.md).
 *
 * His word, 2026-12-17: "this section should be the category, which is jewelry.
 * And the what it is should be the specific. In this scenario, it's bracelet."
 *
 * A kind lives in shop_products.kind. Each kind also names the old, broad
 * classification it files under, and choosing a kind sets that too: the store
 * apps in readers' hands show the classification by a translation key they
 * carry, and a value they do not know would print the key itself. So they keep
 * reading a value they know ("Jewelry"), and the website and the next store
 * build show the kind ("Bracelet").
 *
 * Sections not listed here (the icons, and the rest) keep today's list of
 * classifications, which already names the specific thing there.
 */

import type { ShopCategory, ShopClassification } from "./types";

type KindMeta = { label: string; category: ShopCategory; classification: ShopClassification };

export const SHOP_KINDS = {
  bracelet: { label: "Bracelet", category: "jewelry", classification: "jewelry" },
  ring: { label: "Ring", category: "jewelry", classification: "jewelry" },
  necklace: { label: "Necklace", category: "jewelry", classification: "jewelry" },
  pendant: { label: "Pendant", category: "jewelry", classification: "jewelry" },
  earrings: { label: "Earrings", category: "jewelry", classification: "jewelry" },

  hat: { label: "Hat", category: "apparel", classification: "apparel" },
  beanie: { label: "Beanie", category: "apparel", classification: "apparel" },
  shirt: { label: "Shirt", category: "apparel", classification: "apparel" },
  hoodie: { label: "Hoodie", category: "apparel", classification: "apparel" },
  patch: { label: "Patch", category: "apparel", classification: "apparel" },

  flag: { label: "Flag", category: "flags", classification: "flag" },
  banner: { label: "Banner", category: "flags", classification: "flag" },

  wall_cross: { label: "Wall cross", category: "crosses", classification: "home_decor" },
  hand_cross: { label: "Hand cross", category: "crosses", classification: "cross" },
  standing_cross: { label: "Standing cross", category: "crosses", classification: "home_decor" },
  neck_cross: { label: "Neck cross", category: "crosses", classification: "cross" },

  prayer_rope: { label: "Prayer rope", category: "prayer_ropes", classification: "prayer_rope" },
  prayer_beads: { label: "Prayer beads", category: "prayer_ropes", classification: "beaded" },
} as const satisfies Record<string, KindMeta>;

export type ShopKind = keyof typeof SHOP_KINDS;

export const SHOP_KIND_KEYS = Object.keys(SHOP_KINDS) as [ShopKind, ...ShopKind[]];

export function isShopKind(v: unknown): v is ShopKind {
  return typeof v === "string" && Object.prototype.hasOwnProperty.call(SHOP_KINDS, v);
}

/** The kinds of a section, in the list's order; empty for a section that keeps the classifications. */
export function kindsFor(category: string | null | undefined): ShopKind[] {
  return SHOP_KIND_KEYS.filter((k) => SHOP_KINDS[k].category === category);
}

/**
 * The translation key a reader's page shows for "what it is": the kind's where
 * the product has a known one, else the classification's, as before.
 */
export function whatItIsKey(p: { kind?: string | null; classification: string }): string {
  return isShopKind(p.kind) ? `shop.kind.${p.kind}` : `shop.classification.${p.classification}`;
}

/** The Jesus Prayer's lesson, where a prayer rope's page leads ("Learn how to pray it" in Prayers leads there too). */
export const PRAYER_ROPE_GUIDE = "/prayers/learning/jesus-prayer";

/**
 * A prayer rope (a chotki, a komboskini), by its classification, which the kind "Prayer rope" files under: its page
 * carries "How to pray with it" (2.1, suggestions round 1, item 4; his yes of 2026-12-18).
 */
export function isPrayerRope(p: { classification: string }): boolean {
  return p.classification === "prayer_rope";
}
