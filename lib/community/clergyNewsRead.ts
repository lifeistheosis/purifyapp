import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { clergyNewsOf, clergyWelcomeKey, type ClergyNews } from "./clergyNews";

/**
 * Whether the team verified this reader as clergy, from their own rows (./clergyNews.ts). `db` is the reader's own
 * client, never the service role: both tables let a reader read their own rows alone
 * (20261005000000_community_three.sql, 20261218103555_notifications_revamp.sql).
 *
 * Best effort: a read that fails answers null, and the inbox it rides with is answered as ever.
 */
export async function readClergyNews(db: SupabaseClient, userId: string): Promise<ClergyNews | null> {
  try {
    const { data, error } = await db
      .from("clergy_verifications")
      .select("status, rank, jurisdiction, parish, requested_at, decided_at")
      .eq("user_id", userId)
      .maybeSingle();
    if (error) {
      console.warn("[community] clergy news not read", error.message);
      return null;
    }
    const row = data as { status?: string; rank?: string | null; jurisdiction?: string | null; parish?: string | null; requested_at?: string | null; decided_at?: string | null } | null;
    if (row?.status !== "verified") return null;
    const closed = await db.from("notification_removals").select("key").eq("user_id", userId).eq("key", clergyWelcomeKey(userId)).maybeSingle();
    return clergyNewsOf({
      rank: row.rank,
      jurisdiction: row.jurisdiction,
      parish: row.parish,
      at: row.decided_at ?? row.requested_at,
      welcomed: !closed.error && closed.data !== null,
    });
  } catch (e) {
    console.warn("[community] clergy news not read", e instanceof Error ? e.message : String(e));
    return null;
  }
}
