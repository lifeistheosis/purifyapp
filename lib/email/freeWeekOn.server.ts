import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { isTableAbsent } from "@/lib/admin/tableAbsent";
import { pageAll } from "@/lib/supabase/pageAll";

import { freeWeekOnEmail } from "./freeWeekOn";
import type { KeepPlusPosition } from "./keepPlus.server";
import type { HisWord } from "./retention/switches";
import { hisAlone, noCounts, notYetTold, stillTheirs, tell, type LetterCounts, type Week } from "./weekLetters.server";

/**
 * Who hears that the free week is on (lib/email/freeWeekOn.ts is the letter; his word, 2026-12-25: "can you send out
 * emails also telling users that [weren't] on plans before that they have been switched to premium (for the users that
 * didn't have premium)").
 *
 * TO the accounts the week was put on, and to nobody else: not to a member who pays, nor in a trial, whose week only
 * waits; not to anyone whose gift grew; not to an account made since; not to anyone who has bought Plus meanwhile.
 *
 * ONCE, by the ledger's own lock. WHEN: the hourly heartbeat, from noon UTC as all bulk mail (lib/ops/maintenance.ts),
 * while more than four days of the week are left. Later there is little left to tell of, and the letter that it is
 * ending comes three days before the end: nobody hears both on one day.
 */

/** off: nothing is read or sent. owner: the accounts behind ADMIN_EMAILS alone. readers: as above. */
export const FREE_WEEK_ON_EMAIL: { position: KeepPlusPosition; yes: HisWord | null } = {
  position: "readers",
  yes: { on: "2026-12-25, 14:50 New York", words: "yes send the email and put it live" },
};

export const TELL_WHILE_LEFT_MS = 4 * 24 * 3_600_000;

/** The weeks that have begun and have enough left to be worth a word. */
export const worthTelling = (weeks: readonly Week[], now: Date): Week[] =>
  weeks.filter((w) => Date.parse(w.starts_at) <= now.getTime() && Date.parse(w.ends_at) - now.getTime() > TELL_WHILE_LEFT_MS);

/**
 * Everyone who can be told has been, on this server: the week's accounts are decided once, at its start, so there is
 * nothing more to look for. A restart looks once more, and the ledger answers.
 */
let finished = false;
export const forgetFreeWeekOn = (): void => void (finished = false);

export type FreeWeekOnReport = { position: KeepPlusPosition; due: number; counts: LetterCounts; errors: string[] };

export async function runFreeWeekOn(admin: SupabaseClient, now: Date = new Date(), opts: { position?: KeepPlusPosition; bulkLeft?: number } = {}): Promise<FreeWeekOnReport> {
  const position = opts.position ?? FREE_WEEK_ON_EMAIL.position;
  const report: FreeWeekOnReport = { position, due: 0, counts: noCounts(), errors: [] };
  if (position === "off" || finished) return report;
  try {
    const weeks = await pageAll<Week>((from, to) =>
      admin.from("plus_weeks").select("offer, user_id, starts_at, ends_at").eq("kind", "running").is("settled_at", null)
        .gt("ends_at", new Date(now.getTime() + TELL_WHILE_LEFT_MS).toISOString()).order("user_id").range(from, to),
    );
    let due = worthTelling(weeks, now);
    if (position === "owner") due = await hisAlone(due);
    const began = due.length > 0;
    due = await notYetTold(admin, due, "free_week_on");
    const theirs = due.length ? await stillTheirs(admin, due) : [];
    report.due = theirs.length;
    if (theirs.length) await tell(admin, theirs, { kind: "free_week_on", letter: (w) => freeWeekOnEmail({ endsAt: new Date(w.ends_at) }), bulkLeft: opts.bulkLeft }, report);
    const { deferred, failed, unavailable } = report.counts;
    if (began && position === "readers" && deferred + failed + unavailable === 0) finished = true;
  } catch (e) {
    // No free week has ever been given here: nothing to say.
    if (!isTableAbsent((e as Error & { cause?: { code?: string; message?: string } }).cause)) report.errors.push(`free week: ${(e as Error).message}`);
  }
  return report;
}
