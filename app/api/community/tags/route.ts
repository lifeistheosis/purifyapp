import { NextResponse } from "next/server";
import { z } from "zod";

import { isTableAbsent } from "@/lib/admin/tableAbsent";
import { corsPreflight, corsRoute } from "@/lib/api/cors";
import { communityEnabled } from "@/lib/community/flags";
import { notifyOfTag } from "@/lib/community/notify";
import { TAGS_KEY, readTags, withTag } from "@/lib/community/tags";
import { isOwnerEmail } from "@/lib/owner/access";
import { rateLimited } from "@/lib/security/ratelimit";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClientFromRequest } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Tag and Untag a Community post, for the owner alone (his word, 2026-12-09:
 * "add a button and call it "Tag"", lib/community/tags.ts). Bearer or cookie, so
 * it works from the apps as from the website. The list is one row of
 * public.site_settings, written by the service role; nobody else is answered.
 */

const Body = z.object({ postId: z.string().uuid(), tag: z.boolean() });

async function handlePOST(req: Request) {
  if (!communityEnabled()) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }
  const supa = await createClientFromRequest(req);
  const {
    data: { user },
  } = await supa.auth.getUser();
  if (!user || !isOwnerEmail(user.email)) {
    return NextResponse.json({ error: "Only the owner tags posts." }, { status: 403 });
  }
  if (await rateLimited(`community-tag:${user.id}`, 60, 60)) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "That is not a post to tag." }, { status: 400 });
  }
  const { postId, tag } = parsed.data;

  const admin = createAdminClient();
  if (tag) {
    const { data: post, error } = await admin.from("community_posts").select("id").eq("id", postId).maybeSingle();
    if (error) return NextResponse.json({ error: "The post could not be read just now." }, { status: 503 });
    if (!post) return NextResponse.json({ error: "That post is gone." }, { status: 404 });
  }

  const current = await admin.from("site_settings").select("value").eq("key", TAGS_KEY).maybeSingle();
  // A read that fails is refused rather than guessed: a save on a guess would
  // write over the tags already kept.
  if (current.error && !isTableAbsent(current.error)) {
    return NextResponse.json({ error: "Your tags could not be read just now, so nothing changed." }, { status: 503 });
  }
  const now = new Date().toISOString();
  const tags = withTag(readTags(current.error ? null : current.data?.value), postId, tag, now);
  const { error } = await admin
    .from("site_settings")
    .upsert({ key: TAGS_KEY, value: { tags }, updated_at: now, updated_by_email: user.email ?? null }, { onConflict: "key" });
  if (error) {
    return NextResponse.json({ error: "The tag could not be saved just now." }, { status: 503 });
  }
  // Its author is told Purify took it into account (2.1, his word of 2026-12-11), once a post.
  if (tag) await notifyOfTag(admin, postId, user.id);
  return NextResponse.json({ ok: true, tagged: tag }, { headers: { "Cache-Control": "no-store" } });
}

export const POST = corsRoute(handlePOST);
export const OPTIONS = corsPreflight;
