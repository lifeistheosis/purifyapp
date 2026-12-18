/**
 * What goes in each EIKON Box (docs/plans/shop/eikon-box-packing.md, part 2; his word, 2026-12-18: "I want some type
 * of way where I can assign, what things go in each box that each person gets").
 *
 * A month's box holds the goods every member gets; a member's box follows it until it is given its own (a second
 * icon, a different cross), and can be put back to the month's. Pure, so the screen and the tests count alike.
 */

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
