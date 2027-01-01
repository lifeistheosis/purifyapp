import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { DROPS, DROP_RELEASE } from "@/lib/drop/current";
import type { DropRow } from "@/lib/drop/live";
import { toldVersion } from "@/lib/whatsNew/opens";

import type { StoredTask } from "./planner";
import { asksOfRelease, settleReleaseRows, type ReleasesNow } from "./releaseRows";

/** The columns of admin_tasks the board reads. */
export const TASK_COLUMNS = "id, title, notes, category, due_on, status, rule_key, auto";

/**
 * The stored rows a board between two days needs: every row dated inside the
 * span, and the row of each planned task in it, wherever its day is now.
 *
 * Read by the span alone, a planned task whose row had been given a later day
 * (his "not before", a month off) lost its row, and the task came back late
 * on its planned day: the morning email read a week ahead, the Calendar four,
 * so anything moved further was nagged about again (found 2026-11-12, on his
 * word about the "late" emails, docs/plans/owner-desk.md section 1).
 *
 * A release's own rows come settled (releaseRows.ts): a step is not asked once
 * its work is done or its release is over, nor before its turn. Here, and not
 * in each reader, so the brief, the strip and the Calendar say the same.
 *
 * `error` is the first read that failed, so a caller can say the board is not
 * ready rather than show a board with its marks missing.
 */
export async function readStoredTasks(
  admin: SupabaseClient,
  span: { from: string; to: string },
  ruleKeys: readonly string[],
): Promise<{ rows: StoredTask[]; error: string | null }> {
  const keys = [...new Set(ruleKeys)];
  const pages: string[][] = [];
  for (let i = 0; i < keys.length; i += 100) pages.push(keys.slice(i, i + 100));
  const reads = await Promise.all([
    admin.from("admin_tasks").select(TASK_COLUMNS).gte("due_on", span.from).lte("due_on", span.to).limit(500),
    ...pages.map((page) => admin.from("admin_tasks").select(TASK_COLUMNS).in("rule_key", page).limit(500)),
  ]);
  const rows = new Map<string, StoredTask>();
  for (const r of reads) for (const s of (r.data ?? []) as StoredTask[]) rows.set(s.id, s);
  const stored = [...rows.values()];
  return { rows: settleReleaseRows(stored, await releasesNow(admin, stored)), error: reads.find((r) => r.error)?.error?.message ?? null };
}

/**
 * What is true of the releases now. The marks of the one being made are read
 * whole, since a piece ticked on another day than its step's falls outside the
 * span, and only while one of its steps is open: most reads ask for nothing
 * more. A mark that cannot be read leaves its step asked, as it was.
 */
async function releasesNow(admin: SupabaseClient, stored: readonly StoredTask[]): Promise<ReleasesNow> {
  const now: ReleasesNow = { drops: DROPS, making: DROP_RELEASE, told: toldVersion(), marks: [], accepted: null };
  const drop = DROPS[DROP_RELEASE];
  if (!drop || !asksOfRelease(stored, DROP_RELEASE)) return now;
  const [marks, notes] = await Promise.all([
    admin.from("admin_tasks").select("rule_key, title, notes, due_on, status, done_at").like("rule_key", `drop:${DROP_RELEASE}:%`).limit(400),
    admin.from("patch_notes").select("version").eq("status", "published").in("version", [...drop.covers]).limit(50),
  ]);
  return {
    ...now,
    marks: (marks.data ?? []) as DropRow[],
    accepted: notes.error ? null : ((notes.data ?? []) as { version: string }[]).map((n) => n.version),
  };
}
