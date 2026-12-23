import "server-only";

import { stockSqlMissing } from "./sqlMissing";
import { firstPhotos, pieceKey, type MediaRow } from "./stockRows";
import { statusAfter } from "./stockPlan";
import type { ShopInventoryStatus } from "./types";
import type { createAdminClient } from "@/lib/supabase/admin";

/**
 * One shelf for the shop and the EIKON Box (docs/plans/shop/stock.md; his word, 2026-12-19: "part of the whole system
 * ... join it to what exists (the EIKON Box stock and purchases, orders, the product pages)"). A shop piece's count is
 * the shop's own (on its product, or its type); the box's goods that are shop pieces read and change that count, never
 * one of their own. Server only; the service role.
 */

type Admin = ReturnType<typeof createAdminClient>;

/** A shop piece as the box sees it: its link, its name, its picture, its count and what one cost. */
export type ShelfPiece = {
  key: string;
  product_id: string;
  variant_id: string | null;
  name: string;
  photo_url: string | null;
  count: number;
  unit_cost_cents: number | null;
};

/**
 * A piece's count changed, on its type or its product, its status by the rule (a special order that has pieces again
 * is ready to ship; one in hand at none is a special order), and the change written with its reason. Read and written
 * as one guarded step: the write matches only the count it read, so two changes at once never undo each other (one
 * retry, then a refusal). `floor` refuses a change that would take the count below what is there (packing a box).
 */
export async function moveShopCount(
  admin: Admin,
  productId: string,
  variantId: string | null,
  next: (count: number) => number,
  move: { reason: "receive" | "set" | "box" | "unbox"; claim_id?: string | null; stock_order_id?: string | null } | null,
  opts: { refuseBelowZero?: boolean } = {},
): Promise<{ count: number; status: ShopInventoryStatus; delta: number } | { error: string }> {
  const table = variantId ? "shop_product_variants" : "shop_products";
  const id = variantId ?? productId;
  for (let attempt = 0; attempt < 2; attempt++) {
    const { data, error } = await admin.from(table).select("quantity_available, inventory_status").eq("id", id).single();
    if (error) return { error: error.message };
    const was = data as { quantity_available: number | null; inventory_status: ShopInventoryStatus };
    const before = Math.max(0, was.quantity_available ?? 0);
    const wanted = next(before);
    if (opts.refuseBelowZero && wanted < 0) return { error: "Short on the shelf." };
    const count = Math.max(0, wanted);
    const status = statusAfter(was.inventory_status, count);
    let write = admin.from(table).update({ quantity_available: count, inventory_status: status, updated_at: new Date().toISOString() }).eq("id", id);
    write = was.quantity_available == null ? write.is("quantity_available", null) : write.eq("quantity_available", was.quantity_available);
    const { data: hit, error: werr } = await write.select("id");
    if (werr) return { error: werr.message };
    if (hit?.length) {
      const delta = count - (was.quantity_available ?? 0);
      if (move && delta) {
        await admin.from("shop_stock_moves").insert({
          product_id: productId,
          variant_id: variantId,
          delta,
          reason: move.reason,
          claim_id: move.claim_id ?? null,
          stock_order_id: move.stock_order_id ?? null,
        });
      }
      return { count, status, delta };
    }
  }
  return { error: "The count changed while saving; try again." };
}

/** Units that come in: a purchase that arrived, or what a refunded order never got. */
export type CameIn = { qty: number; reason: "receive" | "return"; order_id?: string; stock_order_id?: string };

/**
 * Units given to the buyers who are short, with any that came in the same change: each buyer's are written against
 * their order, as a sale's are, so the shop never sells them to another. The count moves once, by what is left over.
 * The record is written first and taken back if the count does not move, so neither ever stands alone.
 */
export async function giveToBuyers(
  admin: Admin,
  productId: string,
  variantId: string | null,
  give: readonly { orderId: string; qty: number }[],
  came: readonly CameIn[] = [],
): Promise<{ count: number; status: ShopInventoryStatus; delta: number } | { error: string }> {
  const piece = { product_id: productId, variant_id: variantId };
  const moves = [
    ...came.map((c) => ({ ...piece, delta: c.qty, reason: c.reason, order_id: c.order_id ?? null, stock_order_id: c.stock_order_id ?? null })),
    ...give.map((g) => ({ ...piece, delta: -g.qty, reason: "sale", order_id: g.orderId, stock_order_id: null })),
  ];
  const { data, error } = await admin.from("shop_stock_moves").insert(moves).select("id");
  if (error) return { error: error.message };
  const left = came.reduce((n, c) => n + c.qty, 0) - give.reduce((n, g) => n + g.qty, 0);
  const moved = await moveShopCount(admin, productId, variantId, (n) => n + left, null, { refuseBelowZero: true });
  if ("error" in moved) await admin.from("shop_stock_moves").delete().in("id", ((data ?? []) as { id: string }[]).map((m) => m.id));
  return moved;
}

/** Every published shop piece (a product, or each active type), with its count and what one cost. */
export async function shopPieces(admin: Admin): Promise<ShelfPiece[]> {
  const { data: products, error } = await admin
    .from("shop_products")
    .select("id, title, quantity_available")
    .eq("status", "published")
    .is("deleted_at", null)
    .order("title");
  if (error) throw new Error(error.message);
  const ps = (products ?? []) as { id: string; title: string; quantity_available: number | null }[];
  if (ps.length === 0) return [];
  const ids = ps.map((p) => p.id);
  const [variants, media, bought, sourcing] = await Promise.all([
    admin.from("shop_product_variants").select("id, product_id, label, quantity_available, active").in("product_id", ids),
    admin.from("shop_product_media").select("product_id, media_url, sort_order, is_primary").in("product_id", ids),
    admin.from("shop_stock_orders").select("product_id, variant_id, qty, paid_cents"),
    admin.from("shop_product_sourcing").select("product_id, supplier_cost_cents").in("product_id", ids),
  ]);
  for (const r of [variants, media, bought, sourcing]) if (r.error) throw new Error(r.error.message);
  const photo = firstPhotos((media.data ?? []) as MediaRow[]);
  const paid = new Map<string, { qty: number; cents: number }>();
  for (const o of (bought.data ?? []) as { product_id: string; variant_id: string | null; qty: number; paid_cents: number | null }[]) {
    if (o.paid_cents == null) continue;
    const k = pieceKey(o.product_id, o.variant_id);
    const was = paid.get(k) ?? { qty: 0, cents: 0 };
    paid.set(k, { qty: was.qty + o.qty, cents: was.cents + o.paid_cents });
  }
  const supplier = new Map(((sourcing.data ?? []) as { product_id: string; supplier_cost_cents: number | null }[]).map((s) => [s.product_id, s.supplier_cost_cents]));
  const types = new Map<string, { id: string; label: string; quantity_available: number | null }[]>();
  for (const v of (variants.data ?? []) as { id: string; product_id: string; label: string; quantity_available: number | null; active: boolean }[]) {
    if (v.active) types.set(v.product_id, [...(types.get(v.product_id) ?? []), v]);
  }
  const cost = (k: string, productId: string) => {
    const b = paid.get(k);
    return b && b.qty > 0 ? b.cents / b.qty : (supplier.get(productId) ?? null);
  };
  return ps.flatMap((p) => {
    const ts = types.get(p.id) ?? [];
    const rows = ts.length ? ts.map((t) => ({ variant_id: t.id, name: `${p.title} · ${t.label}`, count: t.quantity_available })) : [{ variant_id: null, name: p.title, count: p.quantity_available }];
    return rows.map((r) => {
      const key = pieceKey(p.id, r.variant_id);
      return { key, product_id: p.id, variant_id: r.variant_id, name: r.name, photo_url: photo.get(p.id) ?? null, count: Math.max(0, r.count ?? 0), unit_cost_cents: cost(key, p.id) };
    });
  });
}

/**
 * The box's goods items that are shop pieces, by item id, making one for each published piece that has none (a box
 * item names its piece; eikon_stock_items_piece_idx keeps it one). Null before the stock SQL has run: the box then
 * keeps its own shelf, as before.
 */
export async function linkedPieces(admin: Admin, make: boolean): Promise<Map<string, ShelfPiece> | null> {
  const { data: rows, error } = await admin.from("eikon_stock_items").select("id, product_id, variant_id").not("product_id", "is", null).eq("archived", false);
  // Null only while the stock's own SQL has not run; any other fault is thrown, so the page shows it rather than
  // quietly keeping the box's own shelf (2026-12-22: a wrong photo column did exactly that).
  if (error) {
    if (stockSqlMissing(error.message)) return null;
    throw new Error(error.message);
  }
  let pieces: ShelfPiece[];
  try {
    pieces = await shopPieces(admin);
  } catch (e) {
    if (stockSqlMissing((e as Error).message)) return null;
    throw e;
  }
  const byKey = new Map(pieces.map((p) => [p.key, p]));
  const out = new Map<string, ShelfPiece>();
  const have = new Set<string>();
  for (const r of (rows ?? []) as { id: string; product_id: string; variant_id: string | null }[]) {
    const p = byKey.get(pieceKey(r.product_id, r.variant_id));
    have.add(pieceKey(r.product_id, r.variant_id));
    if (p) out.set(r.id, p);
  }
  if (make) {
    const missing = pieces.filter((p) => !have.has(p.key));
    if (missing.length) {
      const { data: made } = await admin
        .from("eikon_stock_items")
        .insert(missing.map((p) => ({ name: p.name.slice(0, 120), kind: "goods", photo_url: p.photo_url, product_id: p.product_id, variant_id: p.variant_id, on_hand: 0 })))
        .select("id, product_id, variant_id");
      for (const r of (made ?? []) as { id: string; product_id: string; variant_id: string | null }[]) {
        const p = byKey.get(pieceKey(r.product_id, r.variant_id));
        if (p) out.set(r.id, p);
      }
    }
  }
  return out;
}
