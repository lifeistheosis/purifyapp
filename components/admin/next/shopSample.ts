import type { StockOrder, StockPiece } from "@/lib/shop/stockPlan";

/**
 * The shop's pieces for the redrawn Shop (app/admin/next-preview): their public titles, prices, photos and counts, as
 * the shop's own page gives them (read 2026-12-23). WHAT IS MADE UP: every cost (a third of the price), what sold, the
 * buyer who waits, the purchase on its way. None of his private figures is here, since the repository is public.
 */

// The shop's own storage, from the address the site already has (no host written here: noThirdPartyLoads.test.ts).
const MEDIA = `${process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""}/storage/v1/object/public/shop-media/products/`;

type Row = [slug: string, title: string, priceCents: number, status: StockPiece["status"], inStock: number | null, photo: string];

const ROWS: Row[] = [
  ["icxc-bracelet", "ICXC Nika Bracelet", 2999, "special_order", null, MEDIA + "1797528366538-1hzi8-cutout.png"],
  ["hodegetria-christ-and-theotokos-icon", "Hodegetria & Pantocrator Icon", 5599, "special_order", null, MEDIA + "1797377433076-m6kj4-cutout.png"],
  ["orthodox-cross-pendant-necklace-304-stainless-steel-cross-baptism-hip-hop-jewelry-silver-tone", "Orthodox Cross Pendant Necklace", 2899, "ready_to_ship", 2, MEDIA + "1797324864902-232xe-cutout.png"],
  ["russian-christ-flag", "Christ Flag, Russian", 2499, "special_order", null, MEDIA + "1789568248952-fldn3-image-removebg-preview-6.png"],
  ["virgin-of-vladimir-icon-with-engraved-frame", "Virgin of Vladimir Icon With Hand Carved Frame", 2999, "special_order", null, MEDIA + "1789517132387-ibkk7-image-removebg-preview-4.png"],
  ["eastern-orthodox-ring", "Eastern Orthodox Ring", 2999, "out_of_stock", null, MEDIA + "1789515449003-h9eqt-image-removebg-preview-3.png"],
  ["greek-christ-flag", "Christ Flag, Greek", 2499, "special_order", null, MEDIA + "1788030106175-craiyon-150113-image.png"],
  ["orthodox-cross-beanie", "Orthodox Cross Beanie", 2499, "special_order", null, MEDIA + "1788019358021-image-removebg-preview.png"],
  ["byzantine-three-beam-wall-cross", "Three-Beam Byzantine Wall Cross", 1499, "ready_to_ship", 1, "/shop/media/byzantine-three-beam-wall-cross.png"],
  ["prayer-rope-cross-tassel", "Prayer Rope with Cross & Tassel", 2995, "special_order", null, "/shop/media/prayer-rope-blessing-cross-tassel.png"],
  ["greek-33-knot-prayer-rope", "33-Knot Orthodox Prayer Rope (Komboskoini)", 1499, "ready_to_ship", 2, "/shop/media/greek-33-knot-prayer-rope.png"],
];

export type SamplePiece = StockPiece & { priceCents: number; state: "live" | "draft" | "paused" };

const waits = "virgin-of-vladimir-icon-with-engraved-frame";
const sells: Record<string, number> = { "greek-33-knot-prayer-rope": 2, "prayer-rope-cross-tassel": 3, [waits]: 1 };

export const SAMPLE_PIECES: SamplePiece[] = ROWS.map(([slug, title, priceCents, status, inStock, photo]) => ({
  key: slug,
  productId: slug,
  variantId: null,
  title,
  label: null,
  photo,
  status,
  inStock,
  soldLast30: sells[slug] ?? 0,
  waiting: slug === waits ? 1 : 0,
  boxNeeds: 0,
  unitCostCents: slug === "greek-christ-flag" ? null : Math.round(priceCents / 3),
  priceCents,
  state: "live",
}));

export const SAMPLE_ORDERS: StockOrder[] = [{ id: "o1", key: "prayer-rope-cross-tassel", qty: 5, paidCents: 4990, orderedAt: "2026-12-18T16:00:00Z", receivedAt: null }];
