import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { currentShopTab, SHOP_TABS, visibleShopTabs } from "../shopTabs";

// The shop's bar on a phone (components/shop/ShopSubTabs.tsx). His yes, 2026-12-20, round 12's item 12: "Explore and
// the cart always; Requests, Orders and Messages each appear once the reader has one, and never hide again once they
// hold something; the thank-you page keeps its link to the order."

const read = (p: string) => readFileSync(path.join(process.cwd(), p), "utf8");
const hrefs = (tabs: { href: string }[]) => tabs.map((t) => t.href);

describe("which of the shop's tabs a reader sees", () => {
  it("shows a first visit the shop alone: Explore, and the cart beside the bar", () => {
    expect(hrefs(visibleShopTabs(new Set(), "/shop"))).toEqual(["/shop"]);
    expect(read("components/shop/ShopSubTabs.tsx")).toContain("onClick={openCartDrawer}");
  });

  it("shows each of Requests, Orders and Messages once the reader has one, in the bar's own order", () => {
    expect(hrefs(visibleShopTabs(new Set(["/shop/orders"]), "/shop"))).toEqual(["/shop", "/shop/orders"]);
    expect(hrefs(visibleShopTabs(new Set(["/shop/messages", "/shop/requests"]), "/shop"))).toEqual([
      "/shop",
      "/shop/requests",
      "/shop/messages",
    ]);
    // Which four tabs there are does not change.
    expect(hrefs(SHOP_TABS)).toEqual(["/shop", "/shop/requests", "/shop/orders", "/shop/messages"]);
  });

  it("always shows the tab the reader is on, so the thank-you page's link to the orders has its tab", () => {
    expect(hrefs(visibleShopTabs(new Set(), currentShopTab("/shop/orders")))).toEqual(["/shop", "/shop/orders"]);
    expect(hrefs(visibleShopTabs(new Set(), currentShopTab("/shop/request")))).toEqual(["/shop", "/shop/requests"]);
    expect(read("components/shop/CheckoutSuccessClient.tsx")).toContain('href="/shop/orders"');
  });

  it("remembers a tab found holding something and never takes it away again", () => {
    const src = read("lib/shop/useHeldShopTabs.ts");
    // One row at most from each, under the reader's own policies, as the tabs' pages read them.
    for (const table of ["shop_orders", "shop_icon_requests", "shop_conversations", "support_tickets"]) {
      expect(src).toMatch(new RegExp(`from\\("${table}"\\)\\.select\\("id"\\)[^;]*\\.limit\\(1\\)`));
    }
    // Kept on the device under the reader's own id; what is known is only ever added to.
    expect(src).toContain("`purify.shop.tabsHeld.${userId}`");
    expect(src).toContain("new Set<HeldTab>([...known, ...found])");
    expect(src).not.toMatch(/\.delete\(|removeItem/);
    const bar = read("components/shop/ShopSubTabs.tsx");
    expect(bar).toContain("visibleShopTabs(held, current)");
    expect(bar).toContain("useHeldShopTabs(pathname)");
  });
});

describe("the tab a page lights", () => {
  it("lights Explore on a piece at its own address, by kind (lib/shop/address.ts), and on the old ones", () => {
    for (const p of ["/shop/crosses/orthodox-cross-pendant", "/shop/flags/greek-christ-flag", "/shop/icons/virgin-of-vladimir", "/shop/apparel/orthodox-cross-beanie/"]) {
      expect(currentShopTab(p), p).toBe("/shop");
    }
    expect(currentShopTab("/shop/category/crosses")).toBe("/shop");
    expect(currentShopTab("/shop/orders/detail")).toBe("/shop/orders");
    expect(currentShopTab("/shop/cart")).toBeNull();
    expect(currentShopTab("/shop/seller/orders")).toBeNull();
  });
});

describe("the sellers' invitation (round 12's item 13, the middle way)", () => {
  // The ways on at the front page's foot (docs/plans/shop/front-page.md).
  const ways = read("components/shop/ShopWays.tsx");
  const foot = ways.slice(ways.indexOf("{native ? ("));
  const nativeFoot = foot.slice(0, foot.indexOf(") : ("));
  const sellRow = /\.\.\.\(native \? \[\] : \[\{ href: "\/shop\/sell"[^\n]*\]\),/.exec(ways)?.[0] ?? "";

  it("stands at the foot of the shop's front page", () => {
    expect(read("components/shop/ShopHomeClient.tsx")).toContain("<ShopWays stores={data.stores ?? []}");
  });

  it("ends the apps' shop with one small Sell on Purify line, no heading, paragraph or merchants' note", () => {
    expect(nativeFoot).toContain('href="/shop/sell"');
    expect(nativeFoot).toContain('t("shop.sellOnPurifyX")');
    // A finger's 44 by 44, which takes no room of its own from the page.
    expect(nativeFoot).toMatch(/className="hit-44 /);
    for (const key of ["shop.doYouMakeOrSell", "shop.purifyIsOpeningACuratedX", "shop.merchantsJoinPurifyShopBy"]) {
      expect(nativeFoot).not.toContain(key);
    }
  });

  it("keeps the whole invitation on the website", () => {
    // The row with its words is the website's alone, and the note stands where the apps have their line.
    for (const key of ["shop.doYouMakeOrSell", "shop.purifyIsOpeningACuratedX"]) {
      expect(sellRow).toContain(key);
      expect(ways.split(key)).toHaveLength(2);
    }
    expect(foot.slice(foot.indexOf(") : ("))).toContain("shop.merchantsJoinPurifyShopBy");
  });
});
