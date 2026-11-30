import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * The EIKON Box, sent and not claimed (2.0; the owner's words of 2026-11-30, "they should have the
 * ease to just get it automatically", and "the guaranteed 12, so we can actually budget";
 * docs/plans/v2.0/eikon-box-12.md). Every active Pro member's box is made while a drop is open, by
 * issue_eikon_boxes (supabase/migrations/20261130032008_eikon_box_sent.sql): with the address they
 * saved, or owed until they save one. A box is made once per member per drop (the unique index), so
 * each of these may run as often as it likes.
 */

export type Issued = { made: number; owed: number };

/** Makes the boxes of every open drop. Null when the database has no issue_eikon_boxes yet. */
export async function issueOpenDrops(admin: SupabaseClient): Promise<Issued | null> {
  const { data: drops, error } = await admin.from("eikon_drops").select("id").eq("status", "open");
  if (error || !drops?.length) return error ? null : { made: 0, owed: 0 };
  const total: Issued = { made: 0, owed: 0 };
  for (const d of drops as { id: string }[]) {
    const r = await issueDrop(admin, d.id);
    if (!r) return null;
    total.made += r.made;
    total.owed += r.owed;
  }
  return total;
}

/** Makes one open drop's boxes. Null when the function is not on the database yet. */
export async function issueDrop(admin: SupabaseClient, dropId: string): Promise<Issued | null> {
  const { data, error } = await admin.rpc("issue_eikon_boxes", { p_drop_id: dropId });
  if (error) return null;
  const row = (Array.isArray(data) ? data[0] : data) as { made?: number | string; owed?: number | string } | null;
  return { made: Number(row?.made) || 0, owed: Number(row?.owed) || 0 };
}

/**
 * A member who saved an address: every box of theirs that was owed takes it and is ready to ship,
 * with their next one, and every box not yet packed is re-pointed to it. Returns how many owed
 * boxes it filled and whether a ready box moved.
 */
export async function pointBoxesTo(
  admin: SupabaseClient,
  userId: string,
  address: unknown,
): Promise<{ filled: number; moved: boolean }> {
  const now = new Date().toISOString();
  const owed = await admin
    .from("eikon_drop_claims")
    .update({ shipping_address: address, status: "claimed", updated_at: now })
    .eq("user_id", userId)
    .eq("status", "owed")
    .select("id");
  const ready = await admin
    .from("eikon_drop_claims")
    .update({ shipping_address: address, updated_at: now })
    .eq("user_id", userId)
    .eq("status", "claimed")
    .select("id");
  const filled = owed.error ? 0 : (owed.data?.length ?? 0);
  return { filled, moved: !ready.error && (ready.data?.length ?? 0) > filled };
}

/** Hourly at most, from the website's heartbeat: a member who joined mid-month gets this month's box. */
export const ISSUE_EVERY_MS = 55 * 60_000;
let lastIssue = 0;
export async function issueOnTheHour(admin: SupabaseClient, now: number = Date.now()): Promise<Issued | null | "later"> {
  if (now - lastIssue < ISSUE_EVERY_MS && now >= lastIssue) return "later";
  lastIssue = now;
  return issueOpenDrops(admin);
}
