"use client";

/**
 * The Catalogue's shelf on the shop's live pieces (their public titles, prices and photos), for the drawing he says yes
 * or no to (app/admin/shelf-preview; his word, 2026-12-19: "remove the white image background"). Each piece's cost is
 * a sample, a third of its price, so the bar under the price draws; nothing is fetched or saved.
 */

import { ShelfCard } from "./ShelfCard";

const PIECES: { title: string; priceCents: number; photo: string | null; quantity: number | null }[] = [
  { title: "ICXC Nika Bracelet", priceCents: 2999, photo: "https://avbqyvjgcrucjwevwixt.supabase.co/storage/v1/object/public/shop-media/products/1797528366538-1hzi8-cutout.png", quantity: null },
  { title: "Hodegetria & Pantocrator Icon", priceCents: 5599, photo: "https://avbqyvjgcrucjwevwixt.supabase.co/storage/v1/object/public/shop-media/products/1797377433076-m6kj4-cutout.png", quantity: null },
  { title: "Orthodox Cross Pendant Necklace", priceCents: 2899, photo: "https://avbqyvjgcrucjwevwixt.supabase.co/storage/v1/object/public/shop-media/products/1797324864902-232xe-cutout.png", quantity: null },
  { title: "Christ Flag, Russian", priceCents: 2499, photo: "https://avbqyvjgcrucjwevwixt.supabase.co/storage/v1/object/public/shop-media/products/1789568248952-fldn3-image-removebg-preview-6.png", quantity: null },
  { title: "Virgin of Vladimir Icon With Hand Carved Frame", priceCents: 2999, photo: "https://avbqyvjgcrucjwevwixt.supabase.co/storage/v1/object/public/shop-media/products/1789517132387-ibkk7-image-removebg-preview-4.png", quantity: null },
  { title: "Eastern Orthodox Ring", priceCents: 2999, photo: "https://avbqyvjgcrucjwevwixt.supabase.co/storage/v1/object/public/shop-media/products/1789515449003-h9eqt-image-removebg-preview-3.png", quantity: 0 },
  { title: "Christ Flag, Greek", priceCents: 2499, photo: "https://avbqyvjgcrucjwevwixt.supabase.co/storage/v1/object/public/shop-media/products/1788030106175-craiyon-150113-image.png", quantity: null },
  { title: "Orthodox Cross Beanie", priceCents: 2499, photo: "https://avbqyvjgcrucjwevwixt.supabase.co/storage/v1/object/public/shop-media/products/1788019358021-image-removebg-preview.png", quantity: null },
  { title: "Three-Beam Byzantine Wall Cross", priceCents: 1499, photo: "/shop/media/byzantine-three-beam-wall-cross.png", quantity: null },
  { title: "Prayer Rope with Cross & Tassel", priceCents: 2995, photo: "/shop/media/prayer-rope-blessing-cross-tassel.png", quantity: null },
  { title: "33-Knot Orthodox Prayer Rope (Komboskoini)", priceCents: 1499, photo: "/shop/media/greek-33-knot-prayer-rope.png", quantity: 0 },
];

export function ShelfPreview() {
  return (
    <div className="adm adm-page min-h-[100dvh]" style={{ background: "var(--adm-bg)", color: "var(--adm-ink)" }}>
      <div className="mx-auto max-w-[1240px] px-4 py-6">
        <ul data-shelf-preview="" className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
          {PIECES.map((p) => (
            <li key={p.title}>
              <ShelfCard title={p.title} priceCents={p.priceCents} costCents={Math.round(p.priceCents / 3)} quantity={p.quantity} photo={p.photo} state="live" warning={null} onOpen={() => undefined} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
