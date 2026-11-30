import { NextResponse } from "next/server";

import { corsPreflight, corsRoute } from "@/lib/api/cors";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClientFromRequest } from "@/lib/supabase/server";
import { ipKey, rateLimited } from "@/lib/security/ratelimit";
import { eikonBoxEnabled } from "@/lib/eikonBox/flags";
import {
  MEMBER_DROP_COLUMNS,
  proUntilFor,
  suggestedAddressFor,
  toMemberDrop,
} from "@/lib/eikonBox/server";
import { parseStoredAddress } from "@/lib/eikonBox/address";
import type { EikonBoxCurrent } from "@/lib/eikonBox/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EMPTY: EikonBoxCurrent = {
  eligible: false,
  drop: null,
  claim: null,
  savedAddress: null,
  suggestedAddress: null,
};

/**
 * Everything the EIKON Box screen needs, in one call: whether this member is
 * Pro, the drop they can act on, their claim if they have one, and an
 * address to prefill.
 *
 * Signed out is NOT an error: it returns the empty shape, the same way
 * /api/gifts/pending does, because this is polled on app open and a 401
 * there would be noise. Likewise, every read swallows its own failure: if
 * the migration has not been applied yet, a missing table must read as "no
 * drop", never a 500 on the layout bridge.
 *
 * ELIGIBILITY IS DECIDED HERE, on the server, from pro_until. The screen
 * renders whatever this returns and never re-derives it, because the client
 * helper fails open to "not Pro" after a 2.5s race and would tell a paying
 * member they are not a member on a slow connection.
 */
async function handleGET(req: Request) {
  if (!eikonBoxEnabled()) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (await rateLimited(`eikon-current:${ipKey(req.headers)}`, 60, 60)) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }

  const supa = await createClientFromRequest(req);
  const {
    data: { user },
  } = await supa.auth.getUser();
  if (!user) return NextResponse.json(EMPTY);

  const proUntil = await proUntilFor(user.id);
  const eligible = Boolean(proUntil && new Date(proUntil).getTime() > Date.now());

  const admin = createAdminClient();

  // The drop a member can act on or is waiting on. Drafts and cancelled
  // drops are never surfaced.
  let drop: EikonBoxCurrent["drop"] = null;
  try {
    const { data } = await admin
      .from("eikon_drops")
      .select(MEMBER_DROP_COLUMNS)
      .in("status", ["open", "closed", "fulfilling", "shipped"])
      .order("period_month", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (data) drop = toMemberDrop(data);
  } catch {
    return NextResponse.json(EMPTY);
  }

  let savedAddress = null;
  let savedRaw: unknown = null;
  try {
    const { data } = await admin
      .from("member_addresses")
      .select("address")
      .eq("user_id", user.id)
      .maybeSingle();
    savedRaw = data?.address ?? null;
    savedAddress = parseStoredAddress(savedRaw);
  } catch {
    /* ignore */
  }

  // 2.0, sent and not claimed (docs/plans/v2.0/eikon-box-12.md): a Pro member opening the box
  // while a drop is open has this month's box made now, if the hour's issuing has not reached
  // them yet: with their saved address, or owed until they save one. Made once (the unique index);
  // before the SQL is run the status is refused and nothing is made.
  if (drop && eligible && drop.status === "open") {
    try {
      await admin.from("eikon_drop_claims").upsert(
        {
          drop_id: drop.id,
          user_id: user.id,
          shipping_address: savedAddress ? savedRaw : null,
          email: user.email ?? null,
          status: savedAddress ? "claimed" : "owed",
          pro_until_at_claim: proUntil,
        },
        { onConflict: "drop_id,user_id", ignoreDuplicates: true },
      );
    } catch {
      /* the hour's issuing makes it */
    }
  }

  let claim: EikonBoxCurrent["claim"] = null;
  let box: EikonBoxCurrent["box"] = null;
  if (drop) {
    try {
      const { data } = await admin
        .from("eikon_drop_claims")
        .select("id, status, claimed_at, outbound_tracking, shipping_address, cancel_reason")
        .eq("drop_id", drop.id)
        .eq("user_id", user.id)
        .maybeSingle();
      if (data) {
        box = {
          id: data.id,
          status: data.status,
          claimedAt: data.claimed_at,
          tracking: data.outbound_tracking,
          shippingAddress: parseStoredAddress(data.shipping_address),
          cancelReason: data.cancel_reason,
        };
        // A phone on 1.9 knows no owed box: it sees none, shows its claim form, and its Claim
        // fills the address in (claim_eikon_box).
        claim = data.status === "owed" ? null : box;
      }
    } catch {
      /* a missing claim is the common case, not an error */
    }
  }

  let waiting = 0;
  try {
    const { count } = await admin
      .from("eikon_drop_claims")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("status", "owed");
    waiting = count ?? 0;
  } catch {
    /* none known */
  }

  const suggestedAddress = savedAddress ? null : await suggestedAddressFor(user.id);

  const body: EikonBoxCurrent = {
    eligible,
    drop,
    claim,
    box,
    waiting,
    savedAddress,
    suggestedAddress,
  };
  return NextResponse.json(body);
}

export const GET = corsRoute(handleGET);
export const OPTIONS = corsPreflight;
