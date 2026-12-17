/**
 * The shop's variants: one product in several types (his word, 2026-12-15: "variants is going to be a same product
 * but different type. (i.e colors, size, laminated etc)"; docs/plans/v2.1/shop-variants.md). Each type is one value
 * of each of the product's choices, with its own price, stock, picture and SKU. These read a product as the catalog
 * gives it; the server prices a type itself at checkout, never from these.
 */
import type { ShopInventoryStatus, ShopProductFull, ShopProductMedia, ShopProductVariant } from "./types";

type WithTypes = Pick<ShopProductFull, "options" | "variants" | "media" | "price_cents" | "inventory_status" | "quantity_available">;

/** The product's types in their order. */
export function typesOf(p: Pick<ShopProductFull, "variants">): ShopProductVariant[] {
  return [...(p.variants ?? [])].sort((a, b) => a.position - b.position);
}

/** Whether a product comes in types: it has choices, and its types were read (lib/shop/catalog.ts, withTypes). */
export function hasTypes(p: Pick<ShopProductFull, "variants" | "options">): boolean {
  return (p.options?.length ?? 0) > 0 && typesOf(p).length > 0;
}

/**
 * A product that has choices but whose types are not in hand (their read failed, or none is on): never sold
 * without its type, so checkout refuses it (lib/shop/checkout.ts).
 */
export function typesMissing(p: Pick<ShopProductFull, "variants" | "options">): boolean {
  return (p.options?.length ?? 0) > 0 && typesOf(p).length === 0;
}

/** A type's full name after its product's ("Christ Flag · Greek · 60 x 90 cm"): Stripe's line, the cart's line. */
export function typedTitle(title: string, v: Pick<ShopProductVariant, "label"> | null | undefined): string {
  return v ? `${title} · ${v.label}` : title;
}

/** The main type: the one marked so, or the first. */
export function mainType(p: Pick<ShopProductFull, "variants">): ShopProductVariant | null {
  const all = typesOf(p);
  return all.find((v) => v.is_default) ?? all[0] ?? null;
}

/** A type by its id, or the main type. */
export function typeById(p: Pick<ShopProductFull, "variants">, id: string | null | undefined): ShopProductVariant | null {
  return (id ? typesOf(p).find((v) => v.id === id) : null) ?? mainType(p);
}

/**
 * The type to show once a value is chosen: the one with that value and the other choices as they were, else the
 * first with that value (a mix that is not sold moves the other choices to one that is).
 */
export function pick(p: Pick<ShopProductFull, "variants" | "options">, from: ShopProductVariant, name: string, value: string): ShopProductVariant {
  const want = { ...from.options, [name]: value };
  const all = typesOf(p);
  const same = all.find((v) => (p.options ?? []).every((o) => v.options[o.name] === want[o.name]));
  return same ?? all.find((v) => v.options[name] === value) ?? from;
}

/**
 * A photo's style as kept (shop_product_media.option_value): the values of the product's choices it shows, each a
 * non-empty name and value ({"Style": "Silver"}); anything else reads as none, the photo for every type.
 */
export function photoStyle(raw: unknown): Record<string, string> | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const entries = Object.entries(raw as Record<string, unknown>).filter(
    (e): e is [string, string] => e[0].trim() !== "" && typeof e[1] === "string" && e[1].trim() !== "",
  );
  return entries.length > 0 && entries.length === Object.keys(raw).length ? Object.fromEntries(entries) : null;
}

/** Whether a photo given to a style shows that type: every value it names is the type's. A photo with none fits none. */
function fitsStyle(m: ShopProductMedia, v: ShopProductVariant): boolean {
  const style = photoStyle(m.option_value);
  return style != null && Object.entries(style).every(([name, value]) => v.options[name] === value);
}

/**
 * A type's picture: one of the product's own photos, the one picked for it, or else the first photo given to its
 * style (his word, 2026-12-17: "allow me to assign certain photo to a certain style").
 */
export function pictureOf(p: Pick<ShopProductFull, "media">, v: ShopProductVariant | null): ShopProductMedia | null {
  if (!v) return null;
  const picked = v.media_id ? p.media.find((m) => m.id === v.media_id) ?? null : null;
  return picked ?? p.media.find((m) => fitsStyle(m, v)) ?? null;
}

/**
 * The photos the product page shows for the chosen type: those given to its style and those given to none, in his
 * order, its own picture first. Every photo, as before, where no photo is given to a style, or where none would show.
 */
export function photosFor(p: Pick<ShopProductFull, "media">, v: ShopProductVariant | null): ShopProductMedia[] {
  if (!v || !p.media.some((m) => photoStyle(m.option_value))) return p.media;
  const shown = p.media.filter((m) => !photoStyle(m.option_value) || fitsStyle(m, v));
  if (shown.length === 0) return p.media;
  const own = pictureOf(p, v);
  return own && shown.includes(own) ? [own, ...shown.filter((m) => m !== own)] : own ? [own, ...shown] : shown;
}

/**
 * Each value of a choice with its picture (the first type with that value), where every value has one and they
 * differ; else null, and the values are shown in words.
 */
export function valuePictures(p: WithTypes, name: string): Map<string, ShopProductMedia> | null {
  const option = (p.options ?? []).find((o) => o.name === name);
  if (!option) return null;
  const out = new Map<string, ShopProductMedia>();
  for (const value of option.values) {
    const first = typesOf(p).find((v) => v.options[name] === value) ?? null;
    const pic = pictureOf(p, first);
    if (!pic) return null;
    out.set(value, pic);
  }
  return new Set([...out.values()].map((m) => m.id)).size === out.size ? out : null;
}

/** Whether any type with this value (and the other choices as they are) can be bought. */
export function valueOpen(p: WithTypes, from: ShopProductVariant, name: string, value: string): boolean {
  const v = pick(p, from, name, value);
  return v.options[name] === value && v.inventory_status !== "out_of_stock";
}

/** What the page shows for the chosen type: its price, its stock, its picture. */
export function shownFor(p: WithTypes, v: ShopProductVariant | null): {
  priceCents: number;
  inventoryStatus: ShopInventoryStatus;
  quantityAvailable: number | null;
  picture: ShopProductMedia | null;
  /** A bundle's retail, where it is above the price (docs/plans/shop/bundle-discount.md); else null. */
  retailCents: number | null;
} {
  const priceCents = v?.price_cents ?? p.price_cents;
  return {
    retailCents: v?.compare_at_cents != null && v.compare_at_cents > priceCents ? v.compare_at_cents : null,
    priceCents,
    inventoryStatus: v?.inventory_status ?? p.inventory_status,
    quantityAvailable: v ? v.quantity_available : p.quantity_available,
    picture: pictureOf(p, v),
  };
}

/**
 * What a product puts in the cart where no type was chosen on its page (a set, an add-on): its main type, named, at
 * the main type's price and picture, so the cart and the order say which type it is; a product of one type as it is.
 */
export function cartLineOf(
  p: Pick<ShopProductFull, "slug" | "title" | "price_cents" | "currency" | "media" | "options" | "variants">,
): { slug: string; variantId?: string; title: string; priceCents: number; currency: string; imageUrl?: string; imageAlt?: string } {
  const v = hasTypes(p) ? mainType(p) : null;
  const pic = pictureOf(p, v) ?? p.media[0];
  return {
    slug: p.slug,
    ...(v ? { variantId: v.id } : {}),
    title: typedTitle(p.title, v),
    priceCents: v?.price_cents ?? p.price_cents,
    currency: p.currency ?? "usd",
    imageUrl: pic?.media_url,
    imageAlt: pic?.alt_text,
  };
}
