import { NextResponse } from "next/server";
import { z } from "zod";

import { getAdminUser } from "@/lib/admin/access";
import { createAdminClient } from "@/lib/supabase/admin";
import { pageAllIn, pageAllSettled } from "@/lib/supabase/pageAll";
import { formatAddress, parseStoredAddress } from "@/lib/eikonBox/address";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * The roster: who claimed this month's box, and where each one goes.
 *
 * This is the screen the whole feature exists for. The count is the
 * purchase order, and the CSV export off this data is the label sheet.
 */
export async function GET(req: Request) {
  const adminUser = await getAdminUser();
  if (!adminUser) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const dropId = new URL(req.url).searchParams.get("dropId");
  if (!dropId) return NextResponse.json({ error: "dropId required." }, { status: 400 });

  const admin = createAdminClient();
  // EVERY CLAIM, IN PAGES. The count on this screen is the purchase order and
  // the export is the label sheet, and one request stops at 1,000 rows
  // whatever .limit() asks for: past a thousand claims the order would have
  // been short and the members after that would have had no label, with
  // nothing on the screen to say so.
  const { data, error } = await pageAllSettled((from, to) =>
    admin
      .from("eikon_drop_claims")
      .select(
        "id, user_id, email, status, outbound_tracking, shipping_address, pro_until_at_claim, cancel_reason, admin_note, claimed_at, updated_at",
      )
      .eq("drop_id", dropId)
      .order("claimed_at", { ascending: true })
      .order("id")
      .range(from, to),
  );
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // 2.0, sent and not claimed: a box of an earlier (or cancelled) month that is ready and not packed
  // yet, an owed box filled when its member saved an address among them, goes out with this one.
  // Listed with this drop's boxes, marked as carried, so the order and the labels hold every box.
  const carriedRes = await pageAllSettled((from, to) =>
    admin
      .from("eikon_drop_claims")
      .select(
        "id, user_id, email, status, outbound_tracking, shipping_address, pro_until_at_claim, cancel_reason, admin_note, claimed_at, updated_at, drop_id, eikon_drops(period_month)",
      )
      .neq("drop_id", dropId)
      .eq("status", "claimed")
      .order("claimed_at", { ascending: true })
      .order("id")
      .range(from, to),
  );
  const carriedIds = new Set<string>();
  const fromPeriodOf = new Map<string, string | null>();
  for (const r of (carriedRes.error ? [] : carriedRes.data) as { id: string; eikon_drops?: { period_month?: string } | { period_month?: string }[] | null }[]) {
    carriedIds.add(r.id);
    const d = Array.isArray(r.eikon_drops) ? r.eikon_drops[0] : r.eikon_drops;
    fromPeriodOf.set(r.id, d?.period_month ?? null);
  }

  const rows = [...data, ...((carriedRes.error ? [] : carriedRes.data) as typeof data)];
  const now = Date.now();

  // Who has since lapsed. One .in() rather than a query per row. A lapsed
  // claim is NOT auto-cancelled: they were paying when they claimed, and the
  // claim is the promise. This just lets the owner see it.
  const ids = rows.map((r) => r.user_id);
  const lapsed = new Set<string>();
  // An unread entitlements table must never mean "lapsed". This discarded its
  // error, so `ents` came back null, `seen` was empty, and the fallback below
  // added EVERY claimant to the set: one failed read painted a rose "Pro lapsed
  // since claiming" pill on every row of a drop. That is not a zero, it is the
  // opposite of the truth, on the screen the owner uses to decide who to post to.
  let lapsedUnknown = false;
  if (ids.length) {
    // A hundred ids at a time, each piece read to its end. One .in() carried
    // every claimant's id in the address of the request and its answer
    // stopped at 1,000 rows, and a claimant whose row was cut off is exactly
    // what the "no row at all" rule below would have called lapsed.
    let ents: { user_id: string; pro_until: string | null }[] = [];
    try {
      ents = await pageAllIn<{ user_id: string; pro_until: string | null }>(ids, (some, from, to) =>
        admin.from("entitlements").select("user_id, pro_until").in("user_id", some).order("user_id").range(from, to),
      );
    } catch (e) {
      console.warn("[admin/eikon-box/claims] entitlements read failed", (e as Error).message);
      lapsedUnknown = true;
    }
    for (const e of ents) {
      if (!e.pro_until || new Date(e.pro_until).getTime() <= now) {
        lapsed.add(e.user_id);
      }
    }
    // A claimant with no entitlements row at all has certainly lapsed. Only
    // meaningful when the read actually succeeded, which is why this is gated.
    if (!lapsedUnknown) {
      const seen = new Set(ents.map((e) => e.user_id));
      for (const id of ids) if (!seen.has(id)) lapsed.add(id);
    }
  }

  const claims = rows.map((r) => {
    const address = parseStoredAddress(r.shipping_address);
    return {
      id: r.id,
      ...(carriedIds.has(r.id) ? { carried: true, fromPeriod: fromPeriodOf.get(r.id) ?? null } : {}),
      userId: r.user_id,
      email: r.email,
      status: r.status,
      tracking: r.outbound_tracking,
      address,
      addressLine: address ? formatAddress(address) : "",
      proUntilAtClaim: r.pro_until_at_claim,
      lapsed: lapsed.has(r.user_id),
      cancelReason: r.cancel_reason,
      adminNote: r.admin_note,
      claimedAt: r.claimed_at,
      updatedAt: r.updated_at,
    };
  });

  // lapsedUnknown says the lapsed flags are not computed rather than false.
  // Without it the tab renders "nobody has lapsed", which is a claim.
  return NextResponse.json({ claims, lapsedUnknown });
}

const patchSchema = z.object({
  claimIds: z.array(z.string().uuid()).min(1).max(500),
  status: z
    .enum(["claimed", "packed", "shipped", "delivered", "cancelled"])
    .optional(),
  outboundTracking: z.string().max(200).optional().nullable(),
  cancelReason: z.string().max(300).optional().nullable(),
  adminNote: z.string().max(1000).optional().nullable(),
});

export async function PATCH(req: Request) {
  const adminUser = await getAdminUser();
  if (!adminUser) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update." }, { status: 400 });
  }
  const p = parsed.data;

  if (
    p.status === undefined &&
    p.outboundTracking === undefined &&
    p.cancelReason === undefined &&
    p.adminNote === undefined
  ) {
    return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
  }

  // A tracking number identifies ONE parcel. Writing the same one across a
  // selection is always a mistake, so it is refused rather than applied.
  if (p.outboundTracking !== undefined && p.claimIds.length !== 1) {
    return NextResponse.json(
      { error: "Tracking can only be set on a single claim." },
      { status: 400 },
    );
  }

  const admin = createAdminClient();
  const now = new Date().toISOString();

  // Setting tracking means it went out. Mirrors how the shop's Orders tab
  // treats a tracking number, so the two consoles behave the same way.
  const impliedStatus =
    p.status ??
    (p.outboundTracking ? ("shipped" as const) : undefined);

  const { error } = await admin
    .from("eikon_drop_claims")
    .update({
      ...(impliedStatus ? { status: impliedStatus } : {}),
      ...(p.outboundTracking !== undefined
        ? { outbound_tracking: p.outboundTracking || null }
        : {}),
      ...(p.cancelReason !== undefined ? { cancel_reason: p.cancelReason } : {}),
      ...(p.adminNote !== undefined ? { admin_note: p.adminNote } : {}),
      updated_at: now,
    })
    .in("id", p.claimIds);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, updated: p.claimIds.length });
}
