import { NextResponse, type NextRequest } from "next/server";

import { notOwnTestOrdersFilter } from "@/lib/admin/testOrders";
import { digestTokenMatches } from "@/lib/owner/digest";
import {
  buildShopReport,
  type ReportAlert,
  type ReportCart,
  type ReportItem,
  type ReportOrder,
  type ReportProduct,
  type ReportDay,
} from "@/lib/owner/shopReport";
import { rateLimited } from "@/lib/security/ratelimit";
import { createAdminClient } from "@/lib/supabase/admin";
import { pageAll, pageAllIn } from "@/lib/supabase/pageAll";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * The shop report (lib/owner/shopReport.ts, docs/plans/shop/shop-report.md):
 * counts only, for a holder of OWNER_DIGEST_TOKEN, sent as
 * `Authorization: Bearer <token>`, as the owner digest is. Closed while the
 * variable is unset or shorter than 32 characters. Read-only. Website only:
 * no store build calls it.
 *
 * Light on Supabase: the paid orders (few), the month's checkouts, the
 * month's carts, the open back-in-stock sign-ups, and 90 days of the daily
 * tallies for the shop's pages, the shop and the site (a few rows a day).
 */
const noStore = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };

export async function GET(req: NextRequest) {
  const token = process.env.OWNER_DIGEST_TOKEN;
  if (!token) return NextResponse.json({ error: "Not configured." }, { status: 503, headers: noStore });
  if (!digestTokenMatches(req.headers.get("authorization"), token)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403, headers: noStore });
  }
  if (await rateLimited("owner-shop", 3600, 30)) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429, headers: noStore });
  }

  const admin = createAdminClient();
  const day = 86_400_000;
  const now = Date.now();
  const iso = (ms: number) => new Date(ms).toISOString();
  const d30 = iso(now - 30 * day);
  const d90 = iso(now - 90 * day).slice(0, 10);
  const orderCols = "id, user_id, store_id, email, total_cents, payment_status, created_at";
  // A failed read names itself (never its rows), so a 500 says which one broke.
  const part = <T,>(name: string, p: Promise<T>): Promise<T> =>
    p.catch((e: Error) => { throw new Error(`${name}: ${e.message}`); });

  try {
    const [kept, recent, products, carts, alerts, days, countedThrough] = await Promise.all([
      part("paid orders", pageAll<ReportOrder>((a, b) =>
        admin.from("shop_orders").select(orderCols).in("payment_status", ["paid", "refunded"])
          .or(notOwnTestOrdersFilter()).order("id").range(a, b))),
      part("month's orders", pageAll<ReportOrder>((a, b) =>
        admin.from("shop_orders").select(orderCols).gte("created_at", d30)
          .or(notOwnTestOrdersFilter()).order("id").range(a, b))),
      part("products", pageAll<ReportProduct>((a, b) =>
        admin.from("shop_products").select("id, slug, title, inventory_status")
          .eq("status", "published").is("deleted_at", null).order("id").range(a, b))),
      part("carts", pageAll<ReportCart>((a, b) =>
        admin.from("shop_carts").select("items, updated_at").gte("updated_at", d30)
          .gt("item_count", 0).order("cart_token").range(a, b))),
      part("waiting list", pageAll<ReportAlert>((a, b) =>
        admin.from("stock_alerts").select("product_id").is("notified_at", null).order("id").range(a, b))),
      // Views and visits from the daily tallies the admin keeps
      // (analytics_daily_counts, keyed by day): the shop's pages, the shop
      // section and the whole site. Reading the raw page views of 90 days ran
      // out of time on production, whole and a week at a time.
      part("daily tallies", pageAll<ReportDay>((a, b) =>
        admin.from("analytics_daily_counts").select("day, level, key, views, new_visitors")
          .gte("day", d90)
          .or("and(level.eq.page,key.like./shop*),and(level.eq.section,key.eq.shop),level.eq.all")
          .order("day").order("level").order("key").range(a, b))),
      part("counted through", (async () => {
        const { data, error } = await admin.from("analytics_daily_state").select("closed_through").maybeSingle();
        if (error) throw new Error(error.message);
        return ((data as { closed_through: string | null } | null)?.closed_through ?? null);
      })()),
    ]);

    const orders = [...new Map([...kept, ...recent].map((o) => [o.id, o])).values()];
    const items = await part("order items", pageAllIn<ReportItem>(orders.map((o) => o.id), (some, a, b) =>
      admin.from("shop_order_items").select("order_id, product_id, quantity").in("order_id", some)
        .order("id").range(a, b)));

    const report = buildShopReport({
      now,
      orders,
      items,
      products,
      carts,
      alerts,
      days,
      countedThrough,
    });
    return NextResponse.json(report, { headers: noStore });
  } catch (e) {
    // A failed read is a 500, never zeros.
    const message = (e as Error).message;
    console.error("[owner-shop]", message);
    const failed = message.split(":")[0];
    return NextResponse.json({ error: "A read failed.", failed }, { status: 500, headers: noStore });
  }
}
