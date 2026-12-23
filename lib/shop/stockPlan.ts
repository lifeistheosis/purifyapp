import type { StageEvent } from "./funnel";
import type { ShopInventoryStatus } from "./types";

/**
 * The shop's stock: what is in hand, what is on order, and what to order (his word, 2026-12-19, relayed by the
 * overseer: "build a stock system for the shop, part of the whole system: what is in stock and what is on order; how
 * much to order, the pieces in the shop never ordered yet included; an order takes its unit from stock, assigned to
 * the buyer; when a piece runs out it turns from in stock to special order by itself"; docs/plans/shop/stock.md).
 *
 * One count for a piece, the shop's own (`quantity_available`, on the product or on its type): the product page, the
 * cards, checkout and the paid order all read it already. A purchase from the supplier is on order until it arrives;
 * on arrival its pieces join the count. A paid order takes its units from the count (shop_apply_paid_inventory), and
 * each unit taken is written against that order, so it is the buyer's.
 *
 * Pure: the pieces, their sales, the paid orders still waiting, the EIKON Box's needs and the purchases are inputs, so
 * the admin's screen and the tests count the same way.
 */

/** One piece the shop sells: a product, or one of its types. */
export type StockPiece = {
  /** The product's id, or `product:type` for a type. */
  key: string;
  productId: string;
  variantId: string | null;
  title: string;
  /** The type's label ("Large"), or null. */
  label: string | null;
  photo: string | null;
  status: ShopInventoryStatus;
  /** In hand: the shop's own count; null where it is not counted (a piece only ever ordered for a buyer). */
  inStock: number | null;
  /** Units sold in paid orders in the last 30 days. */
  soldLast30: number;
  /** Units in paid orders still to come from the supplier: what the shelf did not cover. */
  waiting: number;
  /** Units the EIKON Box still has to pack this month (its goods that are this piece). */
  boxNeeds: number;
  /**
   * What one cost: all paid for it over all that came, or the supplier's price on its listing; null if neither, and
   * for a type at a price of its own until it is bought once (lib/shop/stockRows.ts).
   */
  unitCostCents: number | null;
  /** What it sells for, where the caller reads it. */
  priceCents?: number | null;
  /** Here, but a buyer's: a paid order took them and they are not posted yet. Never in `inStock`. */
  aside?: number;
  /** Here from an order refunded before it was posted, and nobody's until he says where it is. Never in `inStock`. */
  back?: number;
  /** Not on sale now: here because someone still waits for it, or one is on its way. Never one to restock. */
  offSale?: boolean;
};

/** A paid order's stages until it is posted (lib/shop/funnel.ts): the units it took still lie on his shelf. */
export const NOT_POSTED = ["pending", "supplier_order_needed", "supplier_order_placed", "inbound_to_eikon", "received_for_inspection", "packaged"] as const;

const LEFT_US: readonly string[] = ["shipped", "delivered"];
type Took = { order_id: string; at: string };

/**
 * What orders took and still have. An order sent again (app/api/admin/shop/orders/reship) goes back to be bought: what
 * it took before that left with the first parcel, and its buyer waits anew.
 */
export function stillTaken<T extends Took>(taken: readonly T[], steps: readonly StageEvent[]): T[] {
  const again = new Map<string, number>();
  for (const s of steps) if (s.to_status === "supplier_order_needed" && LEFT_US.includes(s.from_status ?? "")) again.set(s.order_id, Math.max(again.get(s.order_id) ?? 0, Date.parse(s.at)));
  return taken.filter((t) => !again.has(t.order_id) || Date.parse(t.at) >= again.get(t.order_id)!);
}

/** What refunded orders took and never got: nothing of theirs was posted after it was taken. */
export function leftHere<T extends Took>(taken: readonly T[], steps: readonly StageEvent[]): T[] {
  return taken.filter((t) => !steps.some((s) => s.order_id === t.order_id && LEFT_US.includes(s.to_status) && Date.parse(s.at) >= Date.parse(t.at)));
}

/** A paid order short of a piece: units no shelf has given it yet. */
export type Short = { orderId: string; paidAt: string | null; left: number };

/** What there is, shared out among the buyers who are short: the first who paid first, and no more than there is. */
export function shareOut(there: number, short: readonly Short[]): { orderId: string; qty: number }[] {
  let left = Math.max(0, there);
  const out: { orderId: string; qty: number }[] = [];
  for (const s of [...short].sort((a, b) => (a.paidAt ?? "").localeCompare(b.paidAt ?? ""))) {
    const qty = Math.min(left, s.left);
    if (qty > 0) out.push({ orderId: s.orderId, qty });
    left -= Math.max(0, qty);
  }
  return out;
}

/** A purchase from the supplier: on order until it is received. */
export type StockOrder = {
  id: string;
  key: string;
  qty: number;
  paidCents: number | null;
  orderedAt: string;
  receivedAt: string | null;
};

/** What is kept on hand of every piece at least: two, so one sale never leaves the shelf bare. */
export const KEEP_AT_LEAST = 2;

/** What a piece keeps on hand: a month of its sales, and never fewer than two. */
export function keepOf(p: Pick<StockPiece, "soldLast30">): number {
  return Math.max(KEEP_AT_LEAST, Math.ceil(p.soldLast30));
}

/** How many of a piece are on order: purchases not yet received. */
export function onOrderOf(key: string, orders: readonly StockOrder[]): number {
  return orders.filter((o) => o.key === key && !o.receivedAt).reduce((n, o) => n + o.qty, 0);
}

/** Whether a piece has never been bought for the shelf: no purchase of it at all, and nothing in hand. */
export function neverOrdered(p: Pick<StockPiece, "key" | "inStock">, orders: readonly StockOrder[]): boolean {
  return !orders.some((o) => o.key === p.key) && !(p.inStock && p.inStock > 0);
}

/**
 * How many of a piece to order now: what it keeps on hand, the buyers still waiting for it and the box's need, less
 * what is in hand and what is already on order. Never below zero.
 */
export function toOrder(p: StockPiece, onOrder: number): number {
  return Math.max(0, keepOf(p) + p.waiting + p.boxNeeds - Math.max(0, p.inStock ?? 0) - (p.back ?? 0) - onOrder);
}

/**
 * A piece's status after its count changes (his word: "when a piece runs out it turns from in stock to special order by
 * itself"): a piece in hand that reaches none turns to special order, and a special order (or one marked out of stock)
 * that receives pieces turns to ready to ship. Coming soon is his to change, and stays.
 */
export function statusAfter(status: ShopInventoryStatus, count: number | null): ShopInventoryStatus {
  if (count == null) return status;
  if (status === "ready_to_ship" && count <= 0) return "special_order";
  if ((status === "special_order" || status === "out_of_stock") && count > 0) return "ready_to_ship";
  return status;
}

export type StockLine = StockPiece & { onOrder: number; keep: number; toOrder: number; never: boolean; toOrderCents: number | null };

export type StockPlan = {
  lines: StockLine[];
  /** Pieces to order now, dearest need first; then what is on order; then what is in hand. */
  toOrder: StockLine[];
  inStock: StockLine[];
  open: (StockOrder & { line: StockLine | undefined })[];
  totals: { inStock: number; onOrder: number; toOrder: number; toOrderCents: number; unpriced: number };
};

/** The whole stock at once: each piece's line, what to order and what it comes to, what is on order, what is in hand. */
export function stockPlan(pieces: readonly StockPiece[], orders: readonly StockOrder[]): StockPlan {
  const lines: StockLine[] = pieces.map((p) => {
    const onOrder = onOrderOf(p.key, orders);
    const need = toOrder(p, onOrder);
    return {
      ...p,
      onOrder,
      keep: keepOf(p),
      toOrder: need,
      never: neverOrdered(p, orders),
      toOrderCents: need === 0 ? 0 : p.unitCostCents == null ? null : Math.round(p.unitCostCents * need),
    };
  });
  const byKey = new Map(lines.map((l) => [l.key, l]));
  const toOrderLines = lines
    .filter((l) => l.toOrder > 0)
    .sort((a, b) => b.waiting - a.waiting || b.toOrder - a.toOrder || a.title.localeCompare(b.title));
  const inStockLines = lines.filter((l) => (l.inStock ?? 0) > 0).sort((a, b) => a.title.localeCompare(b.title));
  const open = orders
    .filter((o) => !o.receivedAt)
    .sort((a, b) => a.orderedAt.localeCompare(b.orderedAt))
    .map((o) => ({ ...o, line: byKey.get(o.key) }));
  return {
    lines,
    toOrder: toOrderLines,
    inStock: inStockLines,
    open,
    totals: {
      inStock: lines.reduce((n, l) => n + Math.max(0, l.inStock ?? 0), 0),
      onOrder: lines.reduce((n, l) => n + l.onOrder, 0),
      toOrder: toOrderLines.reduce((n, l) => n + l.toOrder, 0),
      toOrderCents: toOrderLines.reduce((n, l) => n + (l.toOrderCents ?? 0), 0),
      unpriced: toOrderLines.filter((l) => l.toOrderCents == null).length,
    },
  };
}

/** A paid order's line against the shelf: how many its buyer takes from stock, and how many must still be ordered. */
export function takeFromStock(inStock: number | null, qty: number): { taken: number; toSource: number } {
  if (inStock == null) return { taken: 0, toSource: qty };
  const taken = Math.max(0, Math.min(inStock, qty));
  return { taken, toSource: qty - taken };
}
