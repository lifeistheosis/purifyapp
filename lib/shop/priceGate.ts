/**
 * Nothing goes live without a price. Checkout charges the price on the product's own row (lib/shop/checkout.ts), and
 * the database allows 0, so a piece published at 0 would sell for nothing. A draft started on his phone waits at 0
 * until his computer reads Temu's price (his pick A, 2026-12-13), which made the gap worth closing: both ways a piece
 * goes live (the editor's save, app/api/admin/shop/products; the shelf's switch, app/api/admin/shop/listings) ask.
 */
export const NO_PRICE_TO_PUBLISH = "Give it a price before it goes live.";

export function blocksPublish(status: string | undefined, priceCents: number | null | undefined): boolean {
  return status === "published" && !(Number(priceCents) > 0);
}
