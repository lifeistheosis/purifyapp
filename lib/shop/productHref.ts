import { piecePath, type PieceRef } from "./address";

/**
 * Where a product link should point, given which shell the reader is in.
 *
 * THE PROBLEM. `app/(app)/shop/icons/[slug]` enumerates its routes with
 * `listPublishedProductSlugs()` at build time, and under `output: "export"`
 * that list is the only source of routes in `out/`. A product published in
 * admin after the AAB or IPA was built has no shell in the bundle, and the
 * Capacitor asset server answers any extensionless path it has no file for
 * with the root `index.html`. So tapping a new product in the app did not
 * 404, it silently landed the reader on Today, while the card's Add to cart
 * kept working because the catalogue itself comes from the live API.
 *
 * THE ANSWER. In the native shells, link to the fixed `shop/icons/detail`
 * route and carry the slug in the query, where the asset lookup never sees
 * it. On the website a piece has its own address, /shop/<kind>/<address>
 * (lib/shop/address.ts, 2026-12-19): canonical, indexable and server-rendered
 * on demand, which is why the site never had this bug.
 *
 * Pass the piece (its slug and category) where it is at hand, so the link goes
 * straight to its address. A bare slug (a cart line, a bookmark) is taken for
 * an icon, and a piece of another kind is sent on to its address by its page.
 *
 * `native` is passed in rather than read here, so a component can take it from
 * `useIsNative()` (which agrees with SSR on the first paint and switches after
 * hydration) and a plain module like lib/bookmarks.ts can use `isNativeClient()`
 * at call time. Reading it inside would force one of those two to be wrong.
 */
export function productHref(
  piece: string | PieceRef,
  native: boolean,
  hash = "",
): string {
  const ref = typeof piece === "string" ? { slug: piece } : piece;
  if (!native) return `${piecePath(ref)}${hash}`;
  return `/shop/icons/detail?slug=${encodeURIComponent(ref.slug)}${hash}`;
}

/**
 * The name a piece's picture travels by from its card into its page
 * (lib/ui/routeMotion.ts, data-carry and data-carry-into): the card's picture,
 * the outline's while the piece is read, and the gallery's first.
 */
export function pieceCarry(slug: string): string {
  return `piece:${slug}`;
}
