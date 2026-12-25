import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { userIdByEmail } from "@/lib/admin/accountEmails";
import { emailsByUserId } from "@/lib/admin/users";
import { pageAll, pageAllIn } from "@/lib/supabase/pageAll";

import { heldForApple } from "./appleRelay";
import { drain, quotaStopMessage, type DrainOutcome } from "./drain";
import { sendEmailOnce } from "./ledger";
import type { EmailContent } from "./templates/build";

/**
 * What the free week's two letters share (./freeWeekOn.server.ts, that it is on; ./keepPlus.server.ts, that it is
 * ending): whose week is still the week, where to write, and one letter to each, once, inside the month's budget.
 */

export type Week = { offer: string; user_id: string; starts_at: string; ends_at: string };
type Row = { user_id: string; plus_until: string | null; plus_source: string | null };

/** `apple`: at one of Apple's hidden addresses, which refuses our mail until the sender is registered (./appleRelay.ts). */
export type LetterCounts = Record<DrainOutcome | "no_address" | "apple", number>;
export const noCounts = (): LetterCounts => ({ sent: 0, skipped: 0, failed: 0, duplicate: 0, unavailable: 0, deferred: 0, no_address: 0, apple: 0 });

/** Their Plus is still the week's own: not bought since, not given longer, not put back. */
export const stillTheWeek = (w: Week, row: Row | undefined): boolean =>
  row?.plus_source === "comp" && row.plus_until !== null && Date.parse(row.plus_until) === Date.parse(w.ends_at);

/** The switch's middle place: the accounts behind ADMIN_EMAILS, and nobody else. */
export async function hisAlone(weeks: Week[]): Promise<Week[]> {
  const emails = (process.env.ADMIN_EMAILS ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  const his = new Set(await Promise.all(emails.map((e) => userIdByEmail(e).catch(() => null))));
  return weeks.filter((w) => his.has(w.user_id));
}

export async function stillTheirs(admin: SupabaseClient, weeks: Week[]): Promise<Week[]> {
  const ids = weeks.map((w) => w.user_id);
  const rows = new Map((await pageAllIn<Row>(ids, (some, from, to) => admin.from("entitlements").select("user_id, plus_until, plus_source").in("user_id", some).order("user_id").range(from, to))).map((r) => [r.user_id, r]));
  return weeks.filter((w) => stillTheWeek(w, rows.get(w.user_id)));
}

/** Whoever has not had this letter. Asked first, so a later run never tries every lock to find nobody left. */
export async function notYetTold(admin: SupabaseClient, weeks: Week[], kind: string): Promise<Week[]> {
  if (weeks.length === 0) return weeks;
  const told = new Set((await pageAll<{ user_id: string | null }>((from, to) => admin.from("email_sends").select("user_id").eq("kind", kind).order("dedupe_key").range(from, to))).map((r) => r.user_id));
  return weeks.filter((w) => !told.has(w.user_id));
}

/** One letter to each of `weeks`. The ledger's key names the letter, the offer and the reader, so no second copy can go. */
export async function tell(
  admin: SupabaseClient,
  weeks: readonly Week[],
  mail: { kind: "keep_plus" | "free_week_on"; letter: (w: Week) => EmailContent; bulkLeft?: number },
  report: { counts: LetterCounts; errors: string[] },
): Promise<void> {
  // The bulk way: a page of accounts at a time, never a question for each.
  const addresses = await emailsByUserId(admin, weeks.map((w) => w.user_id));
  const found = weeks.flatMap((w) => {
    const to = addresses.get(w.user_id);
    if (!to) report.counts.no_address += 1;
    return to ? [{ w, to }] : [];
  });
  const held = heldForApple(found.map(({ w, to }) => ({ id: w.user_id, email: to })));
  report.counts.apple = held.size;
  const sendable = found.filter(({ w }) => !held.has(w.user_id));
  const drained = await drain(sendable, {
    concurrency: 4,
    cap: { applies: () => true, limit: mail.bulkLeft ?? sendable.length },
    send: ({ w, to }) => sendEmailOnce(admin, { dedupeKey: `${mail.kind}:${w.offer}:${w.user_id}`, kind: mail.kind, userId: w.user_id, to, ...mail.letter(w) }),
    record: (_, outcome) => {
      report.counts[outcome] += 1;
    },
  });
  const quota = quotaStopMessage(drained);
  if (quota) report.errors.push(quota);
}
