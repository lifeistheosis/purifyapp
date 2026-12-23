import type { StockOrder, StockPiece } from "./stockPlan";
import type { ShopInventoryStatus } from "./types";

/**
 * The shop's stock from the database's rows (docs/plans/shop/stock.md): its pieces, each a product or one of its types,
 * with their count, the month's sales, the buyers still waiting, the EIKON Box's need and what one cost; and the
 * purchases from the supplier. Pure, so the route reads and this assembles, and the tests feed it rows.
 */

export type ProductRow = { id: string; slug: string; title: string; inventory_status: ShopInventoryStatus; quantity_available: number | null; price_cents?: number | null };
/** A type's price is its own, or null for the listing's. */
export type VariantRow = { id: string; product_id: string; label: string; inventory_status: ShopInventoryStatus; quantity_available: number | null; active: boolean; price_cents?: number | null };
export type MediaRow = { product_id: string; media_url: string; sort_order: number | null; is_primary?: boolean | null };

/** Each piece's photo: its primary, else its first by sort_order, as the shop shows it. */
export function firstPhotos(media: readonly MediaRow[]): Map<string, string> {
  const photo = new Map<string, string>();
  const order = (m: MediaRow) => (m.is_primary ? -1 : 0) * 1e9 + (m.sort_order ?? 0);
  for (const m of [...media].sort((a, b) => order(a) - order(b))) if (!photo.has(m.product_id)) photo.set(m.product_id, m.media_url);
  return photo;
}
/** A paid order's line, with its order's stage and when it was paid. */
export type SoldLine = { order_id: string; product_id: string | null; variant_id: string | null; quantity: number; paid_at: string | null; fulfillment_status: string };
/** A unit a paid order took from the shelf (shop_stock_moves, reason 'sale'). */
export type TakenRow = { order_id: string; product_id: string; variant_id: string | null; delta: number };
export type StockOrderRow = { id: string; product_id: string; variant_id: string | null; qty: number; paid_cents: number | null; ordered_at: string; received_at: string | null };
/** How many of a box goods item this month's boxes still take, and which shop piece the item is. */
export type BoxNeed = { product_id: string; variant_id: string | null; qty: number };

/** A piece's key: its product, or `product:type`. */
export function pieceKey(productId: string, variantId: string | null | undefined): string {
  return variantId ? `${productId}:${variantId}` : productId;
}

const DAY = 86_400_000;

export function stockFromRows(input: {
  now: Date;
  products: ProductRow[];
  variants: VariantRow[];
  media: MediaRow[];
  sold: SoldLine[];
  taken: TakenRow[];
  orders: StockOrderRow[];
  /** The listing's supplier price, by product, where no purchase has priced it. */
  supplierCost: Map<string, number>;
  box: BoxNeed[];
}): { pieces: StockPiece[]; orders: StockOrder[] } {
  const since = input.now.getTime() - 30 * DAY;
  const photo = new Map<string, string>();
  for (const [id, url] of firstPhotos(input.media)) photo.set(id, url);

  const add = (map: Map<string, number>, key: string, n: number) => map.set(key, (map.get(key) ?? 0) + n);
  const sold30 = new Map<string, number>();
  const waitingAll = new Map<string, number>();
  const takenBy = new Map<string, number>();
  for (const t of input.taken) add(takenBy, `${t.order_id}|${pieceKey(t.product_id, t.variant_id)}`, -t.delta);
  for (const l of input.sold) {
    if (!l.product_id) continue;
    const key = pieceKey(l.product_id, l.variant_id);
    if (l.paid_at && Date.parse(l.paid_at) >= since) add(sold30, key, l.quantity);
    // Still to come from the supplier: a paid order at the sourcing stage, less what the shelf gave it.
    if (l.fulfillment_status === "supplier_order_needed") add(waitingAll, `${l.order_id}|${key}`, l.quantity);
  }
  const waiting = new Map<string, number>();
  for (const [k, qty] of waitingAll) {
    const left = Math.max(0, qty - (takenBy.get(k) ?? 0));
    if (left) add(waiting, k.split("|")[1], left);
  }

  const paid = new Map<string, { qty: number; cents: number }>();
  for (const o of input.orders) {
    if (o.paid_cents == null) continue;
    const key = pieceKey(o.product_id, o.variant_id);
    const was = paid.get(key) ?? { qty: 0, cents: 0 };
    paid.set(key, { qty: was.qty + o.qty, cents: was.cents + o.paid_cents });
  }
  const boxNeeds = new Map<string, number>();
  for (const b of input.box) add(boxNeeds, pieceKey(b.product_id, b.variant_id), b.qty);

  const typesOf = new Map<string, VariantRow[]>();
  for (const v of input.variants) if (v.active) typesOf.set(v.product_id, [...(typesOf.get(v.product_id) ?? []), v]);

  const pieces: StockPiece[] = [];
  for (const p of input.products) {
    const types = typesOf.get(p.id) ?? [];
    const rows = types.length
      ? types.map((v) => ({ variantId: v.id, label: v.label, status: v.inventory_status, inStock: v.quantity_available, price: v.price_cents ?? p.price_cents ?? null }))
      : [{ variantId: null, label: null, status: p.inventory_status, inStock: p.quantity_available, price: p.price_cents ?? null }];
    for (const r of rows) {
      const key = pieceKey(p.id, r.variantId);
      const bought = paid.get(key);
      pieces.push({
        key,
        productId: p.id,
        variantId: r.variantId,
        title: p.title,
        label: r.label,
        photo: photo.get(p.id) ?? null,
        status: r.status,
        inStock: r.inStock,
        soldLast30: sold30.get(key) ?? 0,
        waiting: waiting.get(key) ?? 0,
        boxNeeds: boxNeeds.get(key) ?? 0,
        unitCostCents: bought && bought.qty > 0 ? bought.cents / bought.qty : (input.supplierCost.get(p.id) ?? null),
        priceCents: r.price,
      });
    }
  }
  const orders: StockOrder[] = input.orders.map((o) => ({
    id: o.id,
    key: pieceKey(o.product_id, o.variant_id),
    qty: o.qty,
    paidCents: o.paid_cents,
    orderedAt: o.ordered_at,
    receivedAt: o.received_at,
  }));
  return { pieces, orders };
}
