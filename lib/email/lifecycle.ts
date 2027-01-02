import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { emailsByUserId } from "@/lib/admin/users";
import { lookAtGifts } from "@/lib/gifts/days.server";
import { pageAllIn, pageAllSettled } from "@/lib/supabase/pageAll";

import { readBudget } from "./budget";
import { drain, quotaStopMessage } from "./drain";
import { runKeepPlus, type KeepPlusReport } from "./keepPlus.server";
import { sendEmailOnce } from "./ledger";
import { sendMarketingTo } from "./marketing";
import { runCommunityDigest } from "./communityDigest";
import { runNameDays } from "./nameDay";
import { runRetention, type RetentionReport } from "./retention/run";
import { winbackBody } from "./templates/marketingBodies";
import { orderConfirmationNumber } from "@/lib/shop/orderNumber";

import {
  planLifecycle,
  type AccountAge,
  type DeliveredOrder,
  type LifecycleRow,
  type OpenDrop,
  type OpenTrial,
  type RecentCancel,
  type OrderMissingAddress,
  type PlannedEmail,
  type ReviewAskOrder,
  WELCOME_SENDS_PER_RUN,
} from "./lifecyclePlan";
import { WELCOME_WINDOW_MS } from "./newAccount";
import { firstWeekAskLink } from "./retention/firstWeekAsk";
import { careGuideEmail, orderAddressEmail, reviewAskEmail } from "./templates/orders";
import type { SendOnceResult } from "./sendOnce";
import {
  claimClosingEmail,
  plusEndedEmail,
  trialEndingEmail,
  cancelQuestionEmail,
  plusEndingEmail,
  welcomeEmail,
  type BillingStore,
  type EmailContent,
} from "./templates/account";

/**
 * The daily account-email job: read, plan, send, report.
 *
 * Run by /api/cron/lifecycle (a Render cron entry, or anything holding
 * CRON_SECRET) and by Run now in the admin Email tab. Both call this, so there
 * is one code path and a manual run is the real thing, not a rehearsal.
 *
 * Safe to run as often as anyone likes. lifecyclePlan.ts decides what is due
 * inside windows of days, and sendOnce lets each dedupe key through once, so a
 * second run the same day sends nothing and reports duplicates.
 */

export type LifecycleReport = {
  ranAt: string;
  planned: number;
  /** Per email kind, what happened to each planned send. */
  /**
   * held: a marketing send refused as a whole (no EMAIL_POSTAL_ADDRESS yet).
   * not_opted_in: due, but the reader never turned the list on, so not sent.
   * deferred: due, left for the next run by the welcome cap or a spent Resend
   * quota (lib/email/drain.ts).
   */
  byKind: Record<
    PlannedEmail["kind"] | "name_day" | "community_digest",
    Record<SendOnceResult["status"] | "no_address" | "held" | "not_opted_in" | "deferred", number>
  >;
  /** Reads that failed. A non-empty list means the plan may be incomplete. */
  errors: string[];
  /** False when auto_renew could not be read, so "ends in three days" was held back. */
  renewalStateKnown: boolean;
  /**
   * The three retention emails (lib/email/retention), each behind its own
   * switch. Its own report rather than more kinds above, so the admin's
   * table of kinds is untouched while every switch is off.
   */
  retention: RetentionReport;
  /** The free week's one letter (lib/email/keepPlus.server.ts), behind its own switch. */
  keepPlus: KeepPlusReport;
};

const CONCURRENCY = 4;

function contentFor(p: PlannedEmail): EmailContent {
  switch (p.kind) {
    case "plus_ending":
      return plusEndingEmail({ endsOn: p.endsOn, store: p.store as BillingStore, pro: p.pro });
    case "plus_ended":
      return plusEndedEmail({ pro: p.pro });
    case "cancel_question":
      return cancelQuestionEmail({ endsOn: p.endsOn });
    case "trial_ending":
      return trialEndingEmail({ endsOn: p.endsOn, store: p.store as BillingStore });
    case "winback":
      // Never reached: winbacks are marketing and go through sendMarketingTo.
      throw new Error("winback is sent through lib/email/marketing.ts");
    case "claim_closing":
      return claimClosingEmail({ dropTitle: p.dropTitle, closesAt: p.closesAt });
    case "welcome":
      // With the first-week guide's asking line only while the guide reaches readers.
      return welcomeEmail({ firstWeek: firstWeekAskLink(p.userId) });
    case "order_address":
      return orderAddressEmail({ orderNumber: orderConfirmationNumber(p.orderId), reminder: p.reminder });
    case "care_guide":
      return careGuideEmail({ orderNumber: orderConfirmationNumber(p.orderId) });
    case "review_ask":
      return reviewAskEmail({ orderNumber: orderConfirmationNumber(p.orderId), orderId: p.orderId, items: p.items });
  }
}

/**
 * Delivered orders ten to forty days old whose buyer has an account, each
 * with the pieces that buyer has not reviewed (shop_reviews is one row per
 * reader per product). A guest order is left out: its buyer cannot sign in to
 * review it. Best effort, like every read here: a failure is reported and the
 * run carries on without review requests.
 */
async function readReviewAsks(admin: SupabaseClient, now: Date, errors: string[]): Promise<ReviewAskOrder[]> {
  const day = 86_400_000;
  const { data: orders, error } = await admin
    .from("shop_orders")
    .select("id, email, user_id, updated_at")
    .eq("payment_status", "paid")
    .eq("fulfillment_status", "delivered")
    .not("user_id", "is", null)
    .gte("updated_at", new Date(now.getTime() - 40 * day).toISOString())
    .lte("updated_at", new Date(now.getTime() - 10 * day).toISOString())
    .limit(200);
  if (error) {
    errors.push(`shop_orders for reviews: ${error.message}`);
    return [];
  }
  const rows = (orders ?? []) as { id: string; email: string | null; user_id: string; updated_at: string }[];
  if (rows.length === 0) return [];

  // The lines and the reviews, a hundred ids a request and each piece to its
  // end. Both named no limit and carried every id in the address at once. A
  // request with no limit stops at 1,000 rows without an error: lines cut
  // off would have left buyers unasked, and reviews cut off would have asked
  // someone to review a piece they already had.
  type Item = { order_id: string; product_id: string | null; title: string; product: { slug: string } | { slug: string }[] | null };
  let lines: Item[];
  try {
    lines = (await pageAllIn(
      rows.map((o) => o.id),
      (some, from, to) =>
        admin
          .from("shop_order_items")
          .select("order_id, product_id, title, product:shop_products(slug)")
          .in("order_id", some)
          .order("id")
          .range(from, to),
    )) as Item[];
  } catch (e) {
    errors.push(`shop_order_items for reviews: ${(e as Error).message}`);
    return [];
  }
  const productIds = [...new Set(lines.map((l) => l.product_id).filter((id): id is string => Boolean(id)))];

  const reviewed = new Set<string>();
  if (productIds.length > 0) {
    // Every review these buyers have written, of anything. The old read named
    // the products too, which put a second long list in the address; a
    // buyer's reviews are few, and the lookup below only asks about pairs.
    let reviews: { user_id: string; product_id: string }[];
    try {
      reviews = await pageAllIn<{ user_id: string; product_id: string }>(
        rows.map((o) => o.user_id),
        (some, from, to) =>
          admin.from("shop_reviews").select("user_id, product_id").in("user_id", some).order("id").range(from, to),
      );
    } catch (e) {
      errors.push(`shop_reviews: ${(e as Error).message}`);
      return [];
    }
    for (const r of reviews) reviewed.add(`${r.user_id}:${r.product_id}`);
  }

  return rows.map((o) => {
    const seen = new Set<string>();
    const unreviewed: { title: string; slug: string }[] = [];
    for (const l of lines) {
      if (l.order_id !== o.id || !l.product_id || seen.has(l.product_id)) continue;
      seen.add(l.product_id);
      const product = Array.isArray(l.product) ? l.product[0] : l.product;
      if (!product?.slug || reviewed.has(`${o.user_id}:${l.product_id}`)) continue;
      unreviewed.push({ title: l.title, slug: product.slug });
    }
    return { ...o, unreviewed };
  });
}

/** Shop orders marked delivered five to thirty days ago, for the care guide. */
async function readDeliveredOrders(admin: SupabaseClient, now: Date, errors: string[]): Promise<DeliveredOrder[]> {
  const day = 86_400_000;
  const { data, error } = await admin
    .from("shop_orders")
    .select("id, email, user_id, updated_at")
    .eq("payment_status", "paid")
    .eq("fulfillment_status", "delivered")
    .gte("updated_at", new Date(now.getTime() - 30 * day).toISOString())
    .lte("updated_at", new Date(now.getTime() - 5 * day).toISOString())
    .limit(500);
  if (error) {
    errors.push(`shop_orders delivered: ${error.message}`);
    return [];
  }
  return (data ?? []) as DeliveredOrder[];
}

/** Paid shop orders that have not shipped and have nowhere to ship to. */
async function readOrdersMissingAddress(admin: SupabaseClient, errors: string[]): Promise<OrderMissingAddress[]> {
  const { data, error } = await admin
    .from("shop_orders")
    .select("id, email, user_id, created_at")
    .eq("payment_status", "paid")
    .is("shipping_address", null)
    .not("fulfillment_status", "in", "(shipped,delivered,cancelled,refunded)")
    .limit(500);
  if (error) {
    errors.push(`shop_orders: ${error.message}`);
    return [];
  }
  return (data ?? []) as OrderMissingAddress[];
}

/**
 * Accounts made inside the welcome window. profiles.joined_at is the account's
 * creation time: the on_auth_user_created trigger inserts the row the moment
 * auth.users gets one (20260518000000_profiles_bookmarks_annotations.sql).
 */
async function readNewAccounts(admin: SupabaseClient, now: Date, errors: string[]): Promise<AccountAge[]> {
  const since = new Date(now.getTime() - WELCOME_WINDOW_MS).toISOString();
  // In pages. One request stops at 1,000 rows whatever .limit() asks for, and
  // a week of sign-ups can pass that: the accounts past it would never have
  // been planned a welcome, with nothing to say so.
  const { data, error } = await pageAllSettled<AccountAge>((from, to) =>
    admin.from("profiles").select("id, joined_at").gte("joined_at", since).order("id").range(from, to),
  );
  if (error) {
    errors.push(`profiles: ${error.message}`);
    return [];
  }
  return data;
}

function emptyCounts() {
  return {
    sent: 0,
    skipped: 0,
    failed: 0,
    duplicate: 0,
    unavailable: 0,
    no_address: 0,
    held: 0,
    not_opted_in: 0,
    deferred: 0,
  };
}

async function readRows(
  admin: SupabaseClient,
  errors: string[],
): Promise<{ rows: LifecycleRow[]; renewalStateKnown: boolean }> {
  const FULL = "user_id, plus_until, pro_until, plus_source, auto_renew, billing_issue_at";
  const DATES_ONLY = "user_id, plus_until, pro_until, plus_source";
  const rows: LifecycleRow[] = [];
  let renewalStateKnown = true;

  // `columns` is a plain string on purpose. supabase-js parses a literal column
  // list into a row type, and a list chosen at runtime is not one it can parse.
  //
  // Ordered by the key, so the pages are pages of one list. Without an order a
  // row the webhook rewrites between two requests can move across the page
  // boundary, and a member is then read twice or not at all.
  const page = async (
    columns: string,
    from: number,
    to: number,
  ): Promise<{ data: unknown[] | null; error: { message: string } | null }> => {
    const { data, error } = await admin.from("entitlements").select(columns).order("user_id").range(from, to);
    return { data: (data as unknown[] | null) ?? null, error };
  };

  for (let from = 0; ; from += 1000) {
    const to = from + 999;
    let result = await page(renewalStateKnown ? FULL : DATES_ONLY, from, to);

    if (result.error && renewalStateKnown && /auto_renew|billing_issue_at/.test(result.error.message)) {
      // 20260914000100_email_sends.sql not applied: the two columns do not exist.
      // Read the dates alone and hold back the one email that needs renewal
      // state, rather than guess and warn every renewing member.
      renewalStateKnown = false;
      result = await page(DATES_ONLY, from, to);
    }
    if (result.error) {
      errors.push(`entitlements: ${result.error.message}`);
      break;
    }
    const got = (result.data ?? []) as Partial<LifecycleRow>[];
    for (const r of got) {
      rows.push({
        user_id: r.user_id as string,
        plus_until: r.plus_until ?? null,
        pro_until: r.pro_until ?? null,
        plus_source: r.plus_source ?? null,
        auto_renew: r.auto_renew ?? null,
        billing_issue_at: r.billing_issue_at ?? null,
      });
    }
    if (got.length < 1000) break;
  }
  return { rows, renewalStateKnown };
}

async function readDrops(
  admin: SupabaseClient,
  errors: string[],
): Promise<{ openDrops: OpenDrop[]; claimedBy: Map<string, Set<string>> }> {
  const claimedBy = new Map<string, Set<string>>();
  const { data, error } = await admin
    .from("eikon_drops")
    .select("id, title, claims_close_at")
    .eq("status", "open");
  if (error) {
    errors.push(`eikon_drops: ${error.message}`);
    return { openDrops: [], claimedBy };
  }
  const openDrops = (data ?? []) as OpenDrop[];
  if (openDrops.length === 0) return { openDrops, claimedBy };

  // In pages. This read named no limit, and a request with none stops at
  // 1,000 rows all the same: past a thousand claims on the open drops, some
  // of the members who had claimed would have been told they had not.
  const { data: claims, error: claimError } = await pageAllSettled<{ drop_id: string; user_id: string }>((from, to) =>
    admin
      .from("eikon_drop_claims")
      .select("drop_id, user_id")
      .in(
        "drop_id",
        openDrops.map((d) => d.id),
      )
      .order("id")
      .range(from, to),
  );
  if (claimError) {
    // Without the claims, "you have not claimed yet" cannot be told apart
    // from "you have". Send no reminders rather than remind people who claimed.
    errors.push(`eikon_drop_claims: ${claimError.message}`);
    return { openDrops: [], claimedBy };
  }
  for (const c of claims) {
    (claimedBy.get(c.drop_id) ?? claimedBy.set(c.drop_id, new Set()).get(c.drop_id)!).add(c.user_id);
  }
  return { openDrops, claimedBy };
}

/**
 * Free trials still running, from the kept RevenueCat events of the last 40
 * days (a trial is days, not months): per reader, the newest trial purchase
 * with nothing after it that ends or changes it. Test money and his own
 * accounts are the plan's to leave out by their entitlement; sandbox events
 * are left out here. Best effort: a failed read is reported and no reminder goes.
 */
async function readOpenTrials(admin: SupabaseClient, now: Date, errors: string[]): Promise<OpenTrial[]> {
  const since = new Date(now.getTime() - 40 * 86_400_000).toISOString();
  // In pages: one request stops at 1,000 rows (lib/supabase/__tests__/rowCap.test.ts).
  const { data, error } = await pageAllSettled((from, to) =>
    admin
      .from("plus_events")
      .select("user_id, type, period_type, environment, expires_at, event_at")
      .not("user_id", "is", null)
      .gte("event_at", since)
      .order("event_at", { ascending: true })
      .order("id", { ascending: true })
      .range(from, to),
  );
  if (error) {
    errors.push(`free trials could not be read: ${error.message}`);
    return [];
  }
  const open = new Map<string, OpenTrial>();
  for (const e of (data ?? []) as {
    user_id: string;
    type: string;
    period_type: string | null;
    environment: string | null;
    expires_at: string | null;
  }[]) {
    if (e.environment === "SANDBOX") continue;
    if (e.type === "INITIAL_PURCHASE" && e.period_type === "TRIAL" && e.expires_at) open.set(e.user_id, { userId: e.user_id, endsAt: e.expires_at });
    else if (["RENEWAL", "EXPIRATION", "CANCELLATION", "BILLING_ISSUE", "PRODUCT_CHANGE"].includes(e.type)) open.delete(e.user_id);
  }
  return [...open.values()];
}

/**
 * Members who turned renewal off in the last four days, from the kept events:
 * the newest CANCELLATION for an unsubscribe with no UNCANCELLATION after it.
 * Not a trial's cancel (the trial's own email covers it), not sandbox money.
 * Best effort: a failed read is reported and no question goes.
 */
async function readRecentCancels(admin: SupabaseClient, now: Date, errors: string[]): Promise<RecentCancel[]> {
  const since = new Date(now.getTime() - 4 * 86_400_000).toISOString();
  // In pages: one request stops at 1,000 rows (lib/supabase/__tests__/rowCap.test.ts).
  const { data, error } = await pageAllSettled((from, to) =>
    admin
      .from("plus_events")
      .select("event_id, user_id, type, reason, period_type, environment, event_at")
      .not("user_id", "is", null)
      .gte("event_at", since)
      .order("event_at", { ascending: true })
      .order("id", { ascending: true })
      .range(from, to),
  );
  if (error) {
    errors.push(`recent cancellations could not be read: ${error.message}`);
    return [];
  }
  const open = new Map<string, RecentCancel>();
  for (const e of (data ?? []) as {
    event_id: string;
    user_id: string;
    type: string;
    reason: string | null;
    period_type: string | null;
    environment: string | null;
    event_at: string;
  }[]) {
    if (e.environment === "SANDBOX") continue;
    if (e.type === "CANCELLATION" && e.reason === "UNSUBSCRIBE" && e.period_type !== "TRIAL") {
      open.set(e.user_id, { userId: e.user_id, eventId: e.event_id, at: e.event_at });
    } else if (e.type === "UNCANCELLATION" || e.type === "RENEWAL") open.delete(e.user_id);
  }
  return [...open.values()];
}

export async function runLifecycle(admin: SupabaseClient, now: Date = new Date()): Promise<LifecycleReport> {
  const errors: string[] = [];
  // First what is left of the gifts of those whose plan has ended, so that nobody with days left is told that they have none.
  await lookAtGifts(admin, now).catch((e) => errors.push(`the days of gifts could not be looked at: ${(e as Error).message}`));
  const [{ rows, renewalStateKnown }, { openDrops, claimedBy }, accounts, ordersMissingAddress, deliveredOrders, reviewAsks, trials, cancels] =
    await Promise.all([
      readRows(admin, errors),
      readDrops(admin, errors),
      readNewAccounts(admin, now, errors),
      readOrdersMissingAddress(admin, errors),
      readDeliveredOrders(admin, now, errors),
      readReviewAsks(admin, now, errors),
      readOpenTrials(admin, now, errors),
      readRecentCancels(admin, now, errors),
    ]);

  const plan = planLifecycle({
    rows,
    openDrops,
    claimedBy,
    now,
    renewalStateKnown,
    accounts,
    ordersMissingAddress,
    deliveredOrders,
    reviewAsks,
    trials,
    cancels,
  });

  // The day's bulk budget (lib/email/budget.ts). Account mail a reader is
  // waiting on (Plus ending, an order needing an address) is not bulk and is
  // not held to it; the welcome catch-up, the winback and name days are. The
  // welcome goes first: it is for the people who just arrived.
  const budget = await readBudget(admin, now);
  const welcomesDue = plan.filter((p) => p.kind === "welcome").length;
  const welcomeCap = Math.min(WELCOME_SENDS_PER_RUN, budget.bulkLeft);
  let bulkLeft = Math.max(0, budget.bulkLeft - Math.min(welcomesDue, welcomeCap));
  if (!budget.counted) errors.push("email_sends could not be counted, so bulk email waits for the next run.");

  const byKind: LifecycleReport["byKind"] = {
    plus_ending: emptyCounts(),
    plus_ended: emptyCounts(),
    trial_ending: emptyCounts(),
    cancel_question: emptyCounts(),
    winback: emptyCounts(),
    claim_closing: emptyCounts(),
    welcome: emptyCounts(),
    order_address: emptyCounts(),
    care_guide: emptyCounts(),
    review_ask: emptyCounts(),
    name_day: emptyCounts(),
    community_digest: emptyCounts(),
  };

  // The winback is marketing: it goes to the lapsed members who turned on the
  // library list, through the one path that adds the unsubscribe link, the
  // one-click headers and the postal address, and refuses without the address.
  const winbacks = plan.filter((p): p is Extract<PlannedEmail, { kind: "winback" }> => p.kind === "winback");
  const accountMail = plan.filter((p) => p.kind !== "winback");
  if (winbacks.length > 0) {
    const wasPro = new Map(winbacks.map((w) => [w.userId, w.wasPro]));
    const report = await sendMarketingTo(admin, {
      list: "product_updates",
      kind: "winback",
      body: (s) => winbackBody({ wasPro: wasPro.get(s.userId) ?? false }),
      keyFor: (id) => `winback:${id}`,
      only: new Set(wasPro.keys()),
      limit: bulkLeft,
    });
    bulkLeft = Math.max(0, bulkLeft - report.counts.sent - report.counts.failed);
    errors.push(...report.errors);
    const counts = byKind.winback;
    for (const [k, v] of Object.entries(report.counts)) counts[k as keyof typeof counts] += v;
    // Lapsed members who never opted in are not sent to, and are not an error.
    counts.not_opted_in = report.refused ? 0 : winbacks.length - report.subscribers;
    counts.held = report.refused ? winbacks.length : 0;
  }

  // Name days: today's saints, to the readers who chose them, on the library
  // list only. Matched by profiles.patron_saint, not by the planner, because it
  // needs the calendar and two tables the planner does not read.
  {
    const names = await runNameDays(admin, now, bulkLeft);
    errors.push(...names.errors);
    const counts = byKind.name_day;
    if (names.report) {
      for (const [k, v] of Object.entries(names.report.counts)) counts[k as keyof typeof counts] += v;
      // What name days spent is not there for the Community email after them.
      bulkLeft = Math.max(0, bulkLeft - names.report.counts.sent - names.report.counts.failed);
      counts.held = names.report.refused ? names.matched : 0;
      counts.not_opted_in = names.report.refused ? 0 : names.matched - names.report.subscribers;
    }
  }

  // The weekly Community email: Sundays, to the readers who turned it on
  // (lib/email/communityDigest.ts). Bulk, so it spends what the day has left.
  {
    const digest = await runCommunityDigest(admin, now, bulkLeft);
    errors.push(...digest.errors);
    const counts = byKind.community_digest;
    if (digest.report) {
      for (const [k, v] of Object.entries(digest.report.counts)) counts[k as keyof typeof counts] += v;
      bulkLeft = Math.max(0, bulkLeft - digest.report.counts.sent - digest.report.counts.failed);
      counts.held = digest.report.refused ? digest.report.subscribers : 0;
    }
  }

  // The three retention emails: the first-week guide, where you left off,
  // and the fasting companion (lib/email/retention/run.ts). Each is behind a
  // switch that stays off until the owner's yes to its design, and with all
  // three off this reads and sends nothing. After the emails above, so their
  // sends count in each reader's week, and bulk, so it spends what is left.
  const retention = await runRetention(admin, now, { bulkLeft });
  bulkLeft = Math.max(0, bulkLeft - retention.spent);
  errors.push(...retention.report.errors);

  // The free week is ending: told once, two days before, to the readers who used it. On at his yes of 2026-12-26.
  const keepPlus = await runKeepPlus(admin, now, { bulkLeft });
  bulkLeft = Math.max(0, bulkLeft - keepPlus.counts.sent - keepPlus.counts.failed);
  errors.push(...keepPlus.errors);

  // Order emails carry their own address; everything else is looked up.
  const lookups = [
    ...new Set(
      accountMail.flatMap((p) => ("to" in p || !p.userId ? [] : [p.userId])),
    ),
  ];
  let addresses = new Map<string, string>();
  if (lookups.length > 0) {
    try {
      addresses = await emailsByUserId(admin, lookups);
    } catch (e) {
      errors.push(`auth users: ${(e as Error).message}`);
    }
  }

  const sendable: { p: Exclude<PlannedEmail, { kind: "winback" }>; to: string }[] = [];
  for (const p of accountMail) {
    const to ="to" in p ? p.to : p.userId ? addresses.get(p.userId) : undefined;
    if (to) sendable.push({ p, to });
    else byKind[p.kind].no_address += 1;
  }

  // The planner puts welcomes last and newest first, so the cap spends itself
  // on the people who just arrived, after the mail that cannot wait.
  const drained = await drain(sendable, {
    concurrency: CONCURRENCY,
    cap: { applies: ({ p }) => p.kind === "welcome", limit: welcomeCap },
    send: ({ p, to }) => {
      const content = contentFor(p);
      return sendEmailOnce(admin, {
        dedupeKey: p.dedupeKey,
        kind: p.kind,
        userId: p.userId,
        to,
        subject: content.subject,
        html: content.html,
        text: content.text,
      });
    },
    record: ({ p }, outcome) => {
      byKind[p.kind][outcome] += 1;
    },
  });
  const quota = quotaStopMessage(drained);
  if (quota) errors.push(quota);

  return { ranAt: now.toISOString(), planned: plan.length, byKind, errors, renewalStateKnown, retention: retention.report, keepPlus };
}
