import { NextResponse } from "next/server";
import { z } from "zod";

import { getAdminUser } from "@/lib/admin/access";
import { statusAfter } from "@/lib/shop/stockPlan";
import { stockFromRows, type BoxNeed, type MediaRow, type ProductRow, type SoldLine, type StockOrderRow, type TakenRow, type VariantRow } from "@/lib/shop/stockRows";
import type { ShopInventoryStatus } from "@/lib/shop/types";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * The shop's stock, for the admin (docs/plans/shop/stock.md; supabase/migrations/20261219031042_shop_stock.sql). GET
 * reads every piece with its count, the month's sales, the buyers waiting, the EIKON Box's need and what one cost, and
 * the purchases from the supplier; POST makes one change: a purchase put on order, one received (its pieces join the
 * count, and a special order turns to ready to ship), one taken back while still on order, or a recount. Admin only;
 * the service role; readers never reach it.
 */

type Admin = ReturnType<typeof createAdminClient>;
const STOCK_SQL = "20261219031042_shop_stock.sql";
const NOT_RUN = /shop_stock_|variant_id|does not exist|schema cache/i;
const TO_PACK = ["owed", "claimed"];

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
    const products = await rows<ProductRow>(
      admin.from("shop_products").select("id, slug, title, inventory_status, quantity_available").eq("status", "published").is("deleted_at", null).order("title"),
    );
    const ids = products.map((p) => p.id);
    const [variants, media, orders, sourcing, box] = await Promise.all([
      ids.length ? rows<VariantRow>(admin.from("shop_product_variants").select("id, product_id, label, inventory_status, quantity_available, active").in("product_id", ids)) : [],
      ids.length ? rows<MediaRow>(admin.from("shop_product_media").select("product_id, media_url, position").in("product_id", ids)) : [],
      rows<StockOrderRow>(admin.from("shop_stock_orders").select("id, product_id, variant_id, qty, paid_cents, ordered_at, received_at").order("ordered_at", { ascending: false }).limit(1000)),
      ids.length ? rows<{ product_id: string; supplier_cost_cents: number | null }>(admin.from("shop_product_sourcing").select("product_id, supplier_cost_cents").in("product_id", ids)) : [],
      boxNeeds(admin),
    ]);
    const { sold, taken } = await soldAndTaken(admin, now);
    const supplierCost = new Map(sourcing.filter((s) => s.supplier_cost_cents != null).map((s) => [s.product_id, s.supplier_cost_cents as number]));
    return NextResponse.json(stockFromRows({ now, products, variants, media, sold, taken, orders, supplierCost, box }));
  } catch (e) {
    // A failed read is a 500, never an empty shelf; before its SQL has run, it says so.
    const message = (e as Error).message;
    return NextResponse.json({ error: NOT_RUN.test(message) ? `Run the stock SQL first (${STOCK_SQL}).` : message }, { status: 500 });
  }
}

/** The month's sales (paid in 30 days), the paid orders still at the sourcing stage, and what the shelf gave them. */
async function soldAndTaken(admin: Admin, now: Date): Promise<{ sold: SoldLine[]; taken: TakenRow[] }> {
  const since = new Date(now.getTime() - 30 * 86_400_000).toISOString();
  const [recent, sourcing] = await Promise.all([
    rows<{ id: string; paid_at: string | null; fulfillment_status: string }>(
      admin.from("shop_orders").select("id, paid_at, fulfillment_status").eq("payment_status", "paid").gte("paid_at", since),
    ),
    rows<{ id: string; paid_at: string | null; fulfillment_status: string }>(
      admin.from("shop_orders").select("id, paid_at, fulfillment_status").eq("payment_status", "paid").eq("fulfillment_status", "supplier_order_needed"),
    ),
  ]);
  const byId = new Map([...recent, ...sourcing].map((o) => [o.id, o]));
  if (byId.size === 0) return { sold: [], taken: [] };
  const orderIds = [...byId.keys()];
  const [items, taken] = await Promise.all([
    rows<{ order_id: string; product_id: string | null; variant_id: string | null; quantity: number }>(
      admin.from("shop_order_items").select("order_id, product_id, variant_id, quantity").in("order_id", orderIds),
    ),
    rows<TakenRow>(admin.from("shop_stock_moves").select("order_id, product_id, variant_id, delta").eq("reason", "sale").in("order_id", orderIds)),
  ]);
  const sold: SoldLine[] = items.map((i) => {
    const o = byId.get(i.order_id);
    return { ...i, paid_at: o?.paid_at ?? null, fulfillment_status: o?.fulfillment_status ?? "" };
  });
  return { sold, taken };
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

const uuid = z.string().uuid();
const action = z.discriminatedUnion("action", [
  z.object({ action: z.literal("order"), product_id: uuid, variant_id: uuid.nullable().optional(), qty: z.number().int().min(1).max(100_000), paid_cents: z.number().int().min(0).max(100_000_000).nullable().optional() }),
  z.object({ action: z.literal("receive"), order_id: uuid }),
  z.object({ action: z.literal("cancel"), order_id: uuid }),
  z.object({ action: z.literal("recount"), product_id: uuid, variant_id: uuid.nullable().optional(), count: z.number().int().min(0).max(1_000_000) }),
]);

export async function POST(req: Request) {
  if (!(await getAdminUser())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const parsed = action.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid change." }, { status: 400 });
  const p = parsed.data;
  const admin = createAdminClient();
  const fail = (m: string, status = 500) => NextResponse.json({ error: NOT_RUN.test(m) ? `Run the stock SQL first (${STOCK_SQL}).` : m }, { status });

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
    // Marked received once: a second tap finds it received and changes nothing.
    const { data: got, error } = await admin
      .from("shop_stock_orders")
      .update({ received_at: new Date().toISOString() })
      .eq("id", p.order_id)
      .is("received_at", null)
      .select("id, product_id, variant_id, qty");
    if (error) return fail(error.message);
    const order = got?.[0] as { id: string; product_id: string; variant_id: string | null; qty: number } | undefined;
    if (!order) return fail("That purchase is already received.", 409);
    const moved = await moveCount(admin, order.product_id, order.variant_id, (n) => n + order.qty);
    if ("error" in moved) {
      await admin.from("shop_stock_orders").update({ received_at: null }).eq("id", order.id);
      return fail(moved.error);
    }
    await admin.from("shop_stock_moves").insert({ product_id: order.product_id, variant_id: order.variant_id, delta: order.qty, reason: "receive", stock_order_id: order.id });
    return NextResponse.json({ ok: true, count: moved.count, status: moved.status });
  }

  // recount
  const moved = await moveCount(admin, p.product_id, p.variant_id ?? null, () => p.count);
  if ("error" in moved) return fail(moved.error);
  if (moved.delta) await admin.from("shop_stock_moves").insert({ product_id: p.product_id, variant_id: p.variant_id ?? null, delta: moved.delta, reason: "set" });
  return NextResponse.json({ ok: true, count: moved.count, status: moved.status });
}

/**
 * A piece's count changed, on its type or its product, and its status by the rule (a special order that has pieces
 * again is ready to ship; one in hand at none is a special order). Read and written as one guarded step: the write
 * matches only the count it read, so two changes at once never undo each other (one retry, then a refusal).
 */
async function moveCount(
  admin: Admin,
  productId: string,
  variantId: string | null,
  next: (count: number) => number,
): Promise<{ count: number; status: ShopInventoryStatus; delta: number } | { error: string }> {
  const table = variantId ? "shop_product_variants" : "shop_products";
  const id = variantId ?? productId;
  for (let attempt = 0; attempt < 2; attempt++) {
    const { data, error } = await admin.from(table).select("quantity_available, inventory_status").eq("id", id).single();
    if (error) return { error: error.message };
    const was = data as { quantity_available: number | null; inventory_status: ShopInventoryStatus };
    const before = Math.max(0, was.quantity_available ?? 0);
    const count = Math.max(0, next(before));
    const status = statusAfter(was.inventory_status, count);
    let write = admin.from(table).update({ quantity_available: count, inventory_status: status, updated_at: new Date().toISOString() }).eq("id", id);
    write = was.quantity_available == null ? write.is("quantity_available", null) : write.eq("quantity_available", was.quantity_available);
    const { data: hit, error: werr } = await write.select("id");
    if (werr) return { error: werr.message };
    if (hit?.length) return { count, status, delta: count - (was.quantity_available ?? 0) };
  }
  return { error: "The count changed while saving; try again." };
}
