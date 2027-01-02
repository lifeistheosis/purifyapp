import { forGood } from "@/lib/billing/webhookGrant";

import { isNewAccount } from "./newAccount";
import { lapsedAt, plusState, type EntitlementDates } from "./segments";

/**
 * Which time-based account emails are due, decided from the rows alone.
 *
 * The daily lifecycle job (/api/cron/lifecycle, or Run now in the admin Email
 * tab) reads entitlements and the open EIKON drops, hands them here, and sends
 * what comes back through sendOnce. Pure, so every rule below is a test.
 *
 * WINDOWS, NOT EXACT DAYS. Each email is due for a span of days rather than on
 * one day, so a job that does not run for a day, or runs twice, still sends
 * each email exactly once: the window catches the missed day and the dedupe
 * key stops the repeat.
 *
 *   plus_ending    renewal is OFF and access ends in the next three days.
 *                  Never for a renewing subscriber: plus_until is always about a
 *                  period ahead for them, and warning every renewing member
 *                  every month is the bug this rule exists to avoid. Also not
 *                  within 30 days of a billing issue, because that member has
 *                  already had the payment email and does not need a second.
 *   plus_ended     access ended in the last two days. While renewal is ON it
 *                  waits a day first: the store's word of a renewal can land
 *                  hours after the day it was due (RevenueCat, "Google Play
 *                  renewal extensions"), and a job that runs in those hours
 *                  would tell somebody who has just paid that it is over.
 *   winback        access ended 30 to 33 days ago. Keyed on the user alone, so
 *                  it is sent once in a member's life, never a second time.
 *   claim_closing  an open EIKON drop closes in the next 48 hours, to active
 *                  Pro members who have not claimed it yet.
 *   welcome        the catch-up for any account under seven days old. The
 *                  welcome is normally sent the moment someone signs up, but
 *                  "the moment" only exists on some paths: the web sign-in
 *                  callback, and the terms acceptance an app sign-up records.
 *                  A password sign-up with email confirmation off passes
 *                  through neither. Same key as the immediate send
 *                  (welcome:<user>), so an account that already had it is a
 *                  duplicate here, never a second email. Planned last and
 *                  newest first, because the job caps how many it sends a run.
 */

export type LifecycleRow = EntitlementDates & {
  /** Null when not known yet, which is every row until its next webhook event. */
  auto_renew: boolean | null;
  billing_issue_at: string | null;
  plus_source: string | null;
};

/**
 * A free trial still running, from the kept RevenueCat events: the newest
 * trial purchase of a reader with nothing after it (no renewal, expiration,
 * cancellation or billing issue), and the day it turns paid.
 */
export type OpenTrial = { userId: string; endsAt: string };

/**
 * A member who turned renewal off in the store, from the kept events: the
 * newest CANCELLATION (reason UNSUBSCRIBE) with no UNCANCELLATION after it,
 * and when it came.
 */
export type RecentCancel = { userId: string; eventId: string; at: string };

/** The question goes within three days of the cancellation, never later. */
export const CANCEL_QUESTION_MS = 3 * 86_400_000;

/** How long before a trial turns paid its reminder goes: two days. */
export const TRIAL_NOTICE_MS = 2 * 86_400_000;

export type OpenDrop = { id: string; title: string; claims_close_at: string | null };

export type PlannedEmail =
  /** `pro`: the plan ending is the higher one, which the email names (note 71, refinement 3). */
  | { kind: "plus_ending"; userId: string; dedupeKey: string; endsOn: Date; store: string | null; pro: boolean }
  | { kind: "plus_ended"; userId: string; dedupeKey: string; pro: boolean }
  /** One question after a member turns renewal off: why? (docs/plans/keep-members.md, step 3) */
  | { kind: "cancel_question"; userId: string; dedupeKey: string; endsOn: Date | null }
  /** A free trial that turns paid within two days (Level 1, his "do everything here", 2026-11-25). */
  | { kind: "trial_ending"; userId: string; dedupeKey: string; endsOn: Date; store: string | null }
  | { kind: "winback"; userId: string; dedupeKey: string; wasPro: boolean }
  | { kind: "claim_closing"; userId: string; dedupeKey: string; dropTitle: string; closesAt: Date }
  | { kind: "welcome"; userId: string; dedupeKey: string }
  | {
      kind: "order_address";
      userId: string | null;
      /** Straight from the order: a guest checkout has no account to look up. */
      to: string;
      dedupeKey: string;
      orderId: string;
      reminder: boolean;
    }
  | { kind: "care_guide"; userId: string | null; to: string; dedupeKey: string; orderId: string }
  | {
      kind: "review_ask";
      userId: string;
      to: string;
      dedupeKey: string;
      orderId: string;
      items: { title: string; slug: string }[];
    };

/** A delivered shop order, for the care guide. updated_at is when it was marked delivered. */
export type DeliveredOrder = {
  id: string;
  email: string | null;
  user_id: string | null;
  updated_at: string;
};

/**
 * A delivered order whose buyer has an account, with the pieces in it they
 * have not reviewed yet (lib/email/lifecycle.ts reads shop_reviews for that).
 * updated_at is when it was marked delivered, as for the care guide.
 */
export type ReviewAskOrder = {
  id: string;
  email: string | null;
  user_id: string;
  updated_at: string;
  unreviewed: { title: string; slug: string }[];
};

/** An account and when it was made: profiles.id and profiles.joined_at. */
export type AccountAge = { id: string; joined_at: string | null };

/** A paid shop order with no shipping address on it. */
export type OrderMissingAddress = {
  id: string;
  email: string | null;
  user_id: string | null;
  created_at: string;
};

const DAY = 86_400_000;

/**
 * Real welcome catch-up attempts in one run, enforced by the job
 * (lib/email/lifecycle.ts) through lib/email/drain.ts.
 *
 * Resend's Free plan sends 100 emails a day for the whole account, and the
 * first run with a key would have found 172 accounts waiting. Forty leaves most
 * of a day's allowance for the mail that cannot wait: order confirmations,
 * payment notices, support replies. Sign-ups ran about 25 a day in September
 * 2026, so a normal day never reaches it; a backlog drains newest first, and an
 * account that turns seven days old while waiting is not welcomed late.
 *
 * Here rather than in the job so the admin Email tab can say the number.
 */
export const WELCOME_SENDS_PER_RUN = 40;

const isoDay = (d: Date) => d.toISOString().slice(0, 10);

function ms(ts: string | null | undefined): number | null {
  if (!ts) return null;
  const t = new Date(ts).getTime();
  return Number.isFinite(t) ? t : null;
}

export function planLifecycle(input: {
  rows: readonly LifecycleRow[];
  openDrops: readonly OpenDrop[];
  /** drop id to the user ids that already claimed it */
  claimedBy: ReadonlyMap<string, ReadonlySet<string>>;
  now: Date;
  /** False when auto_renew could not be read (migration not applied). */
  renewalStateKnown?: boolean;
  /** Recently made accounts, for the welcome catch-up. */
  accounts?: readonly AccountAge[];
  /** Paid orders with no address, for the address prompt. */
  ordersMissingAddress?: readonly OrderMissingAddress[];
  /** Delivered orders, for the care guide. */
  deliveredOrders?: readonly DeliveredOrder[];
  /** Delivered orders with pieces not yet reviewed, for the review request. */
  reviewAsks?: readonly ReviewAskOrder[];
  /** Free trials still running, for the reminder before they turn paid. */
  trials?: readonly OpenTrial[];
  /** Members who turned renewal off lately, for the one question. */
  cancels?: readonly RecentCancel[];
}): PlannedEmail[] {
  const { rows, openDrops, claimedBy, now } = input;
  const t = now.getTime();
  const out: PlannedEmail[] = [];

  // One question after a member turns renewal off, within three days, once per
  // cancellation, and only while their renewal is still off (a member who
  // turned it back on is not asked). Not to a trial's cancel: that member
  // never paid, and the trial's own email says how it ends. Nor to anyone who
  // has Plus for life: the question says that their Plus is set to end.
  {
    const byUser = new Map(rows.map((r) => [r.user_id, r]));
    for (const c of input.cancels ?? []) {
      const at = Date.parse(c.at);
      const row = byUser.get(c.userId);
      if (!Number.isFinite(at) || t - at < 0 || t - at > CANCEL_QUESTION_MS) continue;
      if (row && (row.auto_renew === true || forGood(row))) continue;
      const until = Math.max(Date.parse(row?.plus_until ?? "") || 0, Date.parse(row?.pro_until ?? "") || 0);
      out.push({
        kind: "cancel_question",
        userId: c.userId,
        dedupeKey: `cancel_question:${c.eventId}`,
        endsOn: until > t ? new Date(until) : null,
      });
    }
  }

  // The free trial's reminder: within two days of turning paid, and only while
  // renewal is on (a reader who turned it off gets "ends in three days"
  // instead). Its store from the entitlement, so the email names the right one.
  if (input.renewalStateKnown !== false) {
    const byUser = new Map(rows.map((r) => [r.user_id, r]));
    for (const trial of input.trials ?? []) {
      const end = Date.parse(trial.endsAt);
      const row = byUser.get(trial.userId);
      if (!Number.isFinite(end) || end <= t || end - t > TRIAL_NOTICE_MS) continue;
      if (row?.auto_renew === false) continue;
      const endsOn = new Date(end);
      out.push({
        kind: "trial_ending",
        userId: trial.userId,
        dedupeKey: `trial_ending:${trial.userId}:${isoDay(endsOn)}`,
        endsOn,
        store: row?.plus_source ?? null,
      });
    }
  }

  // The care guide: once per order, five to thirty days after it was marked
  // delivered, long enough that it has been unpacked and short enough that it
  // is still news. Keyed on the order, so it is one email however many runs.
  for (const order of input.deliveredOrders ?? []) {
    const delivered = ms(order.updated_at);
    if (!order.email || delivered === null) continue;
    const age = t - delivered;
    if (age < 5 * DAY || age > 30 * DAY) continue;
    out.push({
      kind: "care_guide",
      userId: order.user_id,
      to: order.email,
      dedupeKey: `care_guide:${order.id}`,
      orderId: order.id,
    });
  }

  // The review request: once per order, ten to forty days after delivery, so
  // it follows the care guide (day five) rather than arriving with it, and a
  // piece has been lived with before anyone is asked about it. Only for the
  // pieces still unreviewed, so a buyer who has already written gets nothing.
  for (const order of input.reviewAsks ?? []) {
    const delivered = ms(order.updated_at);
    if (!order.email || delivered === null || order.unreviewed.length === 0) continue;
    const age = t - delivered;
    if (age < 10 * DAY || age > 40 * DAY) continue;
    out.push({
      kind: "review_ask",
      userId: order.user_id,
      to: order.email,
      dedupeKey: `review_ask:${order.id}`,
      orderId: order.id,
      items: order.unreviewed,
    });
  }

  // Asked a day after the order, reminded from day four, and never after a
  // month: an order that old needs the owner, not a third email. One email per
  // run at most, so an order first seen on day five gets the reminder alone.
  for (const order of input.ordersMissingAddress ?? []) {
    const created = ms(order.created_at);
    if (!order.email || created === null) continue;
    const age = t - created;
    if (age < DAY || age > 30 * DAY) continue;
    const reminder = age >= 4 * DAY;
    out.push({
      kind: "order_address",
      userId: order.user_id,
      to: order.email,
      dedupeKey: `order_address:${order.id}:${reminder ? "reminder" : "first"}`,
      orderId: order.id,
      reminder,
    });
  }

  for (const row of rows) {
    const state = plusState(row, now);
    // Which plan is the one that ends: Pro when its date is the later, as a
    // Pro membership carries Plus with it.
    const proEnds = ms(row.pro_until) !== null && (ms(row.pro_until) ?? -Infinity) >= (ms(row.plus_until) ?? -Infinity);

    if (state === "active" && input.renewalStateKnown !== false && row.auto_renew === false) {
      const end = Math.max(ms(row.plus_until) ?? -Infinity, ms(row.pro_until) ?? -Infinity);
      const issue = ms(row.billing_issue_at);
      const recentIssue = issue !== null && t - issue < 30 * DAY;
      if (end > t && end - t <= 3 * DAY && !recentIssue) {
        const endsOn = new Date(end);
        out.push({
          kind: "plus_ending",
          userId: row.user_id,
          dedupeKey: `plus_ending:${row.user_id}:${isoDay(endsOn)}`,
          endsOn,
          store: row.plus_source,
          pro: proEnds,
        });
      }
    }

    if (state === "lapsed") {
      const ended = lapsedAt(row, now);
      if (ended) {
        const ago = t - ended.getTime();
        const wait = input.renewalStateKnown !== false && row.auto_renew === true ? DAY : 0;
        if (ago >= wait && ago <= wait + 2 * DAY) {
          out.push({
            kind: "plus_ended",
            userId: row.user_id,
            dedupeKey: `plus_ended:${row.user_id}:${isoDay(ended)}`,
            pro: proEnds,
          });
        }
        if (ago >= 30 * DAY && ago <= 33 * DAY) {
          out.push({
            kind: "winback",
            userId: row.user_id,
            dedupeKey: `winback:${row.user_id}`,
            wasPro: row.pro_until !== null,
          });
        }
      }
    }
  }

  const activePro = rows.filter((r) => {
    const pro = ms(r.pro_until);
    return pro !== null && pro > t;
  });

  for (const drop of openDrops) {
    const close = ms(drop.claims_close_at);
    if (close === null || close <= t || close - t > 2 * DAY) continue;
    const claimed = claimedBy.get(drop.id) ?? new Set<string>();
    for (const member of activePro) {
      if (claimed.has(member.user_id)) continue;
      out.push({
        kind: "claim_closing",
        userId: member.user_id,
        dedupeKey: `claim_closing:${drop.id}:${member.user_id}`,
        dropTitle: drop.title,
        closesAt: new Date(close),
      });
    }
  }

  // Welcomes last, newest account first. The job caps how many welcomes it
  // really sends in one run (WELCOME_SENDS_PER_RUN, above), and this
  // order decides who waits: never the mail above, and never someone who just
  // arrived in favour of someone who has been reading for a week.
  const welcomes = (input.accounts ?? [])
    .filter((account) => isNewAccount(account.joined_at, now))
    .sort((a, b) => (ms(b.joined_at) ?? 0) - (ms(a.joined_at) ?? 0));
  for (const account of welcomes) {
    out.push({ kind: "welcome", userId: account.id, dedupeKey: `welcome:${account.id}` });
  }

  return out;
}
