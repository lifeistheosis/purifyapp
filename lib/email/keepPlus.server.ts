import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { isTableAbsent } from "@/lib/admin/tableAbsent";
import { pageAll, pageAllIn } from "@/lib/supabase/pageAll";

import { keepPlusEmail } from "./keepPlus";
import type { HisWord } from "./retention/switches";
import { hisAlone, noCounts, stillTheirs, stillTheWeek, tell, type LetterCounts, type Week } from "./weekLetters.server";

/**
 * Who hears that the free week is ending, and when (lib/email/keepPlus.ts is the letter; his word, 2026-12-25).
 *
 * ONE LETTER, TO THE READERS WHO USED IT. "No marketing email unless you ask for it" is the privacy page's promise, and
 * what it leaves is a word about something a reader has. A reader who never opened Purify that week had nothing to lose
 * and is not written to. The rest is read from what their account already keeps and the privacy page names, the same
 * four tables as the retention emails (lib/email/retention/signals.ts): whether a row moved since the week began, and
 * never what is in it. No visit is joined to anyone.
 *
 * NOT TO: a member who pays, whose week only waits; anyone who bought Plus or was given more meanwhile (their row is no
 * longer the week's); an account made after it began. And once, by the ledger's own lock.
 *
 * WHEN: the daily job's runs that fall between three days and one day before the end. For the Christmas week those are
 * December 30 and 31 at 11:00 UTC, the second for whoever came back in between.
 */

/** off: nothing is read or sent. owner: the accounts behind ADMIN_EMAILS alone. readers: as above. */
export type KeepPlusPosition = "off" | "owner" | "readers";

/** Moves past off only with his yes to the letter's design, word for word and dated. */
export const KEEP_PLUS_EMAIL: { position: KeepPlusPosition; yes: HisWord | null } = {
  position: "readers",
  yes: { on: "2026-12-26, 03:08 New York", words: "yes to keep plus" },
};

const HOUR = 3_600_000;
export const TELL_FROM_MS = 72 * HOUR;
export const TELL_UNTIL_MS = 24 * HOUR;

/** The tables that say a reader was here, and the column that says when. Nothing else of them is read. */
export const USED_IN = [
  ["user_kept", "updated_at"],
  ["annotations", "updated_at"],
  ["bookmarks", "added_at"],
  ["prayer_completions", "completed_at"],
] as const;

/** The weeks whose letter is due at `now`. */
export const dueWeeks = (weeks: readonly Week[], now: Date): Week[] =>
  weeks.filter((w) => {
    const left = Date.parse(w.ends_at) - now.getTime();
    return left > TELL_UNTIL_MS && left <= TELL_FROM_MS;
  });

export { stillTheWeek };

export type KeepPlusReport = { position: KeepPlusPosition; due: number; used: number; counts: LetterCounts; errors: string[] };

export async function runKeepPlus(admin: SupabaseClient, now: Date = new Date(), opts: { position?: KeepPlusPosition; bulkLeft?: number } = {}): Promise<KeepPlusReport> {
  const position = opts.position ?? KEEP_PLUS_EMAIL.position;
  const report: KeepPlusReport = { position, due: 0, used: 0, counts: noCounts(), errors: [] };
  if (position === "off") return report;

  let weeks: Week[];
  try {
    weeks = await pageAll<Week>((from, to) =>
      admin.from("plus_weeks").select("offer, user_id, starts_at, ends_at").eq("kind", "running").is("settled_at", null)
        .gt("ends_at", new Date(now.getTime() + TELL_UNTIL_MS).toISOString()).lte("ends_at", new Date(now.getTime() + TELL_FROM_MS).toISOString())
        .order("user_id").range(from, to),
    );
  } catch (e) {
    // No free week has ever been given here: nothing to say.
    if (!isTableAbsent((e as Error & { cause?: { code?: string; message?: string } }).cause)) report.errors.push(`free week: ${(e as Error).message}`);
    return report;
  }
  let due = dueWeeks(weeks, now);
  if (position === "owner") due = await hisAlone(due);
  report.due = due.length;
  if (due.length === 0) return report;

  try {
    const theirs = await stillTheirs(admin, due);

    // Was here since it began. One look per table; a table that cannot be read is said, and counts for nobody.
    const since = theirs.reduce((min, w) => (w.starts_at < min ? w.starts_at : min), theirs[0]?.starts_at ?? "");
    const here = new Set<string>();
    for (const [table, when] of USED_IN) {
      const waiting = theirs.map((w) => w.user_id).filter((id) => !here.has(id));
      if (waiting.length === 0) break;
      try {
        for (const r of await pageAllIn<{ user_id: string }>(waiting, (some, from, to) => admin.from(table).select("user_id").in("user_id", some).gte(when, since).order("user_id").range(from, to))) here.add(r.user_id);
      } catch (e) {
        if (!isTableAbsent((e as Error & { cause?: { code?: string; message?: string } }).cause)) report.errors.push(`${table}: ${(e as Error).message}`);
      }
    }
    const heard = theirs.filter((w) => here.has(w.user_id));
    report.used = heard.length;

    await tell(admin, heard, { kind: "keep_plus", letter: (w) => keepPlusEmail({ endsAt: new Date(w.ends_at) }), bulkLeft: opts.bulkLeft }, report);
  } catch (e) {
    report.errors.push(`free week: ${(e as Error).message}`);
  }
  return report;
}
