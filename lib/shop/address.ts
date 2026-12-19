/**
 * A piece's address on the website (2026-12-19: his yes to round 7's item 4, "every piece on a short clean address,
 * the old ones forwarding (permanent), the sitemap naming only the clean ones", in the round that opened the shop to
 * search engines; docs/plans/shop/addresses.md).
 *
 * /shop/<kind>/<address>. The kind is what its category is: icons stand together under /shop/icons/, where every
 * piece used to stand, and a cross, a flag, a ring or a beanie under its own (/shop/crosses/, /shop/flags/, ...). The
 * address is the piece's slug, except where the slug was the supplier's listing words: those few carry a short one
 * here, so the "hip-hop jewelry" address never reaches a search engine.
 *
 * THE SLUG STAYS THE PIECE'S NAME EVERYWHERE ELSE. Carts on phones, orders, reviews, the catalog's API, the apps'
 * own page (/shop/icons/detail?slug=) and the analytics' cart events all keep the slug, so nothing a reader or a
 * store build in readers' hands holds changes. Only the website's address does, and every old one forwards to the new
 * one for good (308): /shop/icons/<slug> for every piece, and an address under the wrong kind after a piece moves
 * category. Pure.
 */

/** The short address of each piece whose slug was the supplier's listing words, by slug. */
export const SHORT_ADDRESSES: Readonly<Record<string, string>> = {
  "orthodox-cross-pendant-necklace-304-stainless-steel-cross-baptism-hip-hop-jewelry-silver-tone": "orthodox-cross-pendant",
  "hodegetria-christ-and-theotokos-icon": "hodegetria-and-pantocrator",
  "virgin-of-vladimir-icon-with-engraved-frame": "virgin-of-vladimir",
};

const SLUG_OF_SHORT: ReadonlyMap<string, string> = new Map(Object.entries(SHORT_ADDRESSES).map(([slug, a]) => [a, slug]));

/** The categories whose pieces are icons, all under /shop/icons/. */
const ICON_CATEGORIES: ReadonlySet<string> = new Set(["christ", "theotokos", "saints", "feasts"]);

/** The kind a category's pieces stand under: icons together, every other category its own (prayer_ropes → prayer-ropes). */
export function kindOf(category: string | null | undefined): string {
  if (!category || ICON_CATEGORIES.has(category)) return "icons";
  return category.replace(/_/g, "-");
}

/** Every kind an address can name, from the shop's categories. */
export function kindsOf(categories: readonly string[]): string[] {
  return [...new Set(categories.map(kindOf))];
}

/** A piece's address, the last part of its path: its short one, or its slug. */
export function addressOf(slug: string): string {
  return SHORT_ADDRESSES[slug] ?? slug;
}

/** The slug an address names: a short address's piece, or the address itself (which is then the slug). */
export function slugOfAddress(address: string): string {
  return SLUG_OF_SHORT.get(address) ?? address;
}

/** A piece as its address needs it. Without its category it is taken for an icon, and its page sends it on. */
export type PieceRef = { slug: string; category?: string | null };

/** A piece's path on the website: /shop/<kind>/<address>. */
export function piecePath(piece: PieceRef): string {
  return `/shop/${kindOf(piece.category)}/${addressOf(piece.slug)}`;
}

/** Whether a page opened at (kind, address) stands at its piece's own address, or must send it on. */
export function atOwnAddress(kind: string, address: string, piece: PieceRef): boolean {
  return kindOf(piece.category) === kind && addressOf(piece.slug) === address;
}

/**
 * The piece a website path opens, as its slug, or null: /shop/<kind>/<address> for a kind the shop has, the old
 * /shop/icons/<slug> included. The apps' own page (/shop/icons/detail) is not a piece's address.
 */
export function pieceSlugOfPath(path: string, kinds: ReadonlySet<string>): string | null {
  const m = /^\/shop\/([^/?#]+)\/([^/?#]+)(?:[/?#]|$)/.exec(path);
  if (!m) return null;
  const kind = decodeURIComponent(m[1]);
  const address = decodeURIComponent(m[2]);
  if (!kinds.has(kind) || (kind === "icons" && address === "detail")) return null;
  return slugOfAddress(address);
}

/** A path with the query it was opened with, so a forwarded link keeps its type (?type=) and a campaign's words. */
export function withQuery(path: string, query: Readonly<Record<string, string | string[] | undefined>>): string {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) {
    if (Array.isArray(v)) for (const one of v) q.append(k, one);
    else if (v != null) q.append(k, v);
  }
  const s = q.toString();
  return s ? `${path}?${s}` : path;
}
