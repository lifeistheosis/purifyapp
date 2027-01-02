import { NextResponse } from "next/server";

import { corsPreflight, corsRoute } from "@/lib/api/cors";
import { ipKey, rateLimited } from "@/lib/security/ratelimit";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClientFromRequest } from "@/lib/supabase/server";
import { givenIn } from "@/lib/wrapped/given";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * For Purify Wrapped (N85): what the caller gave others in Community in 2026, as three numbers. It is the one part of their
 * year the app cannot read by itself (lib/wrapped/gather.ts reads the rest from the reader's own rows). Nothing is stored,
 * and nobody else's anything is answered.
 */
async function handleGET(req: Request) {
  if (await rateLimited(`wrapped:${ipKey(req.headers)}`, 60, 30)) return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  const supa = await createClientFromRequest(req);
  const {
    data: { user },
  } = await supa.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  return NextResponse.json({ given: await givenIn(createAdminClient(), user.id) }, { headers: { "Cache-Control": "private, no-store" } });
}

export const GET = corsRoute(handleGET);
export const OPTIONS = corsPreflight;
