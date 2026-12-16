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

/** A type's picture: one of the product's own photos. */
export function pictureOf(p: Pick<ShopProductFull, "media">, v: ShopProductVariant | null): ShopProductMedia | null {
  return v?.media_id ? p.media.find((m) => m.id === v.media_id) ?? null : null;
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
} {
  return {
    priceCents: v?.price_cents ?? p.price_cents,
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
