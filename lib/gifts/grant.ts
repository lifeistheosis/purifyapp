// What a claimed gift does to an entitlements row.
//
// Pure so the claim route's money-adjacent math is testable without a
// database. The rules that matter:
//
//   * A gift EXTENDS, never truncates. If the reader already has paid time
//     left, the gift stacks on top of it rather than overwriting the expiry
//     with now + days. (The admin comp route deliberately sets an absolute
//     window; a gift must not, or gifting someone a week would shorten a
//     paid year.)
//   * Pro implies Plus, so a Pro gift carries plus_until forward to at least
//     the new Pro expiry. A longer Plus of theirs is not cut, nor is it one of
//     the gift's days: it may be refunded while the gift is opened.
//   * A Plus gift NEVER touches pro_until. Comp clears the other tier so the
//     grant is exactly what the admin picked; a gift is additive and must not
//     silently demote a Pro member who is handed a Plus gift.
//   * And it begins after a Pro that runs, since Pro is Plus too: a gift's day
//     is used only on a day they had nothing (audit F-53). Counted from an older
//     Plus that is over, the box named a day weeks too early.
//   * Only the gift's own days are written, and each only where it is later
//     than the one that stands on the row at that moment (giftColumns). A plan
//     bought as the gift is opened is never written away (audit F-66).

import { forGood, type GrantColumns, type HeldPlans } from "@/lib/billing/webhookGrant";
import { storeOfSource } from "@/lib/premium/lifetimeBilling";

export type EntitlementDates = {
  plus_until?: string | null;
  pro_until?: string | null;
};

/** The last days a gift itself comes to. A gift of Plus says nothing of Pro: null. */
export type GiftGrant = {
  plusUntil: string;
  proUntil: string | null;
};

const DAY_MS = 86_400_000;

/** Later of two instants; treats null/invalid as "no time left". */
function latest(a: number, b: string | null | undefined): number {
  if (!b) return a;
  const t = new Date(b).getTime();
  return Number.isFinite(t) && t > a ? t : a;
}

/**
 * Resolve the new expiry dates for claiming `days` of `tier`.
 *
 * @param row   the reader's current entitlements row (or null when absent).
 * @param tier  what the gift grants.
 * @param days  length of the gift in days (> 0).
 * @param now   clock injection point for tests; defaults to now.
 */
export function computeGiftGrant(
  row: EntitlementDates | null | undefined,
  tier: "plus" | "pro",
  days: number,
  now: Date = new Date(),
): GiftGrant {
  const nowMs = now.getTime();
  const span = Math.max(0, Math.round(days)) * DAY_MS;

  if (tier === "pro") {
    // Stack on whatever Pro time is left, not on `now`.
    const proEnd = new Date(latest(nowMs, row?.pro_until) + span).toISOString();
    return { proUntil: proEnd, plusUntil: proEnd };
  }

  const plusBase = latest(latest(nowMs, row?.plus_until), row?.pro_until);
  return { plusUntil: new Date(plusBase + span).toISOString(), proUntil: null };
}

/**
 * Whether a gift's days may stand on the row already, asked when an answer was
 * lost and nobody knows. Not where an earlier day stands. And not for a gift of
 * Plus where a store is named, since every word of a store writes over it. Only
 * a Plus given for good stays where it is under a word of Pro, which puts its
 * own store's name beside it (proColumns).
 */
export function mayBeThere(grant: GiftGrant, row: HeldPlans): boolean {
  if (!grant.proUntil && storeOfSource(row.plus_source ?? "") && !forGood(row)) return false;
  const [day, stands] = grant.proUntil ? [grant.proUntil, row.pro_until] : [grant.plusUntil, row.plus_until];
  return stands !== null && Date.parse(stands) >= Date.parse(day);
}

/**
 * What a gift writes on the row that stands there now: its own days, each only
 * where it is later, and its own name with them. Nothing when both are there.
 */
export function giftColumns(grant: GiftGrant, row: Pick<HeldPlans, "plus_until" | "pro_until">): Partial<GrantColumns> {
  const later = (day: string | null, is: string | null) => day !== null && (!is || Date.parse(day) > Date.parse(is));
  const plus = later(grant.plusUntil, row.plus_until) && { plus_until: grant.plusUntil };
  const pro = later(grant.proUntil, row.pro_until) && { pro_until: grant.proUntil as string };
  return plus || pro ? { ...plus, ...pro, plus_source: "gift" } : {};
}
