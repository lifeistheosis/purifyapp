import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { isColumnAbsent } from "@/lib/supabase/columnAbsent";

import { dropHeldFeeds } from "./feedMemo";
import { MAX_PINNED } from "./pinning";

/**
 * Pinning and unpinning a post, once, for everyone who may: the team's console
 * (app/api/admin/community) and, from 2026-12-08, Purify's moderators in the app
 * (lib/community/moderation.ts, "pin_post" and "unpin_post"; his word: "add a pin
 * button for me (ensure only moderators and owners can have this)"). Who may is
 * decided by the caller, behind its own gate; this holds the rules, so the two
 * ways in can never drift apart.
 *
 * The cap is checked here, not only in a panel, because a panel is a convenience
 * and this is the rule: a client that posts the action directly must not be able
 * to bury the feed under announcements. The day's feast thread pins itself
 * (lib/community/feast.ts) and does not take an announcement's place.
 *
 * Service role: pinned_by is never readable by a reader (the 2026-09-01
 * migration), and the update needs to pass whatever the policies say.
 */
export type PinResult = { ok: true } | { ok: false; status: number; error: string; code?: "pins_full" | "gone" };

export async function setPinned(
  admin: SupabaseClient,
  id: string,
  pin: boolean,
  /** Who decided: an admin's email, or the moderator's email or name. Kept for the panel, never shown to readers. */
  by: string,
  now: string = new Date().toISOString(),
): Promise<PinResult> {
  if (!pin) {
    // Both cleared. Leaving pinned_by behind would keep a name on a row that
    // is no longer an announcement, for no reason.
    const { error } = await admin.from("community_posts").update({ pinned_at: null, pinned_by: null }).eq("id", id);
    dropHeldFeeds();
    return error ? { ok: false, status: 500, error: error.message } : { ok: true };
  }

  const pinnedOthers = (skipFeasts: boolean) => {
    const q = admin.from("community_posts").select("id", { count: "exact", head: true }).not("pinned_at", "is", null).neq("id", id);
    return skipFeasts ? q.is("feast_day", null) : q;
  };
  let { count, error: countError } = await pinnedOthers(true);
  // A database without the feast column counts every pin.
  if (countError && isColumnAbsent(countError)) ({ count, error: countError } = await pinnedOthers(false));
  if (countError) return { ok: false, status: 500, error: countError.message };
  if ((count ?? 0) >= MAX_PINNED) {
    return { ok: false, status: 409, error: `${MAX_PINNED} announcements are already pinned. Unpin one first.`, code: "pins_full" };
  }

  const { data, error } = await admin
    .from("community_posts")
    .update({ pinned_at: now, pinned_by: by })
    // Only a visible post. Pinning a removed one would put a post nobody can
    // open at the top of the feed.
    .eq("id", id)
    .eq("status", "visible")
    .select("id");
  if (error) return { ok: false, status: 500, error: error.message };
  if (!data || data.length === 0) return { ok: false, status: 404, error: "That post is not there any more.", code: "gone" };
  dropHeldFeeds();
  return { ok: true };
}
