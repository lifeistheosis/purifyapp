import { describe, expect, it } from "vitest";

import { DEVELOPER_EMAILS } from "@/lib/dev/developer";
import { buildShopReport, productSlugOf, type ShopReportInputs } from "../shopReport";
import { shopLines } from "../shopLines.mjs";

const NOW = Date.parse("2026-12-17T12:00:00Z");
const DAY = 86_400_000;
const ago = (days: number) => new Date(NOW - days * DAY).toISOString();

function order(id: string, o: Partial<ShopReportInputs["orders"][number]> = {}) {
  return {
    id,
    user_id: null,
    store_id: "s",
    email: `${id}@buyer.test`,
    total_cents: 2000,
    payment_status: "paid" as const,
    created_at: ago(1),
    ...o,
  };
}

function base(over: Partial<ShopReportInputs> = {}): ShopReportInputs {
  return {
    now: NOW,
    orders: [],
    items: [],
    products: [{ id: "p1", slug: "wall-cross", title: "Wall Cross", inventory_status: "special_order" }],
    carts: [],
    alerts: [],
    days: [],
    countedThrough: "2026-12-16",
    ...over,
  };
}

describe("the shop report", () => {
  it("leaves his own test orders out of every count", () => {
    const r = buildShopReport(base({
      orders: [order("a"), order("t", { email: DEVELOPER_EMAILS[0] })],
      items: [
        { order_id: "a", product_id: "p1", quantity: 1 },
        { order_id: "t", product_id: "p1", quantity: 5 },
      ],
    }));
    expect(r.months.at(-1)).toMatchObject({ month: "2026-12", orders: 1, revenueCents: 2000 });
    expect(r.buyers.buyers).toBe(1);
    expect(r.products[0]).toMatchObject({ orders30: 1, units30: 1 });
  });

  it("counts a buyer who came back, by account or by email, and the days between", () => {
    const r = buildShopReport(base({
      orders: [
        order("a1", { user_id: "u1", created_at: ago(40) }),
        order("a2", { user_id: "u1", created_at: ago(10) }),
        order("g1", { email: "Guest@Mail.test", created_at: ago(20) }),
        order("g2", { email: "guest@mail.test ", created_at: ago(5), payment_status: "refunded" }),
        order("once"),
      ],
    }));
    expect(r.buyers).toEqual({ buyers: 3, repeat: 2, repeatPct: 66.7, medianDaysToSecond: 23 });
  });

  it("splits a month's paid orders from its refunds", () => {
    const r = buildShopReport(base({
      orders: [order("a", { total_cents: 3000 }), order("b", { total_cents: 1000 }), order("r", { payment_status: "refunded" })],
    }));
    expect(r.months.at(-1)).toEqual({ month: "2026-12", orders: 2, revenueCents: 4000, averageCents: 2000, refunded: 1 });
    expect(r.months).toHaveLength(12);
    expect(r.months[0].month).toBe("2026-01");
  });

  it("reads the checkout's month as the admin does: paid, left and still open", () => {
    const r = buildShopReport(base({
      orders: [
        order("paid"),
        order("left", { payment_status: "cancelled", created_at: ago(3) }),
        order("open", { payment_status: "pending", created_at: new Date(NOW - 60_000).toISOString() }),
        order("old", { payment_status: "cancelled", created_at: ago(45) }),
      ],
    }));
    expect(r.checkout30).toEqual({ started: 3, paid: 1, abandoned: 1, open: 1, abandonedPct: 50 });
  });

  it("dates a product's views from the daily tallies, and counts its carts and its waiting list", () => {
    const day = (days: number) => ago(days).slice(0, 10);
    const r = buildShopReport(base({
      days: [
        { day: day(1), level: "page", key: "/shop/icons/wall-cross", views: 3, new_visitors: 2 },
        { day: day(20), level: "page", key: "/shop/icons/wall-cross", views: 2, new_visitors: 2 },
        { day: day(60), level: "page", key: "/shop/icons/wall-cross", views: 4, new_visitors: 3 },
        { day: day(2), level: "page", key: "/shop", views: 9, new_visitors: 5 },
        { day: day(2), level: "section", key: "shop", views: 12, new_visitors: 6 },
        { day: day(2), level: "all", key: "", views: 900, new_visitors: 300 },
        { day: day(9), level: "section", key: "shop", views: 4, new_visitors: 2 },
        { day: day(3), level: "page", key: "/shop/icons/detail", views: 11, new_visitors: 4 },
        { day: day(40), level: "page", key: "/shop/icons/detail", views: 6, new_visitors: 2 },
      ],
      carts: [
        { items: [{ slug: "wall-cross", quantity: 1 }], updated_at: ago(2) },
        { items: [{ slug: "other", quantity: 1 }], updated_at: ago(12) },
        { items: [], updated_at: ago(1) },
      ],
      alerts: [{ product_id: "p1" }, { product_id: "p1" }],
    }));
    expect(r.products[0]).toMatchObject({ views7: 3, views30: 5, views90: 9, carts30: 1, waiting: 2 });
    expect(r.carts).toEqual({ touched7: 1, touched30: 2 });
    expect(r.weeks.at(-1)).toMatchObject({ shopVisits: 6, siteVisits: 300, sharePct: 2 });
    expect(r.weeks.at(-2)).toMatchObject({ shopVisits: 2, siteVisits: 0, sharePct: null });
    expect(r.countedThrough).toBe("2026-12-16");
    // The apps' one product address is its own line, never a product's views.
    expect(r.appProductViews).toEqual({ views7: 11, views30: 11, views90: 17 });
  });

  it("never answers a name, an email or an order id", () => {
    const r = buildShopReport(base({
      orders: [order("9f1c2d3e-order-id", { user_id: "user-uuid-1", email: "reader@example.com" })],
      items: [{ order_id: "9f1c2d3e-order-id", product_id: "p1", quantity: 1 }],
    }));
    const json = JSON.stringify(r);
    expect(json).not.toContain("@");
    expect(json).not.toContain("9f1c2d3e");
    expect(json).not.toContain("user-uuid-1");
  });

  it("knows a product's page by its path, and nothing else", () => {
    expect(productSlugOf("/shop/icons/greek-flag")).toBe("greek-flag");
    expect(productSlugOf("/shop/icons/greek-flag/reviews?x=1")).toBe("greek-flag");
    expect(productSlugOf("/shop/eikon")).toBeNull();
    // A piece at its own address by kind (2026-12-19, lib/shop/address.ts), a short one read back to its slug, and
    // the apps' own page counted apart; a category's page is not a piece's.
    expect(productSlugOf("/shop/flags/greek-christ-flag")).toBe("greek-christ-flag");
    expect(productSlugOf("/shop/crosses/orthodox-cross-pendant")).toBe(
      "orthodox-cross-pendant-necklace-304-stainless-steel-cross-baptism-hip-hop-jewelry-silver-tone",
    );
    expect(productSlugOf("/shop/icons/detail?slug=greek-christ-flag")).toBe("detail");
    expect(productSlugOf("/shop/category/crosses")).toBeNull();
    expect(productSlugOf("/shop/seller/orders/1")).toBeNull();
  });

  it("prints as plain lines for the report script", () => {
    const lines: string[] = shopLines(buildShopReport(base({ orders: [order("a")] })));
    expect(lines.join("\n")).toContain("2026-12: 1 paid · $20.00 · $20.00 average");
    expect(lines.join("\n")).toContain("Wall Cross [special order]");
  });
});

describe("the shop report's route", () => {
  it("counts views from the daily tallies, never by reading the raw page views", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync("app/api/owner/shop/route.ts", "utf8");
    expect(src).toContain('from("analytics_daily_counts")');
    expect(src).not.toContain('from("analytics_pageviews")');
  });
});
