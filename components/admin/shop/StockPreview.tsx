"use client";

/**
 * The shop's stock on the shop's live pieces (their public titles and photos) and sample counts, purchases and costs,
 * for the drawing he says yes or no to (app/admin/stock-preview; docs/plans/shop/stock.md). Nothing is fetched or saved:
 * Ordered and Received change the page alone, by the same rules the admin's route keeps (lib/shop/stockPlan.ts).
 */

import { useState } from "react";

import { StockPanel } from "./StockPanel";
import { statusAfter, type StockOrder, type StockPiece } from "@/lib/shop/stockPlan";

// Sample counts and costs: none is a real figure.
const PIECES: StockPiece[] = [
  { key: "icxc-bracelet", productId: "icxc-bracelet", variantId: null, title: "ICXC Nika Bracelet", label: null, photo: "https://avbqyvjgcrucjwevwixt.supabase.co/storage/v1/object/public/shop-media/products/1797528366538-1hzi8-cutout.png", status: "special_order", inStock: null, soldLast30: 0, waiting: 0, boxNeeds: 0, unitCostCents: 260 },
  { key: "hodegetria-christ-and-theotokos-icon", productId: "hodegetria-christ-and-theotokos-icon", variantId: null, title: "Hodegetria & Pantocrator Icon", label: null, photo: "https://avbqyvjgcrucjwevwixt.supabase.co/storage/v1/object/public/shop-media/products/1797377433076-m6kj4-cutout.png", status: "special_order", inStock: null, soldLast30: 0, waiting: 0, boxNeeds: 0, unitCostCents: null },
  { key: "orthodox-cross-pendant-necklace-304-stainless-steel-cross-baptism-hip-hop-jewelry-silver-tone", productId: "orthodox-cross-pendant-necklace-304-stainless-steel-cross-baptism-hip-hop-jewelry-silver-tone", variantId: null, title: "Orthodox Cross Pendant Necklace", label: null, photo: "https://avbqyvjgcrucjwevwixt.supabase.co/storage/v1/object/public/shop-media/products/1797324864902-232xe-cutout.png", status: "special_order", inStock: null, soldLast30: 0, waiting: 0, boxNeeds: 0, unitCostCents: null },
  { key: "russian-christ-flag", productId: "russian-christ-flag", variantId: null, title: "Christ Flag, Russian", label: null, photo: "https://avbqyvjgcrucjwevwixt.supabase.co/storage/v1/object/public/shop-media/products/1789568248952-fldn3-image-removebg-preview-6.png", status: "special_order", inStock: null, soldLast30: 0, waiting: 2, boxNeeds: 0, unitCostCents: 386 },
  { key: "virgin-of-vladimir-icon-with-engraved-frame", productId: "virgin-of-vladimir-icon-with-engraved-frame", variantId: null, title: "Virgin of Vladimir Icon With Hand Carved Frame", label: null, photo: "https://avbqyvjgcrucjwevwixt.supabase.co/storage/v1/object/public/shop-media/products/1789517132387-ibkk7-image-removebg-preview-4.png", status: "special_order", inStock: null, soldLast30: 0, waiting: 0, boxNeeds: 0, unitCostCents: null },
  { key: "eastern-orthodox-ring", productId: "eastern-orthodox-ring", variantId: null, title: "Eastern Orthodox Ring", label: null, photo: "https://avbqyvjgcrucjwevwixt.supabase.co/storage/v1/object/public/shop-media/products/1789515449003-h9eqt-image-removebg-preview-3.png", status: "special_order", inStock: null, soldLast30: 0, waiting: 0, boxNeeds: 0, unitCostCents: null },
  { key: "greek-christ-flag", productId: "greek-christ-flag", variantId: null, title: "Christ Flag, Greek", label: null, photo: "https://avbqyvjgcrucjwevwixt.supabase.co/storage/v1/object/public/shop-media/products/1788030106175-craiyon-150113-image.png", status: "special_order", inStock: null, soldLast30: 0, waiting: 0, boxNeeds: 0, unitCostCents: 409 },
  { key: "orthodox-cross-beanie", productId: "orthodox-cross-beanie", variantId: null, title: "Orthodox Cross Beanie", label: null, photo: "https://avbqyvjgcrucjwevwixt.supabase.co/storage/v1/object/public/shop-media/products/1788019358021-image-removebg-preview.png", status: "ready_to_ship", inStock: 1, soldLast30: 1, waiting: 0, boxNeeds: 0, unitCostCents: 494 },
  { key: "byzantine-three-beam-wall-cross", productId: "byzantine-three-beam-wall-cross", variantId: null, title: "Three-Beam Byzantine Wall Cross", label: null, photo: "/shop/media/byzantine-three-beam-wall-cross.png", status: "ready_to_ship", inStock: 3, soldLast30: 2, waiting: 0, boxNeeds: 1, unitCostCents: 300 },
  { key: "prayer-rope-cross-tassel", productId: "prayer-rope-cross-tassel", variantId: null, title: "Prayer Rope with Cross & Tassel", label: null, photo: "/shop/media/prayer-rope-blessing-cross-tassel.png", status: "special_order", inStock: 0, soldLast30: 1, waiting: 0, boxNeeds: 0, unitCostCents: 390 },
  { key: "greek-33-knot-prayer-rope", productId: "greek-33-knot-prayer-rope", variantId: null, title: "33-Knot Orthodox Prayer Rope (Komboskoini)", label: null, photo: "/shop/media/greek-33-knot-prayer-rope.png", status: "special_order", inStock: null, soldLast30: 0, waiting: 1, boxNeeds: 0, unitCostCents: 307 },
];

const ORDERS: StockOrder[] = [{ id: "o1", key: "prayer-rope-cross-tassel", qty: 5, paidCents: 1950, orderedAt: "2026-12-18T16:00:00Z", receivedAt: null }];

let made = 0;

export function StockPreview() {
  const [pieces, setPieces] = useState(PIECES);
  const [orders, setOrders] = useState(ORDERS);
  return (
    <div className="adm adm-page min-h-[100dvh]" style={{ background: "var(--adm-bg)", color: "var(--adm-ink)" }}>
      <div className="mx-auto max-w-[760px] px-4 py-6">
        <StockPanel
          pieces={pieces}
          orders={orders}
          onOrder={(key, qty, paidCents) => setOrders((o) => [...o, { id: `new-${(made += 1)}`, key, qty, paidCents, orderedAt: new Date().toISOString(), receivedAt: null }])}
          onReceive={(id) => {
            const got = orders.find((o) => o.id === id);
            if (!got) return;
            setOrders((o) => o.map((x) => (x.id === id ? { ...x, receivedAt: new Date().toISOString() } : x)));
            setPieces((ps) =>
              ps.map((p) => {
                if (p.key !== got.key) return p;
                const count = Math.max(0, p.inStock ?? 0) + got.qty;
                return { ...p, inStock: count, status: statusAfter(p.status, count) };
              }),
            );
          }}
        />
      </div>
    </div>
  );
}
