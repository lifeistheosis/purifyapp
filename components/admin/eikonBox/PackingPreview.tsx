"use client";

/**
 * The EIKON Box's whole packing screen on made-up counts, purchases and members, for the drawing he says yes or no to
 * (app/admin/eikon-box-preview; docs/plans/shop/eikon-box-packing.md, part 5). The goods are the shop's own products
 * and photos; the members are samples, no reader's name; every price is a sample. Nothing is fetched or saved: each
 * change stays on the page, drawn by the same PackingView the admin's page draws.
 */

import { useState } from "react";

import { PackingView, type PackingState } from "./PackingView";
import type { Purchase } from "@/lib/eikonBox/costs";
import type { StockItem } from "@/lib/eikonBox/stock";

const MEDIA = "https://avbqyvjgcrucjwevwixt.supabase.co/storage/v1/object/public/shop-media/products/";

const ITEMS: StockItem[] = [
  { id: "cross", name: "Wall cross", kind: "goods", photo_url: "/shop/media/byzantine-three-beam-wall-cross.png", on_hand: 12, linked: true, unit_cost_cents: 420 },
  { id: "rope", name: "Prayer rope", kind: "goods", photo_url: "/shop/media/greek-33-knot-prayer-rope.png", on_hand: 2, linked: true, unit_cost_cents: 310 },
  { id: "flag", name: "Christ flag", kind: "goods", photo_url: `${MEDIA}1789568248952-fldn3-image-removebg-preview-6.png`, on_hand: 6, linked: true, unit_cost_cents: 560 },
  // The free Plus card to drop into a box (his word, 2026-12-18): a printed card, its cost the printing.
  { id: "plus", name: "Plus card", kind: "goods", photo_url: null, on_hand: 50 },
  { id: "outer", name: "Outer box", kind: "packaging", photo_url: null, on_hand: 3 },
  { id: "inner", name: "Inner box", kind: "packaging", photo_url: null, on_hand: 25 },
  { id: "tape", name: "Tape", kind: "packaging", photo_url: null, on_hand: 0 },
  { id: "stuffing", name: "Stuffing", kind: "packaging", photo_url: null, on_hand: 4 },
];

// The shop's own pieces (the cross, the rope, the flag) stand on the box's shelf at the shop's counts and sample costs;
// they are bought in the Catalogue's Stock. Sample purchases of the box's own things, newest first.
const BUYS: Purchase[] = [
  { id: "b1", item_id: "tape", delta: 3, paid_cents: 1200, at: "2026-12-18T16:00:00Z" },
  { id: "b2", item_id: "outer", delta: 25, paid_cents: 2250, at: "2026-12-16T16:00:00Z" },
  { id: "b3", item_id: "inner", delta: 25, paid_cents: 1125, at: "2026-12-16T16:00:00Z" },
  { id: "b4", item_id: "plus", delta: 50, paid_cents: 1750, at: "2026-12-12T16:00:00Z" },
];

const START: PackingState = {
  items: ITEMS,
  kit: [
    { item_id: "outer", qty: 1, lasts: 1 },
    { item_id: "inner", qty: 1, lasts: 1 },
    { item_id: "tape", qty: 1, lasts: 20 },
  ],
  month: [
    { item_id: "cross", qty: 1 },
    { item_id: "rope", qty: 1 },
    { item_id: "plus", qty: 1 },
  ],
  members: [
    { id: "a", name: "Sample member A", plan: { kind: "yearly", sent: 3 }, place: "Austin, TX", own: null },
    { id: "b", name: "Sample member B", plan: { kind: "monthly", sent: 2 }, place: "Columbus, OH", own: [{ item_id: "flag", qty: 1 }, { item_id: "plus", qty: 1 }] },
    { id: "c", name: "Sample member C", plan: { kind: "yearly", sent: 11 }, place: null, own: null },
    { id: "d", name: "Sample member D", plan: null, place: "Tampa, FL", own: null },
    { id: "e", name: "Sample member E", plan: { kind: "monthly", sent: 0 }, place: "Denver, CO", own: null, packed: { took: [] } },
    { id: "f", name: "Sample member F", plan: { kind: "yearly", sent: 1 }, place: "Boise, ID", own: null },
  ],
  buys: BUYS,
  boxPriceCents: 2000,
  // Sample postage for one box: his figure to set.
  postageCents: 450,
  costsReady: true,
};

// Ids for what is added on the page: a count, never a clock, so two in one moment differ.
let made = 0;
const id = (p: string) => `${p}-new-${(made += 1)}`;

export function PackingPreview() {
  const [state, setState] = useState<PackingState>(START);
  return (
    <div className="adm adm-page min-h-[100dvh]" style={{ background: "var(--adm-bg)", color: "var(--adm-ink)" }}>
      <div className="mx-auto max-w-[960px] px-4 py-6">
        <PackingView
          monthName="January"
          state={state}
          on={{
            onShelfChange: (next) => setState((s) => ({ ...s, items: next.items, kit: next.kit })),
            onAdd: (item) =>
              setState((s) => {
                const newId = id("item");
                return {
                  ...s,
                  items: [...s.items, { id: newId, name: item.name, kind: item.kind, photo_url: null, on_hand: item.on_hand }],
                  buys: item.paid_cents != null && item.on_hand > 0 ? [{ id: id("buy"), item_id: newId, delta: item.on_hand, paid_cents: item.paid_cents, at: new Date().toISOString() }, ...s.buys] : s.buys,
                };
              }),
            onBuy: (itemId, qty, paidCents) =>
              setState((s) => ({
                ...s,
                items: s.items.map((i) => (i.id === itemId ? { ...i, on_hand: i.on_hand + qty } : i)),
                buys: [{ id: id("buy"), item_id: itemId, delta: qty, paid_cents: paidCents, at: new Date().toISOString() }, ...s.buys],
              })),
            onRemoveBuy: (purchaseId) =>
              setState((s) => {
                const gone = s.buys.find((b) => b.id === purchaseId);
                if (!gone) return s;
                return {
                  ...s,
                  items: s.items.map((i) => (i.id === gone.item_id ? { ...i, on_hand: Math.max(0, i.on_hand - gone.delta) } : i)),
                  buys: s.buys.filter((b) => b.id !== purchaseId),
                };
              }),
            onBoxChange: (next) => setState((s) => ({ ...s, month: next.month, members: next.members })),
            onShelf: (items) => setState((s) => ({ ...s, items })),
            onSettings: (boxPriceCents, postageCents) => setState((s) => ({ ...s, boxPriceCents, postageCents })),
          }}
        />
      </div>
    </div>
  );
}
