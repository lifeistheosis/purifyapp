import { arrivalWindow, arrives } from "./arrival";
import type { ShopInventoryStatus } from "./types";
import { christmasSeason, utcDay } from "@/lib/gifts/season";

/**
 * The shop's Christmas delivery note (his word, 2026-12-19, relayed by the overseer: "draw a short Christmas delivery
 * note for the shop (nothing arrives before December 25; which pieces arrive before January 7)";
 * docs/plans/shop/christmas-delivery.md).
 *
 * For each Nativity still ahead in the season (December 25, then January 7), which pieces that can be ordered now come
 * in time, worked out from each piece's own arrival window (lib/shop/arrival.ts), so the note is as true as the dates
 * on the pieces' pages and moves with every day. A piece is sure when its whole window ends before the day, and may
 * when most of its window does (its middle is before the day); one whose window only grazes the day is not claimed for
 * it, so the note never sells a long chance as a likely one. Null out of the season (after January 7). Pure.
 */

export type DeliveryPiece = { slug: string; title: string; inventory_status: ShopInventoryStatus; dispatch_min_days: number; dispatch_max_days: number };

export type DeliveryDay = {
  which: "dec25" | "jan7";
  day: Date;
  /** The whole window ends before the day. */
  sure: DeliveryPiece[];
  /** Most of the window is before the day. */
  may: DeliveryPiece[];
  /** Pieces whose window opens before the day at all: when none is sure or likely, the note says "not likely", not "nothing". */
  possible: number;
};

export function christmasDelivery<P extends DeliveryPiece>(now: Date, products: readonly P[]): (DeliveryDay & { sure: P[]; may: P[] })[] | null {
  if (!christmasSeason(now)) return null;
  const today = utcDay(now);
  const y = today.getUTCFullYear();
  const dec25 = new Date(Date.UTC(today.getUTCMonth() === 0 ? y - 1 : y, 11, 25, 12));
  const jan7 = new Date(Date.UTC(today.getUTCMonth() === 0 ? y : y + 1, 0, 7, 12));
  const days: { which: "dec25" | "jan7"; day: Date }[] = [
    { which: "dec25" as const, day: dec25 },
    { which: "jan7" as const, day: jan7 },
  ].filter((d) => today.getTime() < d.day.getTime());
  if (days.length === 0) return null;
  const open = products.filter((p) => arrives(p.inventory_status));
  return days.map(({ which, day }) => {
    const sure: P[] = [];
    const may: P[] = [];
    let possible = 0;
    for (const p of open) {
      const w = arrivalWindow(now, p.dispatch_min_days, p.dispatch_max_days);
      const by = day.getTime();
      if (w.from.getTime() < by) possible += 1;
      if (w.to.getTime() < by) sure.push(p);
      else if ((w.from.getTime() + w.to.getTime()) / 2 < by) may.push(p);
    }
    return { which, day, sure, may, possible };
  });
}

/** At most this many pieces are named in a sentence; more are counted, each marked on its own page. */
export const NAMED = 2;

/**
 * A piece's name as a sentence says it. The shop names some pieces by what they are and then which, after a comma
 * ("Christ Flag, Greek"), and two of those in one sentence read as three ("Christ Flag, Greek and Orthodox Cross
 * Beanie"). So the which goes first ("Greek Christ Flag"), and the sentence gives each its own "the" (the overseer's
 * wording fix, at his yes, 2026-12-19: "The Greek Christ flag and the Orthodox cross beanie may arrive by January 7").
 * Only a one-word which after a single comma moves; any other title is said as it stands.
 */
export function spokenName(title: string): string {
  const t = title.trim();
  const m = /^([^,]+),\s*([^\s,]+)$/.exec(t);
  return m ? `${m[2]} ${m[1].trim()}` : t;
}

/**
 * A day's sentence, as a message key and its values: some in time; else some that may be; else none likely (a window
 * grazes the day); else nothing at all. One or two pieces are named, each by its spoken name, in a sentence of its own
 * for one and for two (the article and the "and" are the language's, in the message, not joined here).
 */
export function deliveryLine(d: DeliveryDay): { key: string; names: string[] | null; count: number } {
  const list = d.sure.length ? d.sure : d.may;
  if (list.length === 0) return { key: d.possible ? "shop.deliveryUnlikely" : "shop.deliveryNone", names: null, count: 0 };
  const kind = d.sure.length ? "Sure" : "May";
  return list.length > NAMED
    ? { key: `shop.delivery${kind}Count`, names: null, count: list.length }
    : { key: `shop.delivery${kind}${list.length === 1 ? "One" : "Two"}`, names: list.map((p) => spokenName(p.title)), count: list.length };
}
