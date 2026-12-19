import { NextResponse } from "next/server";

import { getAdminUser } from "@/lib/admin/access";
import { WAIT_MS, waitingForAnswer, type WaitingPost, type WaitingRowIn } from "@/lib/admin/waitingAnswer";
import { createAdminClient } from "@/lib/supabase/admin";
import { isColumnAbsent } from "@/lib/supabase/columnAbsent";

/**
 * "Waiting for an answer" for the admin's Home (his yes, 2026-12-19, round 11 item 1;
 * lib/admin/waitingAnswer.ts): the public Community's visible posts with no reply, a day old or more,
 * oldest first. Admin only. A read that fails answers 500 and says so, never an empty queue: "nobody is
 * waiting" is the sentence that would stop him looking.
 */

export type WaitingPayload = { posts: WaitingPost[]; readAt: string };

const COLUMNS = "id, kind, category, title, body, created_at, reply_count";

export async function GET() {
  const adminUser = await getAdminUser();
  if (!adminUser) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const admin = createAdminClient();
  const now = Date.now();
  const before = new Date(now - WAIT_MS).toISOString();
  const read = (columns: string) =>
    admin
      .from("community_posts")
      .select(columns)
      .eq("status", "visible")
      .is("group_id", null)
      .eq("reply_count", 0)
      .lte("created_at", before)
      .order("created_at", { ascending: true })
      .limit(200);

  let result = await read(COLUMNS);
  // The category (Ask a Priest, the feast thread) arrives with 20261005; before it, ask again without it.
  if (isColumnAbsent(result.error)) result = await read(COLUMNS.replace("category, ", ""));
  if (result.error) {
    console.error("[admin/community/waiting] read failed", result.error.message);
    return NextResponse.json({ error: "The posts waiting for an answer could not be read just now." }, { status: 500 });
  }

  const posts = waitingForAnswer((result.data ?? []) as unknown as WaitingRowIn[], now);
  return NextResponse.json({ posts, readAt: new Date(now).toISOString() } satisfies WaitingPayload, {
    headers: { "Cache-Control": "no-store" },
  });
}
