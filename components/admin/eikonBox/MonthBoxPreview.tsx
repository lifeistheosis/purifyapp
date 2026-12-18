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
const GOODS: StockItem[] = [
  { id: "cross", name: "Wall cross", kind: "goods", photo_url: "/shop/media/byzantine-three-beam-wall-cross.png", on_hand: 12 },
  { id: "rope", name: "Prayer rope", kind: "goods", photo_url: "/shop/media/greek-33-knot-prayer-rope.png", on_hand: 4 },
  { id: "flag", name: "Christ flag", kind: "goods", photo_url: `${MEDIA}1789568248952-fldn3-image-removebg-preview-6.png`, on_hand: 6 },
];
const PACKAGING: StockItem[] = [
  { id: "outer", name: "Outer box", kind: "packaging", photo_url: null, on_hand: 25 },
  { id: "inner", name: "Inner box", kind: "packaging", photo_url: null, on_hand: 25 },
  { id: "tape", name: "Tape", kind: "packaging", photo_url: null, on_hand: 2 },
];
const KIT: KitLine[] = [
  { item_id: "outer", qty: 1, lasts: 1 },
  { item_id: "inner", qty: 1, lasts: 1 },
  { item_id: "tape", qty: 1, lasts: 20 },
];
const MONTH: BoxLine[] = [
  { item_id: "cross", qty: 1 },
  { item_id: "rope", qty: 1 },
];
const MEMBERS: BoxMember[] = [
  { id: "a", name: "Sample member A", plan: { kind: "yearly", sent: 3 }, place: "Austin, TX", own: null },
  { id: "b", name: "Sample member B", plan: { kind: "monthly", sent: 0 }, place: "Columbus, OH", own: [{ item_id: "flag", qty: 1 }, { item_id: "rope", qty: 1 }] },
  { id: "c", name: "Sample member C", plan: { kind: "yearly", sent: 11 }, place: null, own: null },
  { id: "d", name: "Sample member D", plan: null, place: "Tampa, FL", own: null },
  { id: "e", name: "Sample member E", plan: { kind: "monthly", sent: 0 }, place: "Denver, CO", own: null },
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
        />
      </div>
    </div>
  );
}
