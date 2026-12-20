import { kindsOf } from "./address";
import { CATEGORY_LABELS } from "./format";

/**
 * The shop's own bar on a phone (components/shop/ShopSubTabs.tsx): its four
 * sections, and which one a page lights.
 */
export const SHOP_TABS: { labelKey: string; href: string; exact?: boolean }[] = [
  { labelKey: "shop.tabs.explore", href: "/shop", exact: true },
  { labelKey: "shop.tabs.requests", href: "/shop/requests" },
  { labelKey: "shop.tabs.orders", href: "/shop/orders" },
  { labelKey: "shop.messages", href: "/shop/messages" },
];

/**
 * The shop's browsing pages, which all belong to the Explore tab: a category, the stores, and every piece at its own
 * address, /shop/<kind>/<address> (lib/shop/address.ts), the icons' /shop/icons/ among them.
 */
const BROWSE = [
  "/shop/category",
  "/shop/stores",
  "/shop/eikon",
  ...kindsOf(Object.keys(CATEGORY_LABELS)).map((kind) => `/shop/${kind}`),
];

/**
 * The tab a page belongs to. Request an icon is the Requests tab's own form
 * (1.8, r3-19, Requests A): build 85 lit no tab at all on it. Browsing is
 * Explore: a category, a piece, the stores; without that the line went out
 * the moment a reader tapped a chip, as if they had left the shop's front
 * room. The cart, checkout and the seller pages are not browsing, and light
 * nothing.
 */
export function currentShopTab(pathname: string): string | null {
  // The apps' export builds with `trailingSlash: true`, so the shop's front
  // page arrives there as "/shop/" and an exact match against "/shop" lit
  // nothing. Same normalisation as shouldShowBack() in lib/nav/backBar.
  const path = pathname !== "/" ? pathname.replace(/\/+$/, "") : "/";
  if (path === "/shop/request") return "/shop/requests";
  const hit = SHOP_TABS.find((tab) =>
    tab.exact ? path === tab.href : path === tab.href || path.startsWith(tab.href + "/"),
  );
  if (hit) return hit.href;
  return BROWSE.some((p) => path === p || path.startsWith(p + "/")) ? "/shop" : null;
}

/** The tabs that hold the reader's own things, each shown once it holds something (round 12, item 12). */
export type HeldTab = "/shop/requests" | "/shop/orders" | "/shop/messages";
export const HELD_TABS: readonly HeldTab[] = ["/shop/requests", "/shop/orders", "/shop/messages"];

/**
 * The tabs a reader sees (his yes, 2026-12-20, round 12's item 12: "Explore and the cart always; Requests, Orders and
 * Messages each appear once the reader has one, and never hide again once they hold something"). A first visit sees
 * the shop, not three empty pages. The tab a reader is on always shows, so a link to their orders (the thank-you
 * page's) never opens a page whose tab is missing. Which four tabs there are does not change. Pure.
 */
export function visibleShopTabs(held: ReadonlySet<string>, current: string | null): typeof SHOP_TABS {
  return SHOP_TABS.filter((tab) => tab.exact || held.has(tab.href) || tab.href === current);
}
