/**
 * The EIKON Box's shelf and packing kit (docs/plans/shop/eikon-box-packing.md; his word, 2026-12-18: "I want to be
 * able to put the stock that we have ... and easily assign ... the packaging ... from the box to the tape, to the
 * stuffing, to the other box that's also included"; one kit for every box, his pick the same day).
 *
 * Pure: the shelf's counts and the kit in, what they cover out, so the screen and the tests count alike.
 */

export type StockKind = "goods" | "packaging";

export type StockItem = {
  id: string;
  name: string;
  kind: StockKind;
  /** Its picture: a shop product's photo, or one he adds; null shows the name alone. */
  photo_url: string | null;
  on_hand: number;
  /**
   * What one costs, exactly, in cents: a shop product's sourcing cost where the item is one, else his own figure
   * (lib/eikonBox/ledger.ts, boxCost). Undefined or null until it is known: a box holding it shows no margin.
   */
  unit_cost_cents?: number | null;
  /** A shop piece (docs/plans/shop/stock.md): its count, name, picture and cost are the shop's; it is bought in the
   * Catalogue's Stock, not here. */
  linked?: boolean;
};

/**
 * One line of the packing kit: an item of packaging and what a box takes of it. Either `qty` of it a box (an outer
 * box: 1), or, for what is shared, one of it lasts `lasts` boxes (a roll of tape: 20); `lasts` is 1 for the first kind.
 */
export type KitLine = { item_id: string; qty: number; lasts: number };

/** How many boxes `onHand` of a kit line's item packs. */
function packs(onHand: number, l: KitLine): number {
  if (l.qty <= 0 || l.lasts <= 0) return 0;
  return Math.floor((onHand * l.lasts) / l.qty);
}

/** How many boxes the kit can pack from what is on the shelf; null with an empty kit. */
export function boxesCovered(items: StockItem[], kit: KitLine[]): number | null {
  if (kit.length === 0) return null;
  return Math.min(
    ...kit.map((l) => {
      const item = items.find((i) => i.id === l.item_id);
      return item ? packs(item.on_hand, l) : 0;
    }),
  );
}

/** How many boxes one item of the kit covers; null for an item the kit does not take. */
export function itemCovers(item: StockItem, kit: KitLine[]): number | null {
  const line = kit.find((l) => l.item_id === item.id);
  return line ? packs(item.on_hand, line) : null;
}

/** The kit with one more of an item (added at one if new); only packaging goes in the kit. */
export function addToKit(kit: KitLine[], item: StockItem): KitLine[] {
  if (item.kind !== "packaging") return kit;
  return kit.some((l) => l.item_id === item.id)
    ? kit.map((l) => (l.item_id === item.id ? { ...l, qty: l.qty + 1 } : l))
    : [...kit, { item_id: item.id, qty: 1, lasts: 1 }];
}

/** The kit with an item's count set; at zero the line leaves the kit. */
export function setKitQty(kit: KitLine[], itemId: string, qty: number): KitLine[] {
  const n = Math.max(0, Math.round(qty));
  return n === 0 ? kit.filter((l) => l.item_id !== itemId) : kit.map((l) => (l.item_id === itemId ? { ...l, qty: n } : l));
}

/** A count on the shelf, never below zero. */
export function setOnHand(items: StockItem[], id: string, onHand: number): StockItem[] {
  return items.map((i) => (i.id === id ? { ...i, on_hand: Math.max(0, Math.round(onHand)) } : i));
}

/** A shared line: one of the item lasts this many boxes (2 at least); 1 makes it a per-box line again. */
export function setKitLasts(kit: KitLine[], itemId: string, lasts: number): KitLine[] {
  const n = Math.max(1, Math.round(lasts));
  return kit.map((l) => (l.item_id === itemId ? { ...l, lasts: n, qty: n > 1 ? 1 : l.qty } : l));
}
