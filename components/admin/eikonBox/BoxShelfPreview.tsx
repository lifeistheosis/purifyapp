"use client";

/**
 * The EIKON Box's shelf and packing kit on made-up counts, for the drawing he says yes or no to
 * (app/admin/box-shelf-preview; docs/plans/shop/eikon-box-packing.md). The goods are the shop's own products and
 * photos; the packaging is what a box takes. Nothing is fetched or saved.
 */

import { useState } from "react";

import { BoxShelf } from "./BoxShelf";
import { EDITOR_FIELD } from "../tabs/ShopTab";
import type { KitLine, StockItem } from "@/lib/eikonBox/stock";

const MEDIA = "https://avbqyvjgcrucjwevwixt.supabase.co/storage/v1/object/public/shop-media/products/";
const START: StockItem[] = [
  { id: "cross", name: "Wall cross", kind: "goods", photo_url: "/shop/media/byzantine-three-beam-wall-cross.png", on_hand: 12 },
  { id: "rope", name: "33-knot prayer rope", kind: "goods", photo_url: "/shop/media/greek-33-knot-prayer-rope.png", on_hand: 20 },
  { id: "flag", name: "Christ flag", kind: "goods", photo_url: `${MEDIA}1789568248952-fldn3-image-removebg-preview-6.png`, on_hand: 6 },
  { id: "outer", name: "Outer box", kind: "packaging", photo_url: null, on_hand: 25 },
  { id: "inner", name: "Inner box", kind: "packaging", photo_url: null, on_hand: 25 },
  { id: "tape", name: "Tape", kind: "packaging", photo_url: null, on_hand: 2 },
  { id: "stuffing", name: "Stuffing", kind: "packaging", photo_url: null, on_hand: 4 },
];
const KIT: KitLine[] = [
  { item_id: "outer", qty: 1, lasts: 1 },
  { item_id: "inner", qty: 1, lasts: 1 },
  { item_id: "tape", qty: 1, lasts: 20 },
];

export function BoxShelfPreview() {
  const [state, setState] = useState({ items: START, kit: KIT });
  return (
    <div className="adm adm-page min-h-[100dvh]" style={{ background: "var(--adm-bg)", color: "var(--adm-ink)" }}>
      <div className="mx-auto max-w-[960px] px-4 py-6">
        <BoxShelf items={state.items} kit={state.kit} onChange={setState} fieldClass={EDITOR_FIELD} />
      </div>
    </div>
  );
}
