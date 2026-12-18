// When a piece arrives, in dates, and whether that is in time for the Nativity (2.1, suggestions round 7, item 1; his
// yes of 2026-12-18: "say when it arrives, and be honest about Christmas"). A buyer read "Special Order · Dispatches
// in 2 to 4 weeks" and worked out alone that a flag ordered on December 18 came in mid-January, then left at checkout
// (8 of 10 checkouts in 30 days). An honest date turns that surprise into a choice made at the start.
//
// Pure: the day, the listing's dispatch window and the post are inputs, so the page, the cards and the tests count the
// same way. Every day is a UTC calendar day at noon, so nothing moves across midnight.

import { christmasSeason, utcDay } from "@/lib/gifts/season";

/**
 * The post, after the piece leaves: business days inside the United States, the only country checkout ships to
 * (lib/shop/checkout.ts). A shipping term, so his: proposed at USPS Ground Advantage's own published range, 2 to 5
 * business days, until he names the carrier's (docs/plans/shop/round-7.md).
 */
export const POST_BUSINESS_DAYS = { min: 2, max: 5 } as const;

/** Whether a piece can be ordered now, so has an arrival to say: ready to ship, or a special order. */
export function arrives(status: string): boolean {
  return status === "ready_to_ship" || status === "special_order";
}

/** The days the post does not move, by month and day: the fixed federal holidays. An estimate, so the moving ones are left out. */
const NO_POST = new Set(["01-01", "06-19", "07-04", "11-11", "12-25"]);

const DAY = 86_400_000;
const key = (d: Date) => `${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
const workday = (d: Date) => d.getUTCDay() !== 0 && d.getUTCDay() !== 6 && !NO_POST.has(key(d));

export function addDays(d: Date, n: number): Date {
  return new Date(utcDay(d).getTime() + n * DAY);
}

/** n working days after a day (n = 0 is the day itself, moved on to a working day when it is not one). */
export function addWorkdays(d: Date, n: number): Date {
  let at = utcDay(d);
  while (!workday(at)) at = new Date(at.getTime() + DAY);
  for (let left = n; left > 0; ) {
    at = new Date(at.getTime() + DAY);
    if (workday(at)) left -= 1;
  }
  return at;
}

export type Arrival = { from: Date; to: Date };

/**
 * The days a piece ordered today should arrive between: its dispatch window, read as the page reads it (in weeks, so
 * calendar days, from a fortnight up; in business days below; lib/shop/format.ts and the product page's
 * dispatchWindowMessage), then the post.
 */
export function arrivalWindow(now: Date, dispatchMinDays: number, dispatchMaxDays: number): Arrival {
  const lo = Math.max(0, Math.min(dispatchMinDays, dispatchMaxDays));
  const hi = Math.max(0, dispatchMinDays, dispatchMaxDays);
  const weeks = hi >= 14;
  const leaveFrom = weeks ? addDays(now, lo) : addWorkdays(now, lo);
  const leaveBy = weeks ? addDays(now, hi) : addWorkdays(now, hi);
  return { from: addWorkdays(leaveFrom, POST_BUSINESS_DAYS.min), to: addWorkdays(leaveBy, POST_BUSINESS_DAYS.max) };
}

/** The Nativity a buyer is shopping for: Christmas Day until it passes, then January 7, the Nativity on the old calendar. */
export function nativityAhead(now: Date): { day: Date; which: "dec25" | "jan7" } | null {
  if (!christmasSeason(now)) return null;
  const today = utcDay(now);
  const y = today.getUTCFullYear();
  if (today.getUTCMonth() === 11 && today.getUTCDate() <= 25) return { day: new Date(Date.UTC(y, 11, 25, 12)), which: "dec25" };
  const janYear = today.getUTCMonth() === 0 ? y : y + 1;
  return { day: new Date(Date.UTC(janYear, 0, 7, 12)), which: "jan7" };
}

export type ChristmasNote = { note: "in-time" | "may-miss" | "after"; which: "dec25" | "jan7" };

/**
 * In the gift's Christmas season (until January 7), whether a piece ordered today comes in time: before the day, maybe
 * not (the window runs past it), or after it. Null out of season.
 */
export function christmasNote(now: Date, arrival: Arrival): ChristmasNote | null {
  const ahead = nativityAhead(now);
  if (!ahead) return null;
  const day = ahead.day.getTime();
  if (arrival.to.getTime() < day) return { note: "in-time", which: ahead.which };
  if (arrival.from.getTime() >= day) return { note: "after", which: ahead.which };
  return { note: "may-miss", which: ahead.which };
}

/** The message keys for a note (lib/i18n/messages, shop.christmas*). */
export function christmasNoteKey(n: ChristmasNote): string {
  const day = n.which === "dec25" ? "Dec25" : "Jan7";
  return n.note === "in-time" ? `shop.christmasInTime${day}` : n.note === "after" ? `shop.christmasAfter${day}` : `shop.christmasMayMiss${day}`;
}
