import { NOT_POSTED, type StockOrder, type StockPiece } from "./stockPlan";
import type { ShopInventoryStatus, ShopProductMedia, ShopProductVariant } from "./types";
import { pictureOf } from "./variants";

/**
 * The shop's stock from the database's rows (docs/plans/shop/stock.md): its pieces, each a product or one of its types,
 * with their count, the month's sales, the buyers still waiting, the EIKON Box's need and what one cost; and the
 * purchases from the supplier. Pure, so the route reads and this assembles, and the tests feed it rows.
 */

export type ProductRow = { id: string; slug: string; title: string; inventory_status: ShopInventoryStatus; quantity_available: number | null; price_cents?: number | null; /** Paused, archived or deleted since. */ off_sale?: boolean };
/** A type's price is its own, or null for the listing's; its photo is the one picked for it, or given to its style. */
export type VariantRow = {
  id: string;
  product_id: string;
  label: string;
  inventory_status: ShopInventoryStatus;
  quantity_available: number | null;
  active: boolean;
  is_default?: boolean | null;
  price_cents?: number | null;
  options?: Record<string, string> | null;
  media_id?: string | null;
};
export type MediaRow = { id?: string; product_id: string; media_url: string; sort_order: number | null; is_primary?: boolean | null; option_value?: Record<string, string> | null };

/** Each piece's photo: its primary, else its first by sort_order, as the shop shows it. */
export function firstPhotos(media: readonly MediaRow[]): Map<string, string> {
  const photo = new Map<string, string>();
  for (const m of inOrder(media)) if (!photo.has(m.product_id)) photo.set(m.product_id, m.media_url);
  return photo;
}

/** The primary photo first, then by sort_order. */
function inOrder(media: readonly MediaRow[]): MediaRow[] {
  const order = (m: MediaRow) => (m.is_primary ? -1 : 0) * 1e9 + (m.sort_order ?? 0);
  return [...media].sort((a, b) => order(a) - order(b));
}

/** A type's own photo by the shop's rule (lib/shop/variants.ts pictureOf), or null where none shows it. */
function photoOfType(media: readonly MediaRow[], v: VariantRow): string | null {
  // pictureOf reads a photo's id and style, and a type's options and picked photo: what these rows carry.
  const of = { media: inOrder(media.filter((m) => m.product_id === v.product_id)) as unknown as ShopProductMedia[] };
  return pictureOf(of, { ...v, options: v.options ?? {}, media_id: v.media_id ?? null } as unknown as ShopProductVariant)?.media_url ?? null;
}
/** A paid order's line, with its order's stage and when it was paid. */
export type SoldLine = { order_id: string; product_id: string | null; variant_id: string | null; quantity: number; paid_at: string | null; fulfillment_status: string };
/** A unit a paid order took from the shelf (shop_stock_moves, reason 'sale'). */
export type TakenRow = { order_id: string; product_id: string; variant_id: string | null; delta: number; at: string };
export type StockOrderRow = { id: string; product_id: string; variant_id: string | null; qty: number; paid_cents: number | null; ordered_at: string; received_at: string | null };
/** So many units of a piece: what a box goods item still takes this month, or what a refund left here. */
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
  /** Here from orders refunded before they were posted. */
  back?: BoxNeed[];
  orders: StockOrderRow[];
  /** The listing's supplier price, by product, where no purchase has priced it. */
  supplierCost: Map<string, number>;
  box: BoxNeed[];
}): { pieces: StockPiece[]; orders: StockOrder[] } {
  const since = input.now.getTime() - 30 * DAY;
  const photo = new Map<string, string>();
  for (const [id, url] of firstPhotos(input.media)) photo.set(id, url);

  // A line that names no type is the main type's (lib/shop/types.ts, is_default): an order from before the piece had
  // types, or from an app that knows none. Without this its buyer waited unseen.
  const main = new Map<string, string>();
  for (const v of input.variants) if (v.active && (v.is_default || !main.has(v.product_id))) main.set(v.product_id, v.id);
  const keyOf = (productId: string, variantId: string | null | undefined) => pieceKey(productId, variantId ?? main.get(productId));

  const add = (map: Map<string, number>, key: string, n: number) => map.set(key, (map.get(key) ?? 0) + n);
  const sold30 = new Map<string, number>();
  const waitingAll = new Map<string, number>();
  const takenBy = new Map<string, number>();
  for (const t of input.taken) add(takenBy, `${t.order_id}|${keyOf(t.product_id, t.variant_id)}`, -t.delta);
  for (const l of input.sold) {
    if (!l.product_id) continue;
    const key = keyOf(l.product_id, l.variant_id);
    if (l.paid_at && Date.parse(l.paid_at) >= since) add(sold30, key, l.quantity);
    // Still to come from the supplier: a paid order at the sourcing stage, less what the shelf gave it.
    if (l.fulfillment_status === "supplier_order_needed") add(waitingAll, `${l.order_id}|${key}`, l.quantity);
  }
  // Taken by an order not posted yet: here still, and a buyer's.
  const stage = new Map(input.sold.map((l) => [l.order_id, l.fulfillment_status]));
  const aside = new Map<string, number>();
  for (const t of input.taken) if ((NOT_POSTED as readonly string[]).includes(stage.get(t.order_id) ?? "")) add(aside, keyOf(t.product_id, t.variant_id), -t.delta);
  const waiting = new Map<string, number>();
  for (const [k, qty] of waitingAll) {
    const left = Math.max(0, qty - (takenBy.get(k) ?? 0));
    if (left) add(waiting, k.split("|")[1], left);
  }

  const paid = new Map<string, { qty: number; cents: number }>();
  for (const o of input.orders) {
    if (o.paid_cents == null) continue;
    const key = keyOf(o.product_id, o.variant_id);
    const was = paid.get(key) ?? { qty: 0, cents: 0 };
    paid.set(key, { qty: was.qty + o.qty, cents: was.cents + o.paid_cents });
  }
  const boxNeeds = new Map<string, number>();
  for (const b of input.box) add(boxNeeds, keyOf(b.product_id, b.variant_id), b.qty);
  const back = new Map<string, number>();
  for (const b of input.back ?? []) add(back, keyOf(b.product_id, b.variant_id), b.qty);
  // Asked for: someone waits for it, the box needs it, one is on its way, or one is back from a refund.
  const asked = new Set([...waiting.keys(), ...boxNeeds.keys(), ...back.keys(), ...input.orders.filter((o) => !o.received_at).map((o) => keyOf(o.product_id, o.variant_id))]);

  const typesOf = new Map<string, VariantRow[]>();
  for (const v of input.variants) if (v.active || asked.has(pieceKey(v.product_id, v.id))) typesOf.set(v.product_id, [...(typesOf.get(v.product_id) ?? []), v]);

  const pieces: StockPiece[] = [];
  for (const p of input.products) {
    const types = typesOf.get(p.id) ?? [];
    const rows = types.length
      ? types.map((v) => ({
          variantId: v.id,
          label: v.label,
          status: v.inventory_status,
          inStock: v.quantity_available,
          offSale: !v.active || p.off_sale === true,
          price: v.price_cents ?? p.price_cents ?? null,
          photo: photoOfType(input.media, v),
          // The supplier's price is the listing's. A type sold at a price of its own (a bundle, a larger one) does not
          // cost that, so what it costs is not known until it is bought once.
          listingCost: v.price_cents == null || v.price_cents === p.price_cents,
        }))
      : [{ variantId: null, label: null, status: p.inventory_status, inStock: p.quantity_available, offSale: p.off_sale === true, price: p.price_cents ?? null, photo: null, listingCost: true }];
    for (const r of rows) {
      const key = pieceKey(p.id, r.variantId);
      if (r.offSale && !asked.has(key)) continue;
      const bought = paid.get(key);
      pieces.push({
        key,
        productId: p.id,
        variantId: r.variantId,
        title: p.title,
        label: r.label,
        photo: r.photo ?? photo.get(p.id) ?? null,
        status: r.status,
        inStock: r.inStock,
        soldLast30: sold30.get(key) ?? 0,
        waiting: waiting.get(key) ?? 0,
        boxNeeds: boxNeeds.get(key) ?? 0,
        ...(aside.get(key) ? { aside: aside.get(key) } : {}),
        ...(back.get(key) ? { back: back.get(key) } : {}),
        unitCostCents: bought && bought.qty > 0 ? bought.cents / bought.qty : r.listingCost ? (input.supplierCost.get(p.id) ?? null) : null,
        priceCents: r.price,
        ...(r.offSale ? { offSale: true } : {}),
      });
    }
  }
  const orders: StockOrder[] = input.orders.map((o) => ({
    id: o.id,
    key: keyOf(o.product_id, o.variant_id),
    qty: o.qty,
    paidCents: o.paid_cents,
    orderedAt: o.ordered_at,
    receivedAt: o.received_at,
  }));
  return { pieces, orders };
}
