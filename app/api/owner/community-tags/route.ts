import { NextResponse } from "next/server";

import { TAGS_KEY, readTags } from "@/lib/community/tags";
import { digestTokenMatches } from "@/lib/owner/digest";
import { rateLimited } from "@/lib/security/ratelimit";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * The posts the owner tagged, words and all, for a chat to read and act on (his
 * word, 2026-12-09, lib/community/tags.ts). Read-only, behind the owner digest's
 * key (OWNER_DIGEST_TOKEN, `Authorization: Bearer <token>`), which only the cloud
 * environment's proxy holds; `node scripts/community-tags.mjs` reads it.
 */
export async function GET(req: Request) {
  if (!digestTokenMatches(req.headers.get("authorization"), process.env.OWNER_DIGEST_TOKEN)) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }
  if (await rateLimited("owner-community-tags", 60, 30)) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }
  const admin = createAdminClient();
  const row = await admin.from("site_settings").select("value").eq("key", TAGS_KEY).maybeSingle();
  if (row.error) return NextResponse.json({ error: "The tags could not be read just now." }, { status: 503 });
  const tags = readTags(row.data?.value);
  if (!tags.length) return NextResponse.json({ tags: [] }, { headers: { "Cache-Control": "no-store" } });

  const ids = tags.map((t) => t.postId);
  const base = "id, kind, title, body, author_name, reply_count, created_at, status";
  // author_handle came with the profiles migration (20261001000000); without it the post is read by name alone.
  const readPosts = async (cols: string) => {
    const r = await admin.from("community_posts").select(cols).in("id", ids);
    return { data: r.data as unknown as Array<Record<string, unknown>> | null, error: r.error };
  };
  let read = await readPosts(`${base}, author_handle`);
  if (read.error) read = await readPosts(base);
  const { data: posts, error } = read;
  if (error) return NextResponse.json({ error: "The tagged posts could not be read just now." }, { status: 503 });
  const byId = new Map((posts ?? []).map((p) => [String(p.id), p]));

  return NextResponse.json(
    {
      tags: tags.map((t) => {
        const p = byId.get(t.postId);
        return {
          postId: t.postId,
          taggedAt: t.taggedAt,
          url: `https://purifyapp.net/community?post=${t.postId}`,
          post: p
            ? {
                kind: p.kind ?? null,
                title: p.title ?? null,
                body: p.body ?? null,
                author: p.author_handle ? `@${String(p.author_handle)}` : (p.author_name ?? null),
                replies: p.reply_count ?? 0,
                createdAt: p.created_at,
                status: p.status,
              }
            : null,
        };
      }),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
