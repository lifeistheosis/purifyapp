import { NextResponse } from "next/server";

import { corsPreflight, corsRoute } from "@/lib/api/cors";
import { CLERGY_ACTIVE_DAYS, activeClergy } from "@/lib/community/clergyActive";
import { communityEnabled } from "@/lib/community/flags";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * How many verified clergy answered in Community in the last thirty days
 * (2.1, the fifty, 32; lib/community/clergyActive.ts). A count and nothing
 * else: no names, no ids. A reply carries its writer's verified rank
 * (author_clergy, 20261005000000_community_three.sql), so a reply with one is
 * an answer from verified clergy. Unknown (the table or the column absent, a
 * failed read) answers null, and the apps keep Ask a Priest open.
 *
 * Added in 2.1: no store build calls it, so the 1.9 and 2.0 apps are as they
 * were.
 */
export const OPTIONS = corsPreflight;

export const GET = corsRoute(async () => {
  if (!communityEnabled()) return NextResponse.json({ error: "Not found." }, { status: 404 });
  const since = new Date(Date.now() - CLERGY_ACTIVE_DAYS * 86_400_000).toISOString();
  let active: number | null = null;
  try {
    const { data, error } = await createAdminClient()
      .from("community_post_replies")
      .select("user_id")
      .not("author_clergy", "is", null)
      .gte("created_at", since)
      .limit(1000);
    if (!error) active = activeClergy(data as { user_id?: unknown }[]);
    else console.warn("[community] clergy count failed", error.message);
  } catch (e) {
    console.warn("[community] clergy count failed", e instanceof Error ? e.message : String(e));
  }
  return NextResponse.json({ active }, { headers: { "Cache-Control": "public, max-age=600" } });
});
