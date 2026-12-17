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
    views: [],
    siteVisitsByWeek: [100, 100, 100, 100],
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

  it("dates a product's views, and counts its carts and its waiting list", () => {
    const r = buildShopReport(base({
      views: [
        { session_id: "s1", path: "/shop/icons/wall-cross", ts: ago(1) },
        { session_id: "s2", path: "/shop/icons/wall-cross?ref=x", ts: ago(20) },
        { session_id: "s3", path: "/shop/icons/wall-cross", ts: ago(60) },
        { session_id: "s4", path: "/shop", ts: ago(2) },
      ],
      carts: [
        { items: [{ slug: "wall-cross", quantity: 1 }], updated_at: ago(2) },
        { items: [{ slug: "other", quantity: 1 }], updated_at: ago(12) },
        { items: [], updated_at: ago(1) },
      ],
      alerts: [{ product_id: "p1" }, { product_id: "p1" }],
    }));
    expect(r.products[0]).toMatchObject({ views7: 1, views30: 2, views90: 3, carts30: 1, waiting: 2 });
    expect(r.carts).toEqual({ touched7: 1, touched30: 2 });
    // The last week: two sessions opened a shop page, of 100 site visits.
    expect(r.weeks.at(-1)).toMatchObject({ shopVisits: 2, siteVisits: 100, sharePct: 2 });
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
  });

  it("prints as plain lines for the report script", () => {
    const lines: string[] = shopLines(buildShopReport(base({ orders: [order("a")] })));
    expect(lines.join("\n")).toContain("2026-12: 1 paid · $20.00 · $20.00 average");
    expect(lines.join("\n")).toContain("Wall Cross [special order]");
  });
});

describe("the shop report's route", () => {
  it("reads the site's page views a week at a time on the ts index, never in one read ordered by id", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync("app/api/owner/shop/route.ts", "utf8");
    const views = src.slice(src.indexOf('part("views"'), src.indexOf("weeks.flat()"));
    expect(views).toContain("length: 13");
    expect(views).toContain('.order("ts")');
    expect(views).not.toMatch(/\.like\("path", "\/shop%"\)\s*\.gte\("ts", [^)]*\)\.lte\("ts", [^)]*\)\.order\("id"\)/);
  });
});
