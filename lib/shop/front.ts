/**
 * The shop's front page as one grid (docs/plans/shop/front-page.md): two places across on a phone, four on a computer,
 * where a block of two stands beside another. Pure, so the page and its tests lay it out alike.
 */

import { purchasable } from "./format";
import { roleOf } from "./sets";
import { shelvesFor, type ShelfId } from "./shelves";
import type { ShopCategory, ShopProductFull } from "./types";

/** The most pieces a kind shows on the front: two rows of a phone, one of a computer. */
export const KIND_MOST = 4;

export type FrontKind = {
  id: ShelfId;
  /** Its heading, as a catalog key: the shelf's own name, or "Prayer Ropes" for ropes alone, where the shelf's is two lines long. */
  name: "shop.category.prayer_ropes" | `shop.shelf.${ShelfId}`;
  pieces: ShopProductFull[];
  /** An odd count opens with a wide card, which takes two places: no row is left with a hole. */
  wideFirst: boolean;
  /** More than two: the whole width of a computer. */
  whole: boolean;
  /** A short kind with no neighbour on a computer (their count is odd): it takes the row by itself, in wider plates. */
  fills: boolean;
  /** Where the rest are, when there are more than the front shows. */
  more: `/shop/category/${ShopCategory | "all"}` | null;
};

/** Every kind with something for sale the page has not shown above, whole and in the shop's order. */
export function frontKinds(products: readonly ShopProductFull[], above: Iterable<string>): FrontKind[] {
  const shown = new Set(above);
  const left = products.filter((p) => purchasable(p.inventory_status) && !shown.has(p.slug));
  const kinds = shelvesFor(left).map((s): FrontKind => {
    const pieces = s.products.slice(0, KIND_MOST);
    const one = s.categories.find((c) => s.products.every((p) => p.category === c));
    return {
      id: s.id,
      name: s.products.every((p) => roleOf(p) === "rope") ? ("shop.category.prayer_ropes" as const) : (`shop.shelf.${s.id}` as const),
      pieces,
      wideFirst: pieces.length % 2 === 1,
      whole: pieces.length > 2,
      fills: false,
      more: s.products.length > KIND_MOST ? (`/shop/category/${one ?? "all"}` as const) : null,
    };
  });
  // Short kinds stand two and two on a computer. With one left over, a pair takes the row (the last of them), or a piece alone.
  const short = kinds.filter((k) => !k.whole);
  if (short.length % 2 === 1) (short.filter((k) => k.pieces.length === 2).at(-1) ?? short[short.length - 1]).fills = true;
  return kinds;
}
