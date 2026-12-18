"use client";

/**
 * This month's EIKON Box and each person's, on made-up members and counts, for the drawing he says yes or no to
 * (app/admin/month-box-preview; docs/plans/shop/eikon-box-packing.md, part 2). The goods are the shop's own products
 * and photos; the members are samples, no reader's name. Nothing is fetched or saved.
 */

import { useState } from "react";

import { MonthBox } from "./MonthBox";
import type { BoxLine, BoxMember } from "@/lib/eikonBox/contents";
import type { KitLine, StockItem } from "@/lib/eikonBox/stock";

const MEDIA = "https://avbqyvjgcrucjwevwixt.supabase.co/storage/v1/object/public/shop-media/products/";
// Sample costs, a cent exact each (the real shelf takes a shop product's sourcing cost, or his own figure).
const GOODS: StockItem[] = [
  { id: "cross", name: "Wall cross", kind: "goods", photo_url: "/shop/media/byzantine-three-beam-wall-cross.png", on_hand: 12, unit_cost_cents: 420 },
  { id: "rope", name: "Prayer rope", kind: "goods", photo_url: "/shop/media/greek-33-knot-prayer-rope.png", on_hand: 4, unit_cost_cents: 310 },
  { id: "flag", name: "Christ flag", kind: "goods", photo_url: `${MEDIA}1789568248952-fldn3-image-removebg-preview-6.png`, on_hand: 6, unit_cost_cents: 560 },
  // The free Plus card to drop into a box (his word, 2026-12-18): a printed card, its cost the printing.
  { id: "plus", name: "Plus card", kind: "goods", photo_url: null, on_hand: 50, unit_cost_cents: 35 },
];
const PACKAGING: StockItem[] = [
  { id: "outer", name: "Outer box", kind: "packaging", photo_url: null, on_hand: 25, unit_cost_cents: 90 },
  { id: "inner", name: "Inner box", kind: "packaging", photo_url: null, on_hand: 25, unit_cost_cents: 45 },
  { id: "tape", name: "Tape", kind: "packaging", photo_url: null, on_hand: 2, unit_cost_cents: 400 },
];
// Sample postage for one box: his figure to set.
const POSTAGE = 450;
const KIT: KitLine[] = [
  { item_id: "outer", qty: 1, lasts: 1 },
  { item_id: "inner", qty: 1, lasts: 1 },
  { item_id: "tape", qty: 1, lasts: 20 },
];
const MONTH: BoxLine[] = [
  { item_id: "cross", qty: 1 },
  { item_id: "rope", qty: 1 },
];
// Sample payments: a year at $59.99, sample months; what reached Purify after a 15% store cut.
const MEMBERS: BoxMember[] = [
  { id: "a", name: "Sample member A", plan: { kind: "yearly", sent: 3 }, place: "Austin, TX", own: null, paid: { months: 12, grossCents: 5999, takeCents: 5099 } },
  { id: "b", name: "Sample member B", plan: { kind: "monthly", sent: 2 }, place: "Columbus, OH", own: [{ item_id: "flag", qty: 1 }, { item_id: "plus", qty: 1 }], paid: { months: 3, grossCents: 2097, takeCents: 1782 } },
  { id: "c", name: "Sample member C", plan: { kind: "yearly", sent: 11 }, place: null, own: null, paid: { months: 12, grossCents: 5999, takeCents: 5099 } },
  { id: "d", name: "Sample member D", plan: null, place: "Tampa, FL", own: null, paid: null },
  { id: "e", name: "Sample member E", plan: { kind: "monthly", sent: 0 }, place: "Denver, CO", own: null, paid: { months: 1, grossCents: 699, takeCents: 594 } },
];

export function MonthBoxPreview() {
  const [state, setState] = useState({ month: MONTH, members: MEMBERS });
  const [shelf, setShelf] = useState<StockItem[]>([...GOODS, ...PACKAGING]);
  return (
    <div className="adm adm-page min-h-[100dvh]" style={{ background: "var(--adm-bg)", color: "var(--adm-ink)" }}>
      <div className="mx-auto max-w-[960px] px-4 py-6">
        <MonthBox
          monthName="January"
          goods={shelf.filter((i) => i.kind === "goods")}
          month={state.month}
          members={state.members}
          shelf={shelf}
          kit={KIT}
          onChange={setState}
          onShelf={setShelf}
          postageCents={POSTAGE}
        />
      </div>
    </div>
  );
}
