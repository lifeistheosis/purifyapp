import { NextResponse } from "next/server";

import { isAutomatedAgent } from "@/lib/analytics/bot";
import { parseTap } from "@/lib/analytics/taps";
import { corsPreflight, corsRoute, isAllowedNativeOrigin } from "@/lib/api/cors";
import { ipKey, rateLimited } from "@/lib/security/ratelimit";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * One tap on a tagged link of ours (lib/analytics/taps.ts). The tracker posts it the moment a page opens with a
 * link tag on its address, so a tap is counted whether or not the page is then touched. It adds one to the count
 * for that tag, page and UTC day (public.count_link_tap) and keeps nothing about who tapped: no session, no account,
 * no address. The guards are /api/track's: the native shells may post cross-site, anything automated that names
 * itself is answered as if counted and is not, and a burst from one address is refused.
 */
const counted = () => NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });

async function handlePOST(req: Request) {
  const sfs = req.headers.get("sec-fetch-site");
  if (sfs && sfs !== "same-origin" && sfs !== "same-site" && sfs !== "none" && !isAllowedNativeOrigin(req.headers.get("origin"))) {
    return NextResponse.json({ ok: false }, { status: 403 });
  }
  if (!(req.headers.get("content-type") ?? "").toLowerCase().includes("application/json")) {
    return NextResponse.json({ ok: false }, { status: 415 });
  }
  if (isAutomatedAgent(req.headers.get("user-agent"), req.headers.get("sec-ch-ua"))) return counted();
  // A person taps a few of our links in an hour; thirty from one address is a script.
  if (await rateLimited(`tap:${ipKey(req.headers)}`, 3600, 30)) return new NextResponse(null, { status: 429 });

  const tap = parseTap(await req.json().catch(() => null));
  if (!tap) return NextResponse.json({ ok: false }, { status: 400 });
  const { error } = await createAdminClient().rpc("count_link_tap", { p_tag: tap.tag, p_path: tap.path });
  // Not counted is never shown as counted to the admin; the reader's page goes on either way.
  if (error) console.error("[tap] not counted", error.message);
  return counted();
}

export const POST = corsRoute(handlePOST);
export const OPTIONS = corsPreflight;
