import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { runAutoSends } from "@/lib/admin/autoSends";
import { remindBeforeCharge } from "@/lib/premium/lifetimeBilling.server";
import { sendOwnerBrief } from "@/lib/admin/ownerBriefSend";
import { pruneReports } from "@/lib/ops/prune";
import { clearMatured, runAmbassadorPayouts } from "@/lib/ambassadors/payouts";
import { campaignsInBuild } from "@/lib/campaigns/flags";
import { forgetJulyRows } from "@/lib/campaigns/julyRows";
import { runCampaignUpkeep } from "@/lib/campaigns/upkeep";
import { endPrayerRequests } from "@/lib/community/prayerRequestsEnd";
import { readBudget } from "@/lib/email/budget";
import { FREE_WEEK_ON_EMAIL, runFreeWeekOn } from "@/lib/email/freeWeekOn.server";
import { runEmailJobs } from "@/lib/email/jobs";
import { sendDueGiftCards } from "@/lib/gifts/cardSend";
import { forgetPolicyReports } from "@/lib/security/policyReportsEnd";
import { lookAtGifts } from "@/lib/gifts/days.server";
import { sweepAbandonedCheckouts, type SweepReport } from "@/lib/shop/abandonedSweep";
import { sendCartReminders } from "@/lib/shop/cartReminderSweep";

/**
 * Bulk email waits for noon UTC (8 AM Eastern). The daily account-mail job
 * runs at 11:00 UTC and the welcome catch-up spends from the same budget, so
 * the people who just arrived are written to before a long send takes its
 * share of the day.
 */
export const EMAIL_JOBS_FROM_UTC_HOUR = 12;

/**
 * The owner's brief and the emails that send themselves keep their own hours,
 * in his time (lib/admin/ownerDesk.ts: 7:30 AM New York unless he changes it),
 * so they are asked on every heartbeat and answer at once until it is time.
 */
const EVERY_HEARTBEAT_MS = 9 * 60_000;

/** Ambassador payouts: 15:00 UTC, 11 AM Eastern, once a day at most. */
export const AMBASSADOR_PAYOUTS_UTC_HOUR = 15;

/** Cart notes go out in the American day: 14:00 to 23:59 UTC is 10 AM to 8 PM Eastern. */
export const CART_NOTES_UTC_HOURS: readonly [number, number] = [14, 23];

/**
 * Housekeeping that has to happen on a clock, run from the one clock this
 * deployment reliably has.
 *
 * WHY IT RIDES THE HOURLY-GOALS CRON. Render's cron job calls
 * /api/cron/hourly-goals every ten minutes, and GitHub Actions schedules have
 * not been dependable since billing stopped in August (see the header of
 * app/api/cron/lifecycle/route.ts). A new Render job is dashboard work outside
 * this repo, so jobs that need a heartbeat hang off the one already beating.
 *
 * Each job keeps its own interval, so a ten-minute heartbeat does not mean
 * ten-minute work. The last-run times live in this module: after a restart a
 * job runs once early, which every job here tolerates by design (each is
 * idempotent). Nothing here can fail the goals run that carries it: every job
 * is caught and reported in the response instead.
 */

type JobResult = { ran: boolean; ok?: boolean; detail?: unknown; error?: string; last?: LastRun | null };

/** A job's last run on this server, for the calls that skip it. */
type LastRun = { at: string; ok?: boolean; detail?: unknown; error?: string };

const lastRun = new Map<string, number>();

/**
 * The deletes' last run on this server. Its own call to the heartbeat says
 * how the deletes went even on a call that skips them (the release check in
 * docs/release/TEMPLATE.md reads it): null until they have run since the
 * server started.
 */
let lastPrune: LastRun | null = null;

async function every(
  name: string,
  intervalMs: number,
  now: number,
  job: () => Promise<unknown>,
): Promise<JobResult> {
  const last = lastRun.get(name) ?? 0;
  if (now - last < intervalMs) return { ran: false };
  lastRun.set(name, now);
  try {
    return { ran: true, ok: true, detail: await job() };
  } catch (e) {
    return { ran: true, ok: false, error: (e as Error).message };
  }
}

export type MaintenanceReport = Record<string, JobResult>;

/**
 * `later`, where the caller has one, takes work that can run after the call
 * has answered (the heartbeat passes next/server's after()). The email jobs'
 * share goes there: a release to every account sends for minutes at about six
 * a second, and held the scheduler's call open past the 100 seconds Render's
 * proxy allows, so Render called the heartbeat failed (found 2026-11-22).
 */
export type MaintenanceOptions = { later?: (task: () => Promise<void>) => void };

export async function runMaintenance(admin: SupabaseClient, now: number = Date.now(), opts: MaintenanceOptions = {}): Promise<MaintenanceReport> {
  const report: MaintenanceReport = {};
  // Abandoned checkouts: hourly. Stale means past Stripe's 24 hour session
  // life, so an hour of lag changes nothing a buyer can see.
  report.abandonedCheckouts = await every(
    "abandonedCheckouts",
    55 * 60_000,
    now,
    (): Promise<SweepReport> => sweepAbandonedCheckouts(admin, now),
  );
  // Email jobs (lib/email/jobs.ts): each running send's share of the day.
  // Hourly from noon UTC; a share already spent sends nothing, so the later
  // runs of the day only pick up budget the day has not used.
  if (new Date(now).getUTCHours() >= EMAIL_JOBS_FROM_UTC_HOUR) {
    const share = () =>
      every("emailJobs", 55 * 60_000, now, async () => {
        const r = await runEmailJobs(admin, new Date(now));
        return {
          running: r.running,
          allowance: r.allowance,
          sent: r.reports.reduce((n, x) => n + x.counts.sent, 0),
          notes: r.reports.flatMap((x) => (x.note ? [`${x.mailing}: ${x.note}`] : [])),
        };
      });
    if (opts.later) {
      // After the answer: what it sent is the heartbeat's own log line, not this report.
      opts.later(async () => {
        const r = await share();
        if (r.ran) console.log("[maintenance] emailJobs", JSON.stringify(r));
      });
      report.emailJobs = { ran: false, detail: "after the response" };
    } else {
      report.emailJobs = await share();
    }
  }
  // The free week is on (lib/email/freeWeekOn.server.ts): told once to each account it was put on. Bulk, so from noon
  // UTC, inside the month's budget, and after the answer. With its switch off nothing is read.
  if (FREE_WEEK_ON_EMAIL.position !== "off" && new Date(now).getUTCHours() >= EMAIL_JOBS_FROM_UTC_HOUR) {
    const told = () =>
      every("freeWeekOn", 55 * 60_000, now, async () => {
        const { bulkLeft } = await readBudget(admin, new Date(now));
        return runFreeWeekOn(admin, new Date(now), { bulkLeft });
      });
    if (opts.later) {
      opts.later(async () => {
        const r = await told();
        if (r.ran) console.log("[maintenance] freeWeekOn", JSON.stringify(r));
      });
      report.freeWeekOn = { ran: false, detail: "after the response" };
    } else {
      report.freeWeekOn = await told();
    }
  }
  // Gift cards (lib/gifts/cardSend.ts, 2.0): each paid card's email on its
  // day, hourly. A card is claimed before it is sent, so the webhook's own
  // send and this one never both go; after the answer, as the email jobs.
  const cards = () => every("giftCards", 55 * 60_000, now, () => sendDueGiftCards(admin, new Date(now)));
  if (opts.later) {
    opts.later(async () => {
      const r = await cards();
      if (r.ran) console.log("[maintenance] giftCards", JSON.stringify(r));
    });
    report.giftCards = { ran: false, detail: "after the response" };
  } else {
    report.giftCards = await cards();
  }
  // Opened gifts (lib/gifts/days.server.ts): hourly, a member's row that holds
  // less than what is left of their gift is put right. It only ever adds.
  report.giftDays = await every("giftDays", 55 * 60_000, now, () => lookAtGifts(admin, new Date(now)));
  // Ambassador commissions (lib/ambassadors/payouts.ts): what has passed its
  // refund window clears hourly; cleared balances are paid once a day at
  // most, and only when the owner has turned automatic payouts on. A month
  // pays once: the payout row for the month is unique.
  report.ambassadorClearing = await every("ambassadorClearing", 55 * 60_000, now, () => clearMatured(admin));
  if (new Date(now).getUTCHours() >= AMBASSADOR_PAYOUTS_UTC_HOUR) {
    report.ambassadorPayouts = await every("ambassadorPayouts", 20 * 3_600_000, now, () => runAmbassadorPayouts(admin, now));
  }
  // Cart notes (lib/shop/cartReminderSweep.ts): hourly in the daytime, and
  // nothing at all until the owner turns a switch on. Send-once keys make a
  // repeated hour harmless.
  const hour = new Date(now).getUTCHours();
  if (hour >= CART_NOTES_UTC_HOURS[0] && hour <= CART_NOTES_UTC_HOURS[1]) {
    report.cartReminders = await every("cartReminders", 55 * 60_000, now, () => sendCartReminders(admin, now));
  }
  // The owner's brief (lib/admin/ownerBriefSend.ts): one email a day at his
  // hour, in place of the board's morning email and the Monday letter (his
  // yes of 2026-11-13). The email log keys it by his date, so it goes once
  // whatever the heartbeat or a restart does.
  report.ownerBrief = await every("ownerBrief", EVERY_HEARTBEAT_MS, now, () => sendOwnerBrief(admin, new Date(now)));
  // The Sunday email, the monthly note and the feast shop email, sent by
  // themselves once that morning's brief has named them and he has not held
  // them (lib/admin/autoSends.ts, his "yes auto" of 2026-11-13). Each send is
  // the panel's own, with every check a press meets.
  report.autoSends = await every("autoSends", EVERY_HEARTBEAT_MS, now, () => runAutoSends(admin, new Date(now)));
  // The anonymous reports are kept only as long as their privacy lines say:
  // errors 14 days, searches that found nothing 90 (lib/ops/prune.ts). Once a
  // day; a table not there yet is said, not failed.
  const prune = await every("pruneReports", 20 * 3_600_000, now, () => pruneReports(admin, new Date(now)));
  if (prune.ran) lastPrune = { at: new Date(now).toISOString(), ok: prune.ok, detail: prune.detail, error: prune.error };
  report.pruneReports = prune.ran ? prune : { ran: false, last: lastPrune };
  // What browsers told of the site's policy goes after thirty days
  // (lib/security/policyReportsEnd.ts).
  report.policyReports = await every("policyReports", 20 * 3_600_000, now, () => forgetPolicyReports(admin, new Date(now)));
  // Prayer campaigns (lib/campaigns/upkeep.ts): a campaign past its last day
  // is written down as ended, and what the privacy lines say is deleted is
  // deleted (thirty days after it ended, or after it was removed). Hourly,
  // and not at all while campaigns are closed, when not one of their rows is
  // read or written.
  if (campaignsInBuild()) {
    report.campaignUpkeep = await every("campaignUpkeep", 55 * 60_000, now, () => runCampaignUpkeep(admin, now));
    // July's campaign rows (lib/campaigns/julyRows.ts): deleted thirty days
    // after 1.9 ships, on his word. Once a day. Until the release commit
    // writes the day 1.9 shipped, and until thirty days after it, the job
    // reads nothing and says so; after the rows have gone it finds none.
    report.julyCampaignRows = await every("julyCampaignRows", 20 * 3_600_000, now, () => forgetJulyRows(admin, now));
  }
  // What was asked on the prayer wall before 1.9
  // (lib/community/prayerRequestsEnd.ts): cleared fourteen days after 1.9
  // ships, when the last of those requests would have lapsed anyway. Once a
  // day. Until the release commit writes the day 1.9 shipped, and until
  // fourteen days after it, the job reads nothing and says so; after it has
  // cleared them it finds nothing set.
  report.prayerRequestsEnd = await every("prayerRequestsEnd", 20 * 3_600_000, now, () => endPrayerRequests(admin, now));
  // Plus for life (lib/premium/lifetimeBilling.server.ts): a store subscription
  // still set to charge a member who holds it gets one reminder three days
  // before. Once a day; nothing is read until RevenueCat's v2 key is set.
  report.lifetimeReminders = await every("lifetimeReminders", 20 * 3_600_000, now, () => remindBeforeCharge(admin, new Date(now)));
  // The Monday email is the owner's brief on its weekly day now (above).
  return report;
}
