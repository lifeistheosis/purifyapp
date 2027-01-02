// What a RevenueCat event does to an entitlements row.
//
// The rule that matters: **an event speaks only for the products it carries,
// and writes only the columns it speaks for.** An event about Plus says the day
// and the source of Plus. It never touches the day of Pro, nor the supporter's
// mark. A Plus renewal that wrote `pro_until: null` once ended a given Pro that
// nothing had cancelled. Then every column was carried forward from a row read
// a moment before, and that lost a Pro as well: at a step up from Plus to Pro
// in the App Store two events come together, and the one about Plus put back
// the "no Pro" it had read before the other wrote (audit F-60). What is not
// written cannot be lost. Pro ends when Pro's OWN expiry arrives, which reaches
// this same path carrying the `pro` entitlement.
//
// Pro carries Plus, so an event about Pro says the day of Plus too. That once
// took a Plus they had paid for: a month of Pro on top of a year of Plus wrote
// the month over the year, and when Pro was over they had nothing (audit F-61).
// So it looks at the row first, and leaves a longer Plus where it stands
// (proColumns): one they pay for, and the Plus that readers from before the
// paywall were given for good. What RevenueCat knows of a paid one is asked when
// Pro is over (lib/premium/lifetimeBilling.server.ts, plusAfterPro).
//
// Deliberately NOT "extend, never truncate" the way a gift is
// (lib/gifts/grant.ts). A subscription MUST be able to shorten access:
// refunds, downgrades and billing failures arrive as an earlier
// expiration_at_ms, and keeping the later date would keep serving Plus to
// someone who was refunded. A failed charge shortens it to the day the store
// gives them to mend it, not to the day before it, and what is said of that plan
// afterwards does not take those days back (lastDayOf, dayOn, audit F-75).
//
// A gift and a subscription both land in one plus_until column, so the days of a
// member with a gift are worked out from what is kept of both, and never from
// the column (audit F-53, lib/gifts/days.ts). What is here writes everybody
// else's.

import type { SupabaseClient } from "@supabase/supabase-js";

import { storeOfSource } from "@/lib/premium/lifetimeBilling";

/**
 * The columns an event speaks for. Pro is a superset of Plus, so a Pro event says both days, and the same one. Where a
 * member's days are worked out from everything that is kept, the renewal and the failed card are said with them
 * (lib/gifts/days.ts).
 */
export type GrantColumns = { plus_until: string; plus_source: string; pro_until?: string; auto_renew?: boolean | null; billing_issue_at?: string | null };

/**
 * @param isPro  does this event carry the `pro` entitlement?
 * @param until  the event's expiration_at_ms, as an ISO string.
 * @param source the store it came from, in Purify's word (lib/billing/plusSource.ts).
 */
export function grantColumns({ isPro, until, source }: { isPro: boolean; until: string; source: string }): GrantColumns {
  return { plus_until: until, plus_source: source, ...(isPro ? { pro_until: until } : {}) };
}

/**
 * The last day an event gives, in ms, or null when it has none to give.
 *
 * A renewal that could not be charged names the end of the month that was paid, already past, and in a field of its
 * own, on that event alone, the day to which the store still gives them what they pay for while it tries again
 * (RevenueCat, "Subscription billing retry and grace periods"). That day is the one to keep: with the past one a paying
 * member lost Plus at the first failed charge, and was written to the next morning that it had ended. Where the store
 * gives no such days it is null, and the past day stands.
 *
 * The cancellation that comes beside it (BILLING_ERROR) names the past day and knows nothing of the others. The two can
 * land in either order, so it gives no day: the one it names is on the row since their last renewal.
 *
 * Nor does a word about what comes next end anything: renewal turned off or on again, a change of plan. Where the day it
 * names was over already when it was said, they stand in those days of grace, or have just paid for another plan, and
 * the day on the row is the true one. What is over is told by its own word (EXPIRATION), and money given back is not
 * about what comes next: a refund (CUSTOMER_SUPPORT) gives its day.
 */
export function lastDayOf(event: {
  type?: string;
  expiration_at_ms?: number | null;
  grace_period_expiration_at_ms?: number | null;
  event_timestamp_ms?: number | null;
  cancel_reason?: unknown;
}): number | null {
  const paid = event.expiration_at_ms ?? null;
  if (event.type === "CANCELLATION" && event.cancel_reason === "BILLING_ERROR") return null;
  const ofWhatComesNext = event.type === "PRODUCT_CHANGE" || event.type === "UNCANCELLATION" || (event.type === "CANCELLATION" && event.cancel_reason !== "CUSTOMER_SUPPORT");
  if (ofWhatComesNext && paid !== null && paid <= (event.event_timestamp_ms ?? 0)) return null;
  if (event.type !== "BILLING_ISSUE" || paid === null) return paid;
  return Math.max(paid, event.grace_period_expiration_at_ms ?? 0);
}

/** What a member's row says of their plans, and since when a charge of theirs has failed. */
export type HeldPlans = { plus_until: string | null; plus_source: string | null; pro_until: string | null; updated_at: string | null; billing_issue_at?: string | null };

/**
 * The day an event gives on the row that is there, in ms, or null when it has none to give.
 *
 * The word that a plan is over after a failed charge (EXPIRATION) names the month that was paid, though the store has
 * given them what they pay for since. Written down as it stands, that day says that they have had nothing for days. The
 * letter about an end goes to who lost it in the last two days, so it never went, and "a month on" came early.
 *
 * So the day on the row stands once it has passed: that is when they lost it. Still ahead, the store ended it sooner,
 * and the end is the moment of the word. It is never later than that.
 *
 * A change of plan (PRODUCT_CHANGE) names the last day of the plan they leave, which has been on the row since that plan
 * was paid for. The payment for the new one comes beside it, and can be the first to land. So it gives its day only where
 * the row has an earlier one: written over the new plan's, a year just paid for went back to the month (audit F-79).
 *
 * Any other word gives the day it names (lastDayOf).
 */
export function dayOn(row: HeldPlans, event: Parameters<typeof lastDayOf>[0] & { expiration_reason?: unknown }, isPro: boolean, now: Date): number | null {
  const named = lastDayOf(event);
  if (named === null) return null;
  const stands = Date.parse((isPro ? row.pro_until : row.plus_until) ?? "") || 0;
  if (event.type === "PRODUCT_CHANGE") return named > stands ? named : null;
  if (event.type !== "EXPIRATION" || !(row.billing_issue_at || event.expiration_reason === "BILLING_ERROR")) return named;
  return Math.min(event.event_timestamp_ms ?? Infinity, now.getTime(), Math.max(named, stands));
}

/** A last day from here on has no end to speak of: Plus given for good to readers from before the paywall (scripts/grandfather-plus.mjs), and Plus for life. */
const FOR_GOOD = Date.UTC(2090, 0);
export const forGood = (row: Pick<HeldPlans, "plus_until">) => !!row.plus_until && Date.parse(row.plus_until) >= FOR_GOOD;

/**
 * The last day of a Plus of their own, one they pay for or were given for good,
 * or null when the row holds none. An event about Pro writes one day in both
 * places, so a day of Plus that is not Pro's, beside the name of a store, came
 * with word of Plus itself.
 */
export function ownPlus(row: HeldPlans): number | null {
  if (!row.plus_until) return null;
  const plus = Date.parse(row.plus_until);
  if (forGood(row)) return plus;
  if (!storeOfSource(row.plus_source ?? "")) return null;
  return row.pro_until && Date.parse(row.pro_until) === plus ? null : plus;
}

/**
 * What an event about Pro writes on the row that is there.
 *
 *   Pro runs, and as far as their own Plus or further   both days, as ever.
 *   Pro runs, and their own Plus runs further           its own day, and its store: that is where they manage what they have.
 *   Pro is over                                         its own day alone. Of a Plus of theirs it knows nothing.
 *
 * Plus given for good has its own name back once Pro is over. (On a row for
 * life the table's guard says "lifetime" then, keep_plus_for_life.)
 *
 * The App Store holds the two in one group: there Pro takes the place of the
 * Plus, and Apple gives back what was left of it. So a first Pro bought there,
 * by a member whose Plus was bought there, writes both days. Once they have had
 * a Pro, the store on the row may be that one's, and only RevenueCat can say.
 */
export function proColumns({ until, source }: { until: string; source: string }, row: HeldPlans, now: Date): Partial<GrantColumns> {
  const own = ownPlus(row);
  const pro = Date.parse(until);
  const runs = pro > now.getTime();
  const tookItsPlace = source === "apple" && row.plus_source === "apple" && row.pro_until === null;
  if (own === null || tookItsPlace || (runs && pro >= own)) return grantColumns({ isPro: true, until, source });
  const name = runs ? storeOfSource(source) && source : forGood(row) && "legacy";
  return { pro_until: until, ...(name ? { plus_source: name } : {}) };
}

/** Their row once the write is done and as it stood before (null when it was not looked at, or not there), or why nothing was written. */
export type Written = { row: HeldPlans; before: HeldPlans | null; error: null } | { row: null; error: string };

const NO_PLAN: HeldPlans = { plus_until: null, plus_source: null, pro_until: null, updated_at: null };
const COLUMNS = "plus_until, plus_source, pro_until, updated_at, billing_issue_at";

/**
 * Write what an event says, and nothing else: the row is changed where it
 * stands, and made only when there is none.
 *
 * `says` that depends on the row is asked with the row in hand, and is written
 * only over the two days it saw there. If another event came in between, the
 * row is looked at again. When it says nothing, the row stays as it is.
 *
 * Not one upsert of these columns, short as it would be. The table's two guards
 * (keep_plus_for_life, keep_plus_week) read Pro's day off the row they are
 * handed, and an upsert hands them the new values alone before it finds the old
 * row. A free week that waits for a plan to end would begin while Pro still runs.
 *
 * What is refused is not written in another way. The table's own function,
 * upsert_entitlement, writes the whole row: at a member's first plan it would put
 * "no Pro" over a Pro that another event wrote in between. The webhook answers
 * 500, and RevenueCat sends the event again.
 */
export async function writeGrant(admin: SupabaseClient, userId: string, says: GrantColumns | ((row: HeldPlans) => Partial<GrantColumns>)): Promise<Written> {
  const table = () => admin.from("entitlements");
  const failed = (error: { message: string }): Written => ({ row: null, error: error.message });

  for (let tries = 0; tries < 3; tries += 1) {
    let before: HeldPlans | null = null;
    if (typeof says === "function") {
      const { data, error } = await table().select(COLUMNS).eq("user_id", userId).maybeSingle();
      if (error) return failed(error);
      before = data as HeldPlans | null;
    }
    const columns = typeof says === "function" ? says(before ?? NO_PLAN) : says;
    if (!Object.keys(columns).length) return { row: before ?? NO_PLAN, before, error: null };
    const values = { ...columns, updated_at: new Date().toISOString() };

    if (before || typeof says !== "function") {
      let change = table().update(values).eq("user_id", userId);
      for (const day of before ? (["plus_until", "pro_until"] as const) : []) change = before?.[day] ? change.eq(day, before[day]) : change.is(day, null);
      const { data, error } = await change.select(COLUMNS);
      if (error) return failed(error);
      if (data[0]) return { row: data[0] as HeldPlans, before, error: null };
      if (before) continue;
    }

    // No row yet: the first plan they have had.
    const { error: refused } = await table().insert({ user_id: userId, ...values });
    if (!refused) return { row: { ...NO_PLAN, ...values }, before: null, error: null };
    // Another event made the row a moment before, so this one changes it.
    if (refused.code !== "23505") return failed(refused);
  }
  return failed({ message: "the row changed each time it was looked at" });
}
