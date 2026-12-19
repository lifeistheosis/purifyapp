/**
 * The shop report (docs/plans/shop/shop-report.md): what a chat needs to judge
 * the shop, read by the owner digest's key (app/api/owner/shop/route.ts).
 *
 * Pure: the route reads the rows and the clock, this counts them, so the
 * tests and the route count the same way.
 *
 * COUNTS ONLY. An order's email is read to tell a buyer from a buyer and his
 * test orders from real ones, and never leaves this file: nothing in the
 * answer is a name, an email, an address or an order id.
 *
 * NEVER READ: the products' units_sold and review figures, which are inflated
 * (his word, 2026-12-17). Sales here are real paid orders alone.
 */

import { abandonmentStats, type MetricsOrder } from "@/lib/shop/commerceMetrics";
import { isOwnTestOrder } from "@/lib/admin/testOrders";
import { kindsOf, pieceSlugOfPath } from "@/lib/shop/address";
import { CATEGORY_LABELS } from "@/lib/shop/format";

const DAY = 86_400_000;

export type ReportOrder = MetricsOrder & { email: string | null };
export type ReportItem = { order_id: string; product_id: string | null; quantity: number };
export type ReportProduct = { id: string; slug: string; title: string; inventory_status: string | null };
export type ReportCart = { items: unknown; updated_at: string };
export type ReportAlert = { product_id: string };
/**
 * One day's tally of a page, a section or the whole site
 * (analytics_daily_counts: level 'page' keyed by its path, 'section' by its
 * first segment, 'all' by ''). new_visitors: sessions that opened it for the
 * first time that day.
 */
export type ReportDay = { day: string; level: string; key: string; views: number; new_visitors: number };

export type ShopReportInputs = {
  now: number;
  /** Every paid or refunded order, all time, plus every order of the last 30 days. */
  orders: ReportOrder[];
  /** The items of those orders. */
  items: ReportItem[];
  /** The published products. */
  products: ReportProduct[];
  /** Carts touched in the last 30 days. */
  carts: ReportCart[];
  /** Back-in-stock sign-ups not yet sent. */
  alerts: ReportAlert[];
  /** The daily tallies of the last 90 days: shop pages, the shop section and the whole site. */
  days: ReportDay[];
  /** The last day the daily tallies have counted (analytics_daily_state), or null. */
  countedThrough: string | null;
};

export type ShopReport = {
  generatedAt: string;
  months: { month: string; orders: number; revenueCents: number; averageCents: number; refunded: number }[];
  buyers: { buyers: number; repeat: number; repeatPct: number | null; medianDaysToSecond: number | null };
  checkout30: { started: number; paid: number; abandoned: number; open: number; abandonedPct: number | null };
  carts: { touched7: number; touched30: number };
  /**
   * Product views in the apps, all products together: the apps open every
   * product at /shop/icons/detail?slug=..., and the daily tallies keep the
   * path without its query, so these cannot be told apart by product.
   */
  appProductViews: { views7: number; views30: number; views90: number };
  /** Views and visits are counted by day, through this day. */
  countedThrough: string | null;
  weeks: { from: string; shopVisits: number; siteVisits: number; sharePct: number | null }[];
  products: {
    slug: string;
    title: string;
    stock: string | null;
    views7: number;
    views30: number;
    views90: number;
    carts30: number;
    waiting: number;
    orders30: number;
    units30: number;
  }[];
  note: string;
};

/** The one address the apps open every product at (lib/shop/productHref.ts). */
const APP_DETAIL = "detail";

const kept = (o: ReportOrder) => o.payment_status === "paid" || o.payment_status === "refunded";
const pct = (n: number, d: number) => (d > 0 ? Math.round((n / d) * 1000) / 10 : null);

/** Every kind a piece's address can stand under (lib/shop/address.ts), icons among them. */
const KINDS: ReadonlySet<string> = new Set(kindsOf(Object.keys(CATEGORY_LABELS)));

/**
 * The product's slug a shop path opens, or null: a piece at its own address, /shop/<kind>/<address>, or at the old
 * /shop/icons/<slug> (2026-12-19). The apps' /shop/icons/detail answers "detail", counted as the apps' views below.
 */
export function productSlugOf(path: string): string | null {
  const m = /^\/shop\/icons\/detail\/?(?:[?#]|$)/.exec(path);
  if (m) return APP_DETAIL;
  return pieceSlugOfPath(path, KINDS);
}

/** The slugs a cart holds (shop_carts.items: [{slug, quantity, ...}]). */
function cartSlugs(items: unknown): Set<string> {
  const out = new Set<string>();
  if (!Array.isArray(items)) return out;
  for (const it of items) {
    const slug = (it as { slug?: unknown } | null)?.slug;
    if (typeof slug === "string") out.add(slug);
  }
  return out;
}

function median(xs: number[]): number | null {
  if (xs.length === 0) return null;
  const s = [...xs].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : Math.round((s[mid - 1] + s[mid]) / 2);
}

export function buildShopReport(input: ShopReportInputs): ShopReport {
  const { now } = input;
  const since = (days: number) => now - days * DAY;
  const at = (s: string) => Date.parse(s);
  const orders = input.orders.filter((o) => !isOwnTestOrder(o));
  const realIds = new Set(orders.map((o) => o.id));

  // Orders by month: the last 12 calendar months (UTC), the current one last.
  const nowDate = new Date(now);
  const months: ShopReport["months"] = [];
  for (let back = 11; back >= 0; back -= 1) {
    const d = new Date(Date.UTC(nowDate.getUTCFullYear(), nowDate.getUTCMonth() - back, 1));
    const key = d.toISOString().slice(0, 7);
    const inMonth = orders.filter((o) => kept(o) && o.created_at.slice(0, 7) === key);
    const paid = inMonth.filter((o) => o.payment_status === "paid");
    const revenueCents = paid.reduce((s, o) => s + o.total_cents, 0);
    months.push({
      month: key,
      orders: paid.length,
      revenueCents,
      averageCents: paid.length ? Math.round(revenueCents / paid.length) : 0,
      refunded: inMonth.length - paid.length,
    });
  }

  // Buyers: by account, or by email for a guest. A refunded order still bought.
  const byBuyer = new Map<string, number[]>();
  for (const o of orders) {
    if (!kept(o)) continue;
    const key = o.user_id ?? (o.email ? `e:${o.email.trim().toLowerCase()}` : `o:${o.id}`);
    const list = byBuyer.get(key) ?? [];
    list.push(at(o.created_at));
    byBuyer.set(key, list);
  }
  const gaps: number[] = [];
  let repeat = 0;
  for (const times of byBuyer.values()) {
    if (times.length < 2) continue;
    repeat += 1;
    const [a, b] = [...times].sort((x, y) => x - y);
    gaps.push(Math.round((b - a) / DAY));
  }

  // The checkout, 30 days: as the admin's Revenue tab counts it.
  const recent = orders.filter((o) => at(o.created_at) >= since(30));
  const ab = abandonmentStats(recent, now);

  // Carts.
  const carts7 = input.carts.filter((c) => at(c.updated_at) >= since(7) && cartSlugs(c.items).size > 0);
  const carts30 = input.carts.filter((c) => at(c.updated_at) >= since(30) && cartSlugs(c.items).size > 0);

  // Shop visits by week, from the daily tallies: sessions that opened the
  // shop (its section), beside the site's, the last 4 weeks.
  const dayOf = (ms: number) => new Date(ms).toISOString().slice(0, 10);
  const weeks: ShopReport["weeks"] = [];
  for (let w = 3; w >= 0; w -= 1) {
    const from = dayOf(since(7 * (w + 1)));
    const to = dayOf(since(7 * w));
    const inWeek = input.days.filter((d) => d.day >= from && d.day < to);
    const shop = inWeek.filter((d) => d.level === "section" && d.key === "shop").reduce((n, d) => n + d.new_visitors, 0);
    const site = inWeek.filter((d) => d.level === "all").reduce((n, d) => n + d.new_visitors, 0);
    weeks.push({ from, shopVisits: shop, siteVisits: site, sharePct: pct(shop, site) });
  }

  // Each product.
  const paidRecentIds = new Set(recent.filter((o) => o.payment_status === "paid").map((o) => o.id));
  const products = input.products.map((p) => {
    const views = input.days.filter((d) => d.level === "page" && productSlugOf(d.key) === p.slug);
    const viewsSince = (days: number) =>
      views.filter((d) => d.day >= dayOf(since(days))).reduce((n, d) => n + d.views, 0);
    const items = input.items.filter(
      (i) => i.product_id === p.id && realIds.has(i.order_id) && paidRecentIds.has(i.order_id),
    );
    return {
      slug: p.slug,
      title: p.title,
      stock: p.inventory_status,
      views7: viewsSince(7),
      views30: viewsSince(30),
      views90: viewsSince(90),
      carts30: carts30.filter((c) => cartSlugs(c.items).has(p.slug)).length,
      waiting: input.alerts.filter((a) => a.product_id === p.id).length,
      orders30: new Set(items.map((i) => i.order_id)).size,
      units30: items.reduce((s, i) => s + i.quantity, 0),
    };
  });
  products.sort((a, b) => b.views30 - a.views30);

  const appDays = input.days.filter((d) => d.level === "page" && productSlugOf(d.key) === APP_DETAIL);
  const appSince = (days: number) =>
    appDays.filter((d) => d.day >= dayOf(since(days))).reduce((n, d) => n + d.views, 0);

  return {
    generatedAt: new Date(now).toISOString(),
    months,
    buyers: {
      buyers: byBuyer.size,
      repeat,
      repeatPct: pct(repeat, byBuyer.size),
      medianDaysToSecond: median(gaps),
    },
    checkout30: {
      started: ab.decided + ab.open,
      paid: ab.converted,
      abandoned: ab.abandoned,
      open: ab.open,
      abandonedPct: ab.abandonmentRate === null ? null : Math.round(ab.abandonmentRate * 1000) / 10,
    },
    carts: { touched7: carts7.length, touched30: carts30.length },
    appProductViews: { views7: appSince(7), views30: appSince(30), views90: appSince(90) },
    countedThrough: input.countedThrough,
    weeks,
    products,
    note: "Real paid orders only; his test orders left out; the products' sold counts and reviews never read.",
  };
}
