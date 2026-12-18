import { NextResponse } from "next/server";
import { z } from "zod";

import { corsPreflight, corsRoute } from "@/lib/api/cors";
import { HISTORY_DAYS } from "@/lib/notifications/feed";
import { rateLimited } from "@/lib/security/ratelimit";
import { createClientFromRequest } from "@/lib/supabase/server";

/**
 * What the reader swiped out of the bell, kept for every device they sign in on (2.1; his answer of 2026-12-18:
 * removed "On all their devices"; lib/notifications/removed.ts). Their own rows alone, under RLS
 * (20261218103555_notifications_revamp.sql). Until that SQL has run there is nothing to keep them in: GET answers
 * `kept: false` and the phone keeps its removals itself, as it does signed out.
 *
 * GET    -> the keys removed in the bell's ninety days
 * POST   -> { key } removed
 * DELETE -> { key } put back (Undo)
 */
const body = z.object({ key: z.string().min(1).max(200) });

async function reader(req: Request) {
  const supabase = await createClientFromRequest(req);
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, user };
}

async function handleGET(req: Request) {
  const { supabase, user } = await reader(req);
  if (!user) return NextResponse.json({ error: "Sign in." }, { status: 401 });
  if (await rateLimited(`bell-removed:${user.id}`, 3600, 240)) return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  const since = new Date(Date.now() - HISTORY_DAYS * 86_400_000).toISOString();
  const { data, error } = await supabase.from("notification_removals").select("key").gte("removed_at", since).limit(1000);
  if (error) return NextResponse.json({ keys: [], kept: false });
  return NextResponse.json({ keys: (data ?? []).map((r) => r.key as string), kept: true });
}

async function write(req: Request, put: boolean) {
  const { supabase, user } = await reader(req);
  if (!user) return NextResponse.json({ error: "Sign in." }, { status: 401 });
  if (await rateLimited(`bell-removed-write:${user.id}`, 3600, 600)) return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  let parsed;
  try {
    parsed = body.safeParse(await req.json());
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }
  if (!parsed.success) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  const { key } = parsed.data;
  const { error } = put
    ? await supabase.from("notification_removals").upsert({ user_id: user.id, key }, { onConflict: "user_id,key", ignoreDuplicates: true })
    : await supabase.from("notification_removals").delete().eq("user_id", user.id).eq("key", key);
  return NextResponse.json({ ok: !error, kept: !error });
}

export const GET = corsRoute(handleGET);
export const POST = corsRoute((req: Request) => write(req, true));
export const DELETE = corsRoute((req: Request) => write(req, false));
export const OPTIONS = corsPreflight;
