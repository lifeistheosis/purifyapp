import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { TOLD_YEAR } from "./dates";
import type { Given } from "./year";

/**
 * What one reader gave others in Community in the year that is told (N85): three numbers, and never to whom. The app cannot
 * count them itself: no reader may ask the database whose Amen or whose post one is, not even for their own.
 *
 * A table that does not answer counts nothing, and Purify Wrapped leaves out what there is nothing of.
 */
export async function givenIn(admin: SupabaseClient, userId: string): Promise<Given> {
  const from = `${TOLD_YEAR}-01-01T00:00:00Z`;
  const to = `${TOLD_YEAR + 1}-01-01T00:00:00Z`;
  const written = (table: "community_posts" | "community_post_replies") =>
    admin.from(table).select("id", { count: "exact", head: true }).eq("user_id", userId).eq("status", "visible").gte("created_at", from).lt("created_at", to);
  const [amens, posts, answers, greetings] = await Promise.all([
    admin.from("community_responses").select("id", { count: "exact", head: true }).eq("user_id", userId).eq("kind", "amen").gte("created_at", from).lt("created_at", to),
    written("community_posts"),
    written("community_post_replies"),
    admin.from("name_day_greetings").select("year", { count: "exact", head: true }).eq("sender_id", userId).eq("year", TOLD_YEAR),
  ]);
  const n = (r: { count: number | null; error: unknown }) => (r.error ? 0 : (r.count ?? 0));
  return { amens: n(amens), words: n(posts) + n(answers), greetings: n(greetings) };
}
