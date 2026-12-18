/**
 * The shop's home, organized: one shelf for each kind of thing (his word, 2026-12-18: "instead of recently viewed ...
 * maybe we should do categories. For example, one category is the flags ... and there's just a bunch of flags. The next
 * one is accessories, right? Hats, crosses, beanies, whatever, jewelry ... it should be organized"). A shelf gathers
 * one or more of the catalogue's sections; a shelf with nothing in it is not drawn. Pure.
 */

import type { ShopCategory } from "./types";

export type ShelfId = "icons" | "crosses" | "prayer" | "accessories" | "flags" | "home" | "books" | "sets";

/** The shelves in the order the page shows them, each with the sections it gathers. */
export const SHELVES: readonly { id: ShelfId; categories: readonly ShopCategory[] }[] = [
  { id: "icons", categories: ["christ", "theotokos", "saints", "feasts"] },
  { id: "crosses", categories: ["crosses"] },
  { id: "prayer", categories: ["prayer_ropes", "prayer_corner", "incense"] },
  { id: "accessories", categories: ["jewelry", "apparel"] },
  { id: "flags", categories: ["flags"] },
  { id: "home", categories: ["home_decor"] },
  { id: "books", categories: ["books"] },
  { id: "sets", categories: ["sets"] },
];

/** Each shelf with its products, in the catalogue's order; empty shelves left out. */
export function shelvesFor<P extends { category: string }>(products: readonly P[]): { id: ShelfId; categories: readonly ShopCategory[]; products: P[] }[] {
  return SHELVES.map((s) => ({ ...s, products: products.filter((p) => (s.categories as readonly string[]).includes(p.category)) })).filter(
    (s) => s.products.length > 0,
  );
}
