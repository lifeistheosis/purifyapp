import { NextResponse } from "next/server";
import { z } from "zod";

import { corsPreflight, corsRoute } from "@/lib/api/cors";
import { writeGrant, type HeldPlans, type Written } from "@/lib/billing/webhookGrant";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClientFromRequest } from "@/lib/supabase/server";
import { holdsGift } from "@/lib/gifts/days.server";
import { computeGiftGrant, giftColumns, mayBeThere, type GiftGrant } from "@/lib/gifts/grant";
import { ipKey, rateLimited } from "@/lib/security/ratelimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Claim a gift: flip it to claimed and extend the reader's entitlement.
 *
 * The claim is the only thing that grants the tier, so it is written by the
 * SERVICE ROLE and the reader's identity comes from their own token, never
 * from the body — the client sends a gift id and nothing else, and every query
 * here is scoped to the caller.
 *
 * Double-claim safety: one UPDATE marks the gift, and it only matches while
 * claimed_at is null, so a double-tap, a retry, or two devices racing yields
 * exactly one payout. If it changes no row, the gift was already claimed and
 * we write no entitlement. What it writes there is this tap's own mark. So when
 * an answer is lost, the gift itself says whose it is, and only the tap that
 * marked it writes its days or puts it back. (The SQL function claim_gift marked
 * it before, with the database's time, and nobody could say.)
 *
 * Marking it and writing its days are two steps, and either can fail. Then it is
 * tried once more, and if the days are still not there the gift is put back to
 * waiting: the box has told them that it is still theirs (audit F-54). A server
 * that stops between the two steps still loses it; only one function in the
 * database that does both can close that.
 */
const bodySchema = z.object({ giftId: z.string().uuid() });

async function handlePOST(req: Request) {
  if (await rateLimited(`gift-claim:${ipKey(req.headers)}`, 600, 30)) {
    return NextResponse.json(
      { error: "Too many attempts. Please try again shortly." },
      { status: 429 },
    );
  }

  const supa = await createClientFromRequest(req);
  const {
    data: { user },
  } = await supa.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let parsed;
  try {
    parsed = bodySchema.parse(await req.json());
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const admin = createAdminClient();

  // Looked at before the gift is taken: while their plan cannot be read, it is not opened and still waits, so a member's
  // own time is never counted as none.
  const readPlan = () => admin.from("entitlements").select("plus_until, plus_source, pro_until, updated_at, auto_renew, billing_issue_at").eq("user_id", user.id).maybeSingle();
  const { data: before, error: planError } = await readPlan();
  if (planError) {
    console.error("[gifts] the plan could not be read, so the gift was not opened", planError.message);
    return NextResponse.json({ error: "Claim failed." }, { status: 500 });
  }

  // This tap's own mark: the second it opens the gift in, and a millionth of a second that no other tap will have.
  const mine = `${new Date().toISOString().slice(0, 20)}${String(Math.floor(Math.random() * 1_000_000)).padStart(6, "0")}Z`;
  const gifts = () => admin.from("gifts");
  /** Marks it while it waits. No row: it is opened already, or it is not theirs. */
  const mark = () => gifts().update({ claimed_at: mine }).eq("id", parsed.giftId).eq("user_id", user.id).is("claimed_at", null).select("tier, days");
  /** The gift, if it carries this tap's mark. */
  const marked = () => gifts().select("tier, days").eq("id", parsed.giftId).eq("user_id", user.id).eq("claimed_at", mine);
  /** Back to waiting, if it carries this tap's mark, so that the next one opens it. */
  const waitAgain = async () => {
    const { error } = await gifts().update({ claimed_at: null }).eq("id", parsed.giftId).eq("user_id", user.id).eq("claimed_at", mine);
    if (error) console.error(`[gifts] gift ${parsed.giftId} for ${user.id} may be marked as opened, its days are NOT written, and it could not be put back: ${error.message}`);
  };

  let { data: opened, error: claimError } = await mark();
  if (claimError) {
    // It may be marked, and only the answer lost. Asked again: a row means that it was not, and is now. None means that
    // it is, by the first call or by another tap, and the mark on it says by which.
    console.warn("[gifts] marking it gave no answer, asked again:", claimError.message);
    ({ data: opened, error: claimError } = await mark());
    if (!claimError && !opened?.length) ({ data: opened, error: claimError } = await marked());
  }
  if (claimError) {
    // Marked by a call whose answer never came, it would be gone for good.
    console.error("[gifts] the gift could not be marked", claimError.message);
    await waitAgain();
    return NextResponse.json({ error: "Claim failed." }, { status: 500 });
  }
  const gift = opened?.[0] as { tier: "plus" | "pro"; days: number } | undefined;

  // Opened before, on another device or by a first try whose answer was lost:
  // their own running days go with it, read again now that they are written, so
  // the box can say until when (components/gifts/GiftBox.tsx) and never opens
  // on days they do not have.
  if (!gift) {
    const { data: now } = await readPlan();
    return NextResponse.json({
      ok: true,
      alreadyClaimed: true,
      plusUntil: now?.plus_until ?? null,
      proUntil: now?.pro_until ?? null,
    });
  }

  // Extend, never truncate: the gift's days go on top of what they have, and only its own are written, over the row as it
  // stands at that moment. So a plan bought as the gift is opened stays whole, with the gift's days after it, and one
  // refunded then does not come back (audit F-66).
  //
  // Once. A store's word that is worked out at this moment counts every gift that is marked, and this one is. So where
  // their row is no longer as this tap first found it, it is asked whether the days are there already (audit F-53).
  //
  // The days are theirs, or the gift still waits (audit F-54): what failed is tried once more. The first try may have
  // landed all the same. Where its dates may be there, they stand, a second write of them adds nothing, and the log
  // names the gift.
  let grant = null as GiftGrant | null;
  let lost = null as GiftGrant | null;
  const there = (days: GiftGrant | null, row: HeldPlans): days is GiftGrant => {
    if (!days || !mayBeThere(days, row)) return false;
    console.warn(`[gifts] an answer was lost: the days of gift ${parsed.giftId} for ${user.id} may be there, so they are not added again`);
    return true;
  };
  /** Their row when it last held nothing of this gift. */
  let without: HeldPlans | null = before;
  const changed = (row: HeldPlans) => (["plus_until", "pro_until", "plus_source"] as const).some((is) => row[is] !== (without?.[is] ?? null));
  const write = async (looks = 3): Promise<Written> => {
    let ask = false;
    const written = await writeGrant(admin, user.id, (row) => {
      const stays = there(lost, row) ? lost : null;
      ask = !stays && looks > 0 && changed(row);
      if (ask) return {};
      grant = stays ?? computeGiftGrant(row, gift.tier, gift.days);
      return giftColumns(grant, row);
    });
    if (!ask || !written.row || (await holdsGift(admin, user.id, parsed.giftId, before, written.row))) return written;
    without = written.row;
    return write(looks - 1);
  };
  let written = await write();
  if (written.error !== null) {
    lost = grant;
    written = await write();
  }
  let plan: { plus_until: string | null; pro_until: string | null } | null = written.row;
  if (written.error !== null) {
    const failed = `[gifts] entitlement write FAILED twice after claiming gift ${parsed.giftId} for ${user.id}: ${written.error}`;
    const { data: now, error: unread } = await readPlan();
    if (unread && grant) {
      // Nobody can say whether the days are there, so nothing is undone. The log names the gift, to be put right by hand.
      console.error(`${failed}; and the plan could not be read, so the gift stays as opened`);
      return NextResponse.json({ error: "Claim failed." }, { status: 500 });
    }
    if (!now || !there(grant, now)) {
      console.error(failed);
      await waitAgain();
      return NextResponse.json({ error: "Claim failed." }, { status: 500 });
    }
    plan = now;
  }

  const iso = (day: string | null | undefined) => (day ? new Date(day).toISOString() : null);
  return NextResponse.json({
    ok: true,
    tier: gift.tier,
    plusUntil: iso(plan?.plus_until),
    proUntil: iso(plan?.pro_until),
  });
}

export const POST = corsRoute(handlePOST);
export const OPTIONS = corsPreflight;
