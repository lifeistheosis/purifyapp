/**
 * Bundles: a retail price and a discount preset (docs/plans/shop/bundle-discount.md; his word, 2026-12-17: "allow a
 * automatic discounter for bundles also. i.e you put the "retail" and then the % discount presets").
 *
 * The retail is what the bundle's items come to on their own, each at its own price; a preset takes a share off it.
 * Shown struck through beside the price, never charged: the checkout charges the type's own price.
 */

export const BUNDLE_PRESETS = [10, 15, 20, 25] as const;

/** What the held items come to, each at its own price (a type with none sells at the product's). */
export function retailOf(held: { price_cents: number | null }[], productPriceCents: number): number {
  return held.reduce((sum, t) => sum + (t.price_cents ?? productPriceCents), 0);
}

/** The retail less a share, to the cent. */
export function bundlePrice(retailCents: number, percent: number): number {
  return Math.round(retailCents * (1 - percent / 100));
}

/** The share a price takes off its retail, as a whole percent; null when there is no saving to show. */
export function savingPercent(priceCents: number, retailCents: number | null | undefined): number | null {
  if (retailCents == null || retailCents <= priceCents || retailCents <= 0) return null;
  return Math.round(((retailCents - priceCents) / retailCents) * 100);
}
