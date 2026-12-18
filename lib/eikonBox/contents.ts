/**
 * What goes in each EIKON Box (docs/plans/shop/eikon-box-packing.md, part 2; his word, 2026-12-18: "I want some type
 * of way where I can assign, what things go in each box that each person gets").
 *
 * A month's box holds the goods every member gets; a member's box follows it until it is given its own (a second
 * icon, a different cross), and can be put back to the month's. Pure, so the screen and the tests count alike.
 */

import type { KitLine, StockItem } from "./stock";

export type BoxLine = { item_id: string; qty: number };

export type BoxMember = {
  id: string;
  name: string;
  /** Monthly or yearly, and how many of a year's twelve have gone; null where the plan is not known yet. */
  plan: { kind: "monthly" | "yearly"; sent: number } | null;
  /** Where it ships ("Austin, TX"), or null with no address yet. */
  place: string | null;
  /** Its own goods, or null to follow the month's box. */
  own: BoxLine[] | null;
  /** Packed: what it took off the shelf (so Undo can put it back); absent while not packed. */
  packed?: { took: BoxLine[] } | null;
  /** What they have paid (lib/eikonBox/ledger.ts): the boxes owed and the revenue; absent where it is not read. */
  paid?: import("./ledger").Paid | null;
};

/** A member's goods this month. */
export function linesFor(m: BoxMember, month: BoxLine[]): BoxLine[] {
  return m.own ?? month;
}

/** One more of an item in a box (added at one if new). */
export function addLine(lines: BoxLine[], itemId: string): BoxLine[] {
  return lines.some((l) => l.item_id === itemId)
    ? lines.map((l) => (l.item_id === itemId ? { ...l, qty: l.qty + 1 } : l))
    : [...lines, { item_id: itemId, qty: 1 }];
}

/** A line's count set; at zero it leaves the box. */
export function setLine(lines: BoxLine[], itemId: string, qty: number): BoxLine[] {
  const n = Math.max(0, Math.round(qty));
  return n === 0 ? lines.filter((l) => l.item_id !== itemId) : lines.map((l) => (l.item_id === itemId ? { ...l, qty: n } : l));
}

/** What the month's boxes take of each item, all members together. */
export function monthNeeds(members: BoxMember[], month: BoxLine[]): Map<string, number> {
  const need = new Map<string, number>();
  for (const m of members) for (const l of linesFor(m, month)) need.set(l.item_id, (need.get(l.item_id) ?? 0) + l.qty);
  return need;
}

/** How a member's plan reads: "Yearly · 3 of 12 sent", "Monthly", or "Plan not known yet". */
export function planLine(m: BoxMember): string {
  if (!m.plan) return "Plan not known yet";
  return m.plan.kind === "yearly" ? `Yearly · ${m.plan.sent} of 12 sent` : "Monthly";
}

/**
 * A member's plan from their Pro purchase (part 3): the length the store sold it for, a year or a month, read off
 * its start and its end, so no product name is guessed. Under 60 days is monthly.
 */
export function planKind(startedAtMs: number, endsAtMs: number): "monthly" | "yearly" {
  return endsAtMs - startedAtMs > 60 * 86_400_000 ? "yearly" : "monthly";
}


/**
 * Packs one box: its goods and the packing kit come off the shelf. Refused, saying what is short, where the shelf
 * cannot cover it; a shared kit line (a roll of tape that lasts 20 boxes) takes its share, and a part of a roll left
 * is kept as a whole one until it is used up (the shelf counts whole things).
 */
export function packBox(
  items: StockItem[],
  kit: KitLine[],
  lines: BoxLine[],
  packedSoFar: number,
): { items: StockItem[]; took: BoxLine[] } | { short: string[] } {
  const take = new Map<string, number>();
  for (const l of lines) take.set(l.item_id, (take.get(l.item_id) ?? 0) + l.qty);
  for (const k of kit) {
    // A shared line takes a whole one only when a new one is opened: every `lasts` boxes.
    const n = k.lasts > 1 ? (packedSoFar % k.lasts === 0 ? k.qty : 0) : k.qty;
    if (n) take.set(k.item_id, (take.get(k.item_id) ?? 0) + n);
  }
  const short = [...take].filter(([id, n]) => (items.find((i) => i.id === id)?.on_hand ?? 0) < n).map(([id]) => items.find((i) => i.id === id)?.name ?? id);
  if (short.length) return { short };
  return {
    items: items.map((i) => (take.has(i.id) ? { ...i, on_hand: i.on_hand - (take.get(i.id) as number) } : i)),
    took: [...take].map(([item_id, qty]) => ({ item_id, qty })),
  };
}

/** Puts back what packing a box took (Undo). */
export function unpack(items: StockItem[], took: BoxLine[]): StockItem[] {
  return items.map((i) => {
    const back = took.find((t) => t.item_id === i.id);
    return back ? { ...i, on_hand: i.on_hand + back.qty } : i;
  });
}
