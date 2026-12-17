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
  type ReportView,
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
 * month's carts, the open back-in-stock sign-ups and the shop's own page
 * views of 90 days (three small columns); site visits are head counts.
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
  const d90 = iso(now - 90 * day);
  const nowIso = iso(now);
  const orderCols = "id, user_id, store_id, email, total_cents, payment_status, created_at";
  const head = { count: "exact" as const, head: true };

  try {
    const [kept, recent, products, carts, alerts, views, ...weekCounts] = await Promise.all([
      pageAll<ReportOrder>((a, b) =>
        admin.from("shop_orders").select(orderCols).in("payment_status", ["paid", "refunded"])
          .or(notOwnTestOrdersFilter()).order("id").range(a, b)),
      pageAll<ReportOrder>((a, b) =>
        admin.from("shop_orders").select(orderCols).gte("created_at", d30)
          .or(notOwnTestOrdersFilter()).order("id").range(a, b)),
      pageAll<ReportProduct>((a, b) =>
        admin.from("shop_products").select("id, slug, title, inventory_status")
          .eq("status", "published").is("deleted_at", null).order("id").range(a, b)),
      pageAll<ReportCart>((a, b) =>
        admin.from("shop_carts").select("items, updated_at").gte("updated_at", d30)
          .gt("item_count", 0).order("cart_token").range(a, b)),
      pageAll<ReportAlert>((a, b) =>
        admin.from("stock_alerts").select("product_id").is("notified_at", null).order("id").range(a, b)),
      pageAll<ReportView>((a, b) =>
        admin.from("analytics_pageviews").select("session_id, path, ts").like("path", "/shop%")
          .gte("ts", d90).lte("ts", nowIso).order("id").range(a, b)),
      ...[3, 2, 1, 0].map(async (w) => {
        const { count, error } = await admin.from("analytics_sessions").select("session_id", head)
          .gte("last_seen", iso(now - 7 * (w + 1) * day)).lt("last_seen", iso(now - 7 * w * day));
        if (error) throw new Error(error.message);
        return count ?? 0;
      }),
    ]);

    const orders = [...new Map([...kept, ...recent].map((o) => [o.id, o])).values()];
    const items = await pageAllIn<ReportItem>(orders.map((o) => o.id), (some, a, b) =>
      admin.from("shop_order_items").select("order_id, product_id, quantity").in("order_id", some)
        .order("id").range(a, b));

    const report = buildShopReport({
      now,
      orders,
      items,
      products,
      carts,
      alerts,
      views,
      siteVisitsByWeek: weekCounts as number[],
    });
    return NextResponse.json(report, { headers: noStore });
  } catch (e) {
    // A failed read is a 500, never zeros.
    console.error("[owner-shop]", (e as Error).message);
    return NextResponse.json({ error: "A read failed." }, { status: 500, headers: noStore });
  }
}
