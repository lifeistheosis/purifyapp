import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { bannerOf } from "@/lib/campaigns/banner";

/**
 * A prayer campaign its writer attached to their own Community post (2.0; his
 * word, 2026-11-29: "allow a user to attach their prayer campaign into their
 * own community post"). The post keeps the campaign's id
 * (community_posts.attached_campaign); the card is drawn from the campaign as
 * it stands when the feed is read, and only while it is open to every reader:
 * one held for a moderator, taken down, kept to a circle or one of July's
 * shows no card, and the post stands on its own words.
 */
export type AttachedCampaign = {
  id: string;
  title: string;
  for_whom: "living" | "departed";
  /** The icon its creator chose (lib/campaigns/banner.ts), or null for its kind's. */
  banner: string | null;
  /** What is asked: its icon goes by it where none was chosen (lib/campaigns/need.ts). */
  intention: string | null;
  status: "active" | "answered" | "memory_eternal" | "ended";
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SHOWN = new Set(["active", "answered", "memory_eternal", "ended"]);
const COLS = "id, title, intention, for_whom, status, audience, image_url, days, creator_id";

/** Open to every reader: read by a moderator, not taken down, not kept to a circle, not one of July's. */
function open(row: Record<string, unknown>): boolean {
  return SHOWN.has(String(row.status)) && row.audience !== "circle" && typeof row.days === "number";
}

function card(row: Record<string, unknown>): AttachedCampaign {
  return {
    id: String(row.id),
    title: String(row.title ?? ""),
    for_whom: row.for_whom === "departed" ? "departed" : "living",
    banner: bannerOf(row.image_url),
    intention: typeof row.intention === "string" ? row.intention : null,
    status: row.status as AttachedCampaign["status"],
  };
}

/** The cards of the campaigns these posts carry, by id, for those open to every reader. */
export async function attachedCampaigns(admin: SupabaseClient, rows: readonly Record<string, unknown>[]): Promise<Map<string, AttachedCampaign>> {
  const ids = [...new Set(rows.map((r) => r.attached_campaign).filter((v): v is string => typeof v === "string" && UUID.test(v)))];
  if (ids.length === 0) return new Map();
  const { data, error } = await admin.from("prayer_campaigns").select(COLS).in("id", ids);
  if (error || !data) return new Map();
  return new Map((data as Record<string, unknown>[]).filter(open).map((row) => [String(row.id), card(row)]));
}

export type Attachable = { ok: true } | { ok: false; status: number; error: string; code: string };

/** Whether this writer may attach this campaign: one they started, open to every reader. */
export async function attachableCampaign(admin: SupabaseClient, userId: string, id: string): Promise<Attachable> {
  const refused: Attachable = { ok: false, status: 400, error: "Only a campaign you started, open to every reader, can go with your post.", code: "campaign_not_yours" };
  if (!UUID.test(id)) return refused;
  const { data, error } = await admin.from("prayer_campaigns").select(COLS).eq("id", id).maybeSingle<Record<string, unknown>>();
  if (error) return { ok: false, status: 500, error: "Couldn't read that campaign. Please try again.", code: "campaign_read" };
  if (!data || data.creator_id !== userId || !open(data)) return refused;
  return { ok: true };
}
