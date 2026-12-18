/**
 * The admin's editing of a product's types (the shop's variants, docs/plans/v2.1/shop-variants.md; his yes of
 * 2026-12-16: up to three choices on a product, each mix its own type). Pure, so the editor
 * (components/admin/shop/ProductTypes.tsx), the save route (app/api/admin/shop/products) and their tests share it:
 * the choices typed as words, every mix of their values made a type, a type kept by its mix when the choices change,
 * and what is wrong said in words before anything is saved.
 */
import type { ShopInventoryStatus, ShopProductOption } from "./types";

/** A type as the editor holds it. Its picture is the photo's address: photos are saved anew on every save. */
export type EditType = {
  id?: string;
  options: Record<string, string>;
  label: string;
  /** Its own price; null for the product's (always the main type's). */
  price_cents: number | null;
  /** A bundle's retail, shown struck through (docs/plans/shop/bundle-discount.md); undefined before its SQL has run. */
  compare_at_cents?: number | null;
  inventory_status: ShopInventoryStatus;
  quantity_available: number | null;
  sku: string | null;
  picture_url: string | null;
  is_default: boolean;
  active: boolean;
};

export const MAX_CHOICES = 3;
export const MAX_VALUES = 20;
export const MAX_TYPES = 100;

/** A choice's values as typed ("Greek, Russian"): split at commas, trimmed, each once, in order. */
export function valuesOf(text: string): string[] {
  const out: string[] = [];
  for (const raw of text.split(",")) {
    const v = raw.trim().replace(/\s+/g, " ");
    if (v && !out.some((o) => o.toLowerCase() === v.toLowerCase())) out.push(v);
  }
  return out;
}

/** Every mix of the choices' values, the first choice changing slowest. */
export function mixes(options: ShopProductOption[]): Record<string, string>[] {
  let out: Record<string, string>[] = [{}];
  for (const o of options) {
    if (o.values.length === 0) return [];
    out = out.flatMap((m) => o.values.map((v) => ({ ...m, [o.name]: v })));
  }
  return options.length ? out : [];
}

/** A mix's name: its values in the choices' order, set apart by middle dots ("Greek · 60 x 90 cm"). */
export function mixLabel(options: ShopProductOption[], mix: Record<string, string>): string {
  return options.map((o) => mix[o.name]).join(" · ");
}

const sameMix = (options: ShopProductOption[], a: Record<string, string>, b: Record<string, string>) =>
  options.every((o) => a[o.name] === b[o.name]);

/**
 * The types for the choices as they now are. A mix that was there keeps its type (its id, price, stock, SKU, picture,
 * on or off); a new mix starts sold as the product is, at the product's price. One main type: the one that was, if
 * its mix is still there, else the first.
 */
export function typesFor(
  options: ShopProductOption[],
  before: EditType[],
  start: { inventory_status: ShopInventoryStatus; picture_url: string | null },
): EditType[] {
  const out = mixes(options).map((mix): EditType => {
    const had = before.find((t) => sameMix(options, t.options, mix));
    return had
      ? { ...had, options: mix, label: mixLabel(options, mix) }
      : {
          options: mix,
          label: mixLabel(options, mix),
          price_cents: null,
          inventory_status: start.inventory_status,
          quantity_available: null,
          sku: null,
          picture_url: start.picture_url,
          is_default: false,
          active: true,
        };
  });
  const main = out.findIndex((t) => t.is_default);
  return out.map((t, i) => ({ ...t, is_default: main >= 0 ? i === main : i === 0 }));
}

const RANK: Record<ShopInventoryStatus, number> = { ready_to_ship: 3, special_order: 2, coming_soon: 1, out_of_stock: 0 };

/** A product's availability from its types: the best of those on, so it is sold out only when every one is. */
export function bestStatus(types: Pick<EditType, "inventory_status" | "active">[]): ShopInventoryStatus {
  const on = types.filter((t) => t.active);
  return on.reduce<ShopInventoryStatus>((best, t) => (RANK[t.inventory_status] > RANK[best] ? t.inventory_status : best), "out_of_stock");
}

/** What is wrong with the choices and their types, in a sentence the editor shows; null when they can be saved. */
export function typesProblem(options: ShopProductOption[], types: EditType[]): string | null {
  if (options.length > MAX_CHOICES) return `A product takes ${MAX_CHOICES} choices at most.`;
  const names = options.map((o) => o.name.trim());
  if (names.some((n) => !n)) return "Name each choice (Color, Size, Finish).";
  if (names.some((n) => n.length > 40)) return "A choice's name is 40 letters at most.";
  if (new Set(names.map((n) => n.toLowerCase())).size !== names.length) return "Two choices have the same name.";
  for (const o of options) {
    if (o.values.length === 0) return `Give "${o.name}" its values, set apart by commas.`;
    if (o.values.length > MAX_VALUES) return `"${o.name}" takes ${MAX_VALUES} values at most.`;
    if (o.values.some((v) => v.length > 60)) return `A value of "${o.name}" is longer than 60 letters.`;
  }
  const want = mixes(options);
  if (want.length > MAX_TYPES) return `That makes ${want.length} types; ${MAX_TYPES} at most.`;
  if (types.length !== want.length || !want.every((m) => types.some((t) => sameMix(options, t.options, m)))) {
    return "The types do not match the choices. Change a choice again to remake them.";
  }
  const main = types.filter((t) => t.is_default);
  if (main.length !== 1) return "Pick one main type.";
  if (!main[0].active) return "The main type has to be on.";
  if (main[0].price_cents != null) return "The main type sells at the product's price.";
  if (types.some((t) => t.price_cents != null && t.price_cents < 100)) return "A type's price is $1.00 at least.";
  if (types.some((t) => t.quantity_available != null && t.quantity_available < 0)) return "A quantity cannot be below zero.";
  if (types.some((t) => t.compare_at_cents != null && t.compare_at_cents <= (t.price_cents ?? Infinity) && t.price_cents != null)) {
    return "A bundle's retail is above its price.";
  }
  if (types.some((t) => t.compare_at_cents != null && t.price_cents == null)) return "A bundle has its own price, below its retail.";
  if (types.some((t) => (t.sku ?? "").length > 120)) return "A SKU is 120 letters at most.";
  return null;
}

/**
 * What is wrong with the types as cards (docs/plans/shop/types-cards.md): one choice, each type a name under it. Each
 * named, each name once, then the same rules as every type; null when they can be saved.
 */
export function cardsProblem(apart: string, types: EditType[]): string | null {
  if (types.length === 0) return null;
  const names = types.map((t) => (t.options[apart] ?? "").trim());
  if (names.some((n) => !n)) return `Name each type (its ${apart.toLowerCase()}).`;
  if (new Set(names.map((n) => n.toLowerCase())).size !== names.length) return "Two types have the same name.";
  return typesProblem([{ name: apart, values: names }], types.map((t, i) => ({ ...t, options: { [apart]: names[i] } })));
}

/**
 * Types as cards hold one choice: each type's name under it, and its label that name. A type left by the old editor's
 * mixes ({"Silver": "Silver", "Black": "Black"}, labelled "Silver · Black") keeps its value for the choice and loses
 * the rest, so a buyer never reads a mix's label on a product of one choice.
 */
export function oneChoice(types: EditType[], apart: string): EditType[] {
  return types.map((t) => {
    const name = t.options[apart] ?? t.label;
    return { ...t, options: { [apart]: name }, label: name };
  });
}
