// The gift of Plus: its price, when it can arrive, its Christmas season and how its code looks, with nothing in it a browser cannot carry
// (no node:crypto, no zod). The paywall's door to the gift and the bell's notice of it read these on every screen
// (2.1, suggestions round 1, item 1; his yes of 2026-12-18), so they stand apart from the checkout's own rules in
// lib/gifts/card.ts, which re-exports them.

/** The gift, as he set it: a year of Plus for $59.99. */
export const GIFT_CARD = { cents: 5999, currency: "usd", days: 365 } as const;

/** When it arrives: now, Christmas Day, or the Nativity on the old calendar. */
export const GIFT_WHEN = ["now", "dec25", "jan7"] as const;
export type GiftWhen = (typeof GIFT_WHEN)[number];

/** The secret in the link, as it is made in ./card.ts: 24 letters and digits, nothing to confuse (no 0/O, 1/I). */
export const GIFT_CODE = /^[A-HJ-NP-Z2-9]{24}$/;

/** The day in UTC, at noon, so no date moves across midnight. */
export const utcDay = (d: Date) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 12));

/**
 * The choices the page offers today: a Christmas date only in its season (from
 * 1 November) and only while it is still ahead, so no one buys a gift for a day
 * eleven months away by mistake.
 */
export function whenChoices(now: Date): GiftWhen[] {
  const today = utcDay(now);
  const y = today.getUTCFullYear();
  const m = today.getUTCMonth();
  const out: GiftWhen[] = ["now"];
  const inSeason = m >= 10 || (m === 0 && today.getUTCDate() <= 7);
  if (!inSeason) return out;
  const dec25 = new Date(Date.UTC(m === 0 ? y - 1 : y, 11, 25, 12));
  const jan7 = new Date(Date.UTC(m === 0 ? y : y + 1, 0, 7, 12));
  if (today.getTime() < dec25.getTime()) out.push("dec25");
  if (today.getTime() < jan7.getTime()) out.push("jan7");
  return out;
}

/** Whether the gift is in its Christmas season: a day of Christmas or of the Nativity can still be chosen. */
export function christmasSeason(now: Date): boolean {
  return whenChoices(now).length > 1;
}

/**
 * The year of the season a day stands in (the January days belong to the December before), so the bell's notice has
 * one name for the whole season on every device, and a reader who swiped it away does not see it again until the next.
 */
export function giftSeasonYear(now: Date): number {
  const today = utcDay(now);
  return today.getUTCMonth() === 0 ? today.getUTCFullYear() - 1 : today.getUTCFullYear();
}

/** The gift's price in the reader's own way of writing money. */
export function giftPrice(locale: string): string {
  return new Intl.NumberFormat(locale, { style: "currency", currency: GIFT_CARD.currency.toUpperCase() }).format(GIFT_CARD.cents / 100);
}
