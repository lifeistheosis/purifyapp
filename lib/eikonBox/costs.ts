/**
 * What an EIKON Box costs (his word, 2026-12-18, relayed by the overseer: "he buys boxes, packaging, tape and goods
 * and doesn't know what a whole box costs. 1) Track each purchase (what, how many, what he paid) so each thing's unit
 * cost is known. 2) Assign the box, the packaging, the tape and the goods to a box and see its total cost live against
 * what a member pays (about $20 a box), with the margin, so a box never goes over. 3) A shopping list for the month:
 * what to buy and how many, and its total, kept inside the margin").
 *
 * Pure: the purchases, the shelf, the kit, the month's boxes and his two figures (what a member pays for a box, and
 * the postage) are inputs, so the page and the tests count the same way. Every figure is in cents; a unit cost can be
 * a part of a cent (three rolls for $10), and is rounded only where it is shown.
 */

import type { BoxLine } from "./contents";
import type { KitLine, StockItem } from "./stock";

/** One purchase as the shelf's log keeps it: how many came, and what was paid for all of them. */
export type Buy = { item_id: string; delta: number; paid_cents: number | null };

export type Bought = { qty: number; paidCents: number };

/** Each thing's purchases added up. */
export function boughtByItem(buys: Buy[]): Map<string, Bought> {
  const out = new Map<string, Bought>();
  for (const b of buys) {
    if (b.paid_cents == null || b.delta <= 0) continue;
    const was = out.get(b.item_id) ?? { qty: 0, paidCents: 0 };
    out.set(b.item_id, { qty: was.qty + b.delta, paidCents: was.paidCents + b.paid_cents });
  }
  return out;
}

/** What one costs: all that was paid for it over all that came, so a dearer order lifts it and a cheaper one lowers it. */
export function unitCostOf(b: Bought | undefined): number | null {
  return b && b.qty > 0 ? b.paidCents / b.qty : null;
}

/**
 * The shelf with each thing's unit cost from its purchases (none where nothing was bought yet). A shop piece is bought
 * in the shop's Stock, so it keeps the cost the shop gives it.
 */
export function withCosts(items: StockItem[], bought: Map<string, Bought>): StockItem[] {
  return items.map((i) => ({ ...i, unit_cost_cents: unitCostOf(bought.get(i.id)) ?? (i.linked ? (i.unit_cost_cents ?? null) : null) }));
}

/** A purchase as the page holds it: the log's row, with its id (to take back a mistake) and when it was put in. */
export type Purchase = Buy & { id: string; at: string };

export type BoxCostParts = { goods: number; packing: number; postage: number; total: number };

/**
 * A box's goods and its packing, each on its own: a figure where every thing in it has a cost, null where one has not,
 * and the names of those without one. The page shows each part it knows while a price is still missing.
 */
export function partsOf(lines: BoxLine[], kit: KitLine[], items: StockItem[]): { goods: number | null; packing: number | null; missing: string[] } {
  const byId = new Map(items.map((i) => [i.id, i]));
  const missing: string[] = [];
  let goods: number | null = 0;
  let packing: number | null = 0;
  for (const l of lines) {
    const item = byId.get(l.item_id);
    if (item?.unit_cost_cents == null) {
      missing.push(item?.name ?? "A thing");
      goods = null;
    } else if (goods != null) goods += item.unit_cost_cents * l.qty;
  }
  for (const k of kit) {
    const item = byId.get(k.item_id);
    if (item?.unit_cost_cents == null) {
      missing.push(item?.name ?? "A thing");
      packing = null;
    } else if (packing != null) packing += (item.unit_cost_cents * k.qty) / Math.max(1, k.lasts);
  }
  return { goods, packing, missing };
}

/**
 * One box's cost: its goods at their unit cost, the packing kit's share (a shared roll of tape a part of its cost), and
 * the postage. Where a thing has no cost yet, or the postage is not set, the things missing are named instead: a total
 * on a guess is not a total.
 */
export function boxCostParts(
  lines: BoxLine[],
  kit: KitLine[],
  items: StockItem[],
  postageCents: number | null,
): { parts: BoxCostParts } | { missing: string[] } {
  const { goods, packing, missing } = partsOf(lines, kit, items);
  if (postageCents == null) missing.push("Postage");
  if (missing.length || goods == null || packing == null || postageCents == null) return { missing };
  return { parts: { goods, packing, postage: postageCents, total: goods + packing + postageCents } };
}

/** Dollars as typed ("4.5", "$20", "12.99") in cents; null for an empty or unreadable figure. */
export function centsOf(typed: string): number | null {
  const s = typed.replace(/[$,\s]/g, "");
  if (!/^\d+(\.\d{0,2})?$|^\.\d{1,2}$/.test(s)) return null;
  return Math.round(Number(s) * 100);
}

/** A box's cost against what a member pays for it: what is kept, and whether it went over. */
export function boxMargin(totalCents: number, priceCents: number): { keptCents: number; over: boolean } {
  return { keptCents: priceCents - totalCents, over: totalCents > priceCents };
}

export type ShopLine = { item: StockItem; need: number; onHand: number; toBuy: number; unitCents: number | null; costCents: number | null };

/**
 * The month's shopping list: for every box still to pack, its goods and the kit (a shared roll counted by how many
 * boxes it lasts), against what is on the shelf; what to buy, how many, and what that comes to at each thing's unit
 * cost. A thing with no cost yet is listed with its count and named among the unknown.
 */
export function shoppingList(boxes: BoxLine[][], kit: KitLine[], items: StockItem[]): { lines: ShopLine[]; totalCents: number; unknown: string[] } {
  const need = new Map<string, number>();
  for (const box of boxes) for (const l of box) need.set(l.item_id, (need.get(l.item_id) ?? 0) + l.qty);
  if (boxes.length > 0) {
    for (const k of kit) {
      const n = k.lasts > 1 ? Math.ceil((boxes.length * k.qty) / k.lasts) : boxes.length * k.qty;
      need.set(k.item_id, (need.get(k.item_id) ?? 0) + n);
    }
  }
  const lines: ShopLine[] = [];
  const unknown: string[] = [];
  let totalCents = 0;
  for (const item of items) {
    const n = need.get(item.id) ?? 0;
    if (n === 0) continue;
    const toBuy = Math.max(0, n - item.on_hand);
    const unit = item.unit_cost_cents ?? null;
    const cost = toBuy === 0 ? 0 : unit == null ? null : Math.round(unit * toBuy);
    if (cost == null) unknown.push(item.name);
    else totalCents += cost;
    lines.push({ item, need: n, onHand: item.on_hand, toBuy, unitCents: unit, costCents: cost });
  }
  // What to buy first, then what the shelf already covers.
  lines.sort((a, b) => b.toBuy - a.toBuy || a.item.name.localeCompare(b.item.name));
  return { lines, totalCents, unknown };
}

/**
 * The month in money: its boxes' cost all together (each box at its own goods, the kit's share and the postage) against
 * what members pay for them, and what is kept. Null where a box's cost is not known yet.
 */
export function monthMoney(
  boxes: BoxLine[][],
  kit: KitLine[],
  items: StockItem[],
  postageCents: number | null,
  priceCents: number,
): { boxes: number; costCents: number; payCents: number; keptCents: number; over: boolean } | null {
  let cost = 0;
  for (const box of boxes) {
    const r = boxCostParts(box, kit, items, postageCents);
    if ("missing" in r) return null;
    cost += r.parts.total;
  }
  const pay = boxes.length * priceCents;
  return { boxes: boxes.length, costCents: Math.round(cost), payCents: pay, keptCents: Math.round(pay - cost), over: cost > pay };
}

/** Cents as dollars, to the cent. */
export function dollars(cents: number): string {
  const r = Math.round(cents);
  return `${r < 0 ? "-" : ""}$${(Math.abs(r) / 100).toFixed(2)}`;
}
