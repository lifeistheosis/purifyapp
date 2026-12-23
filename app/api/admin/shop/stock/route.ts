import { NextResponse } from "next/server";
import { z } from "zod";

import { getAdminUser } from "@/lib/admin/access";
import type { StageEvent } from "@/lib/shop/funnel";
import { leftHere, NOT_POSTED, shareOut, stillTaken, type Short } from "@/lib/shop/stockPlan";
import { giveToBuyers, moveShopCount } from "@/lib/shop/stockShelf";
import { stockFromRows, type BoxNeed, type MediaRow, type ProductRow, type SoldLine, type StockOrderRow, type TakenRow, type VariantRow } from "@/lib/shop/stockRows";
import { stockSqlMissing } from "@/lib/shop/sqlMissing";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * The shop's stock, for the admin (docs/plans/shop/stock.md; supabase/migrations/20261219031042_shop_stock.sql). GET
 * reads every piece with its count, the month's sales, the buyers waiting, the EIKON Box's need and what one cost, and
 * the purchases from the supplier; POST makes one change: a purchase put on order, one received (the buyers who are
 * short have theirs first, and what is left joins the count: a special order turns to ready to ship), one taken back
 * while still on order, units already here put aside for a buyer, what a refunded order never got put back, or a
 * recount. Admin only; the service role; readers never reach it.
 */

type Admin = ReturnType<typeof createAdminClient>;
const STOCK_SQL = "20261219031042_shop_stock.sql";
const TO_PACK = ["owed", "claimed"];
const PRODUCT = "id, slug, title, inventory_status, quantity_available, price_cents";
/** A paid order still to be bought from the supplier: its buyer waits. */
const SOURCING = "supplier_order_needed";
/** The stages an arrival may be for: every one not posted, but "pending", whose units the shelf gave when it was paid. */
const STILL_COMING = NOT_POSTED.filter((s) => s !== "pending");

async function rows<T>(q: PromiseLike<{ data: T[] | null; error: { message: string } | null }>): Promise<T[]> {
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function GET() {
  if (!(await getAdminUser())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const admin = createAdminClient();
  const now = new Date();
  try {
    const [published, orders, box, { sold, taken }, back] = await Promise.all([
      rows<ProductRow>(admin.from("shop_products").select(PRODUCT).eq("status", "published").is("deleted_at", null).order("title")),
      rows<StockOrderRow>(admin.from("shop_stock_orders").select("id, product_id, variant_id, qty, paid_cents, ordered_at, received_at").order("ordered_at", { ascending: false }).limit(1000)),
      boxNeeds(admin),
      soldAndTaken(admin, now),
      fromRefunds(admin),
    ]);
    // A piece taken off sale while someone waits for it, or one is on its way or back, is still his to buy or receive.
    const onSale = new Set(published.map((p) => p.id));
    const asked = [...sold.filter((l) => l.fulfillment_status === SOURCING).map((l) => l.product_id), ...orders.filter((o) => !o.received_at).map((o) => o.product_id), ...back.map((b) => b.product_id)];
    const missing = [...new Set(asked)].filter((id): id is string => id != null && !onSale.has(id));
    const off = missing.length ? await rows<ProductRow>(admin.from("shop_products").select(PRODUCT).in("id", missing).order("title")) : [];
    const products = [...published, ...off.map((p) => ({ ...p, off_sale: true }))];
    const ids = products.map((p) => p.id);
    const [variants, media, sourcing] = await Promise.all([
      ids.length ? rows<VariantRow>(admin.from("shop_product_variants").select("id, product_id, label, inventory_status, quantity_available, active, is_default, price_cents, options, media_id").in("product_id", ids).order("position")) : [],
      ids.length ? rows<MediaRow>(admin.from("shop_product_media").select("id, product_id, media_url, sort_order, is_primary, option_value").in("product_id", ids)) : [],
      ids.length ? rows<{ product_id: string; supplier_cost_cents: number | null }>(admin.from("shop_product_sourcing").select("product_id, supplier_cost_cents").in("product_id", ids)) : [],
    ]);
    const supplierCost = new Map(sourcing.filter((s) => s.supplier_cost_cents != null).map((s) => [s.product_id, s.supplier_cost_cents as number]));
    return NextResponse.json(stockFromRows({ now, products, variants, media, sold, taken, back, orders, supplierCost, box }));
  } catch (e) {
    // A failed read is a 500, never an empty shelf; before its SQL has run, it says so.
    const message = (e as Error).message;
    // Only the stock's own tables missing mean its SQL has not run; any other fault shows its own words (lib/shop/sqlMissing.ts).
    return NextResponse.json({ error: stockSqlMissing(message) ? `Run the stock SQL first (${STOCK_SQL}).` : message }, { status: 500 });
  }
}

/** The month's sales (paid in 30 days), the paid orders not posted yet, and what the shelf gave them. */
async function soldAndTaken(admin: Admin, now: Date): Promise<{ sold: SoldLine[]; taken: TakenRow[] }> {
  const since = new Date(now.getTime() - 30 * 86_400_000).toISOString();
  const [recent, sourcing] = await Promise.all([
    rows<{ id: string; paid_at: string | null; fulfillment_status: string }>(
      admin.from("shop_orders").select("id, paid_at, fulfillment_status").eq("payment_status", "paid").gte("paid_at", since),
    ),
    rows<{ id: string; paid_at: string | null; fulfillment_status: string }>(
      admin.from("shop_orders").select("id, paid_at, fulfillment_status").eq("payment_status", "paid").in("fulfillment_status", [...NOT_POSTED]),
    ),
  ]);
  const byId = new Map([...recent, ...sourcing].map((o) => [o.id, o]));
  if (byId.size === 0) return { sold: [], taken: [] };
  const orderIds = [...byId.keys()];
  const [items, taken] = await Promise.all([
    rows<{ order_id: string; product_id: string | null; variant_id: string | null; quantity: number }>(
      admin.from("shop_order_items").select("order_id, product_id, variant_id, quantity").in("order_id", orderIds),
    ),
    takenBy(admin, orderIds),
  ]);
  const sold: SoldLine[] = items.map((i) => {
    const o = byId.get(i.order_id);
    return { ...i, paid_at: o?.paid_at ?? null, fulfillment_status: o?.fulfillment_status ?? "" };
  });
  return { sold, taken };
}

const TOOK = "order_id, product_id, variant_id, delta, at";

async function stepsOf(admin: Admin, orderIds: string[]): Promise<StageEvent[]> {
  return rows<StageEvent>(admin.from("shop_order_events").select("order_id, from_status, to_status, at").in("order_id", orderIds));
}

/** What these orders took from the shelf and still have. */
async function takenBy(admin: Admin, orderIds: string[]): Promise<TakenRow[]> {
  const [taken, steps] = await Promise.all([rows<TakenRow>(admin.from("shop_stock_moves").select(TOOK).eq("reason", "sale").in("order_id", orderIds)), stepsOf(admin, orderIds)]);
  return stillTaken(taken, steps);
}

/** What orders refunded before they were posted never got: here, and nobody's, until he puts it back or says it is not here. */
async function fromRefunds(admin: Admin): Promise<(BoxNeed & { order_id: string })[]> {
  const orders = await rows<{ id: string }>(admin.from("shop_orders").select("id").eq("payment_status", "refunded").is("outbound_tracking", null));
  if (!orders.length) return [];
  const ids = orders.map((o) => o.id);
  const [moves, steps] = await Promise.all([rows<TakenRow & { reason: string }>(admin.from("shop_stock_moves").select(`${TOOK}, reason`).in("reason", ["sale", "return"]).in("order_id", ids)), stepsOf(admin, ids)]);
  // His answer names the piece's type, which the order may not have (a piece given its types since).
  const same = (a: TakenRow, b: TakenRow) => a.order_id === b.order_id && a.product_id === b.product_id && (a.variant_id === b.variant_id || b.variant_id === null || a.variant_id === null);
  const answered = moves.filter((m) => m.reason === "return");
  return leftHere(stillTaken(moves.filter((m) => m.reason === "sale"), steps), steps)
    .filter((t) => !answered.some((a) => same(a, t)))
    .map((t) => ({ order_id: t.order_id, product_id: t.product_id, variant_id: t.variant_id, qty: -t.delta }));
}

/** What the open month's EIKON Boxes still take of each shop piece: the boxes not yet packed, their goods that are pieces. */
async function boxNeeds(admin: Admin): Promise<BoxNeed[]> {
  const drops = await rows<{ id: string }>(admin.from("eikon_drops").select("id").eq("status", "open"));
  if (drops.length === 0) return [];
  const dropIds = drops.map((d) => d.id);
  const [claims, lines, items] = await Promise.all([
    rows<{ id: string; drop_id: string; own_box: boolean }>(admin.from("eikon_drop_claims").select("id, drop_id, own_box").in("drop_id", dropIds).in("status", TO_PACK)),
    rows<{ drop_id: string; claim_id: string | null; item_id: string; qty: number }>(admin.from("eikon_box_items").select("drop_id, claim_id, item_id, qty").in("drop_id", dropIds)),
    rows<{ id: string; product_id: string | null; variant_id: string | null }>(admin.from("eikon_stock_items").select("id, product_id, variant_id").not("product_id", "is", null)),
  ]);
  const piece = new Map(items.map((i) => [i.id, i]));
  const out: BoxNeed[] = [];
  for (const c of claims) {
    const own = lines.filter((l) => l.drop_id === c.drop_id && l.claim_id === c.id);
    const take = c.own_box ? own : lines.filter((l) => l.drop_id === c.drop_id && l.claim_id === null);
    for (const l of take) {
      const p = piece.get(l.item_id);
      if (p?.product_id) out.push({ product_id: p.product_id, variant_id: p.variant_id, qty: l.qty });
    }
  }
  return out;
}

/**
 * The main type of a piece that has types, or null. A purchase loses its type when that type is deleted (the column is
 * "on delete set null"); its pieces join the main type's count, where the page shows them, not the listing's unseen one.
 */
async function mainType(admin: Admin, productId: string): Promise<string | null> {
  const types = await rows<{ id: string; is_default: boolean | null }>(admin.from("shop_product_variants").select("id, is_default").eq("product_id", productId).eq("active", true).order("position"));
  return (types.find((t) => t.is_default) ?? types[0])?.id ?? null;
}

/** Whether a row is this piece's: of its type, or of the main type where the row names none (stockRows.ts reads them so). */
async function rowsOf(admin: Admin, productId: string, variantId: string | null) {
  const main = variantId ? await mainType(admin, productId) : null;
  return (r: { product_id: string; variant_id: string | null }) => r.product_id === productId && (r.variant_id === variantId || (r.variant_id === null && variantId === main));
}

/**
 * The paid orders short of a piece, at the stages asked for. An order he has marked bought, or on its way to him, is
 * still short until its units are here; "To buy" counts only those not bought, and an arrival is for them all.
 */
async function shortOf(admin: Admin, productId: string, variantId: string | null, stages: readonly string[]): Promise<Short[]> {
  const orders = await rows<{ id: string; paid_at: string | null }>(admin.from("shop_orders").select("id, paid_at").eq("payment_status", "paid").in("fulfillment_status", [...stages]));
  if (!orders.length) return [];
  const ids = orders.map((o) => o.id);
  const [mine, items, taken] = await Promise.all([
    rowsOf(admin, productId, variantId),
    rows<{ order_id: string; product_id: string; variant_id: string | null; quantity: number }>(admin.from("shop_order_items").select("order_id, product_id, variant_id, quantity").eq("product_id", productId).in("order_id", ids)),
    takenBy(admin, ids),
  ]);
  return orders
    .map((o) => ({
      orderId: o.id,
      paidAt: o.paid_at,
      left: items.filter((i) => i.order_id === o.id && mine(i)).reduce((n, i) => n + i.quantity, 0) + taken.filter((t) => t.order_id === o.id && mine(t)).reduce((n, t) => n + t.delta, 0),
    }))
    .filter((s) => s.left > 0);
}

const uuid = z.string().uuid();
const action = z.discriminatedUnion("action", [
  z.object({ action: z.literal("order"), product_id: uuid, variant_id: uuid.nullable().optional(), qty: z.number().int().min(1).max(100_000), paid_cents: z.number().int().min(0).max(100_000_000).nullable().optional() }),
  z.object({ action: z.literal("receive"), order_id: uuid }),
  z.object({ action: z.literal("cancel"), order_id: uuid }),
  z.object({ action: z.literal("aside"), product_id: uuid, variant_id: uuid.nullable().optional() }),
  z.object({ action: z.literal("back"), product_id: uuid, variant_id: uuid.nullable().optional(), here: z.boolean() }),
  z.object({ action: z.literal("recount"), product_id: uuid, variant_id: uuid.nullable().optional(), count: z.number().int().min(0).max(1_000_000) }),
]);

export async function POST(req: Request) {
  if (!(await getAdminUser())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const parsed = action.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid change." }, { status: 400 });
  const p = parsed.data;
  const admin = createAdminClient();
  const fail = (m: string, status = 500) => NextResponse.json({ error: stockSqlMissing(m) ? `Run the stock SQL first (${STOCK_SQL}).` : m }, { status });

  if (p.action === "order") {
    const { error } = await admin.from("shop_stock_orders").insert({ product_id: p.product_id, variant_id: p.variant_id ?? null, qty: p.qty, paid_cents: p.paid_cents ?? null });
    return error ? fail(error.message) : NextResponse.json({ ok: true });
  }

  if (p.action === "cancel") {
    // Only a purchase still on order is taken back; one received is in the count, and a recount changes it.
    const { data, error } = await admin.from("shop_stock_orders").delete().eq("id", p.order_id).is("received_at", null).select("id");
    if (error) return fail(error.message);
    return data?.length ? NextResponse.json({ ok: true }) : fail("Only a purchase still on order can be taken back.", 409);
  }

  if (p.action === "receive") {
    try {
      const [order] = await rows<{ id: string; product_id: string; variant_id: string | null; qty: number }>(
        admin.from("shop_stock_orders").select("id, product_id, variant_id, qty").eq("id", p.order_id).is("received_at", null),
      );
      if (!order) return fail("That purchase is already received.", 409);
      const variant = order.variant_id ?? (await mainType(admin, order.product_id));
      const give = shareOut(order.qty, await shortOf(admin, order.product_id, variant, STILL_COMING));
      // Marked received once: a second tap finds it received and changes nothing.
      const got = await rows<{ id: string }>(admin.from("shop_stock_orders").update({ received_at: new Date().toISOString() }).eq("id", order.id).is("received_at", null).select("id"));
      if (!got.length) return fail("That purchase is already received.", 409);
      const moved = await giveToBuyers(admin, order.product_id, variant, give, [{ qty: order.qty, reason: "receive", stock_order_id: order.id }]);
      if ("error" in moved) {
        await admin.from("shop_stock_orders").update({ received_at: null }).eq("id", order.id);
        return fail(moved.error);
      }
      return NextResponse.json({ ok: true, count: moved.count, status: moved.status, given: give.reduce((n, g) => n + g.qty, 0) });
    } catch (e) {
      return fail((e as Error).message);
    }
  }

  if (p.action === "aside") {
    // Already here, and someone waits: theirs from now on, so the shop stops selling it.
    try {
      const variant = p.variant_id ?? null;
      const [piece] = await rows<{ quantity_available: number | null }>(admin.from(variant ? "shop_product_variants" : "shop_products").select("quantity_available").eq("id", variant ?? p.product_id));
      const give = shareOut(piece?.quantity_available ?? 0, await shortOf(admin, p.product_id, variant, [SOURCING]));
      if (!give.length) return fail("Nobody waits for one that is here.", 409);
      const moved = await giveToBuyers(admin, p.product_id, variant, give);
      if ("error" in moved) return fail(moved.error);
      return NextResponse.json({ ok: true, count: moved.count, status: moved.status, given: give.reduce((n, g) => n + g.qty, 0) });
    } catch (e) {
      return fail((e as Error).message);
    }
  }

  if (p.action === "back") {
    try {
      const variant = p.variant_id ?? null;
      const mine = await rowsOf(admin, p.product_id, variant);
      const left = (await fromRefunds(admin)).filter(mine);
      if (!left.length) return fail("Nothing of it is back from a refund.", 409);
      if (!p.here) {
        const { error } = await admin.from("shop_stock_moves").insert(left.map((l) => ({ product_id: l.product_id, variant_id: l.variant_id, delta: 0, reason: "return", order_id: l.order_id })));
        return error ? fail(error.message) : NextResponse.json({ ok: true });
      }
      const give = shareOut(left.reduce((n, l) => n + l.qty, 0), await shortOf(admin, p.product_id, variant, STILL_COMING));
      const moved = await giveToBuyers(admin, p.product_id, variant, give, left.map((l) => ({ qty: l.qty, reason: "return", order_id: l.order_id })));
      if ("error" in moved) return fail(moved.error);
      return NextResponse.json({ ok: true, count: moved.count, status: moved.status, given: give.reduce((n, g) => n + g.qty, 0) });
    } catch (e) {
      return fail((e as Error).message);
    }
  }

  // recount
  const moved = await moveShopCount(admin, p.product_id, p.variant_id ?? null, () => p.count, { reason: "set" });
  if ("error" in moved) return fail(moved.error);
  return NextResponse.json({ ok: true, count: moved.count, status: moved.status });
}
