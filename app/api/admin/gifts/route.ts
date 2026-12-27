import { NextResponse } from "next/server";
import { z } from "zod";

import { emailsByUserId, userIdByEmail } from "@/lib/admin/accountEmails";
import { getAdminUser } from "@/lib/admin/access";
import { sendEmailOnce } from "@/lib/email/ledger";
import { readGiftLetter, type GiftLetter } from "@/lib/gifts/letter";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Send a claimable gift, and list recent ones.
 *
 * Unlike the comp grant (app/api/admin/subscriptions/comp), this writes NO
 * entitlement: it queues a row the reader opens themselves, and the claim
 * route grants the tier at that point. So a gift that is never claimed never
 * costs anything, and the grant extends rather than replaces their time.
 *
 * WITH `letter`, the reader is emailed too (his note 6, 2026-12-25). Only a door
 * that has just shown him that email asks for it (the reader's card, through
 * ./letter). A gift that goes beside a reply, a refund or a second parcel does
 * not: there the reply tells them.
 *
 * WITH `giftId`, the door names its gift once, so a tap made again because the first answer was lost on the way finds
 * the gift it made and makes no second one, nor a second email.
 */
const giftSchema = z.object({
  email: z.string().email(),
  tier: z.enum(["plus", "pro"]),
  days: z.number().int().min(1).max(3650),
  message: z.string().max(280).optional().nullable(),
  letter: z.boolean().optional(),
  giftId: z.string().uuid().optional(),
});

export async function GET() {
  const adminUser = await getAdminUser();
  if (!adminUser) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const admin = createAdminClient();
  const { data } = await admin
    .from("gifts")
    .select("id, user_id, tier, days, message, created_by_email, created_at, claimed_at")
    .order("created_at", { ascending: false })
    .limit(100);

  const rows = (data ?? []) as {
    user_id: string;
    [k: string]: unknown;
  }[];

  // Attach recipient emails so the table is readable.
  // Read profiles.email, a column that does not exist, and discarded the
  // 42703: every gift recipient rendered blank. See lib/admin/accountEmails.ts.
  const ids = [...new Set(rows.map((r) => r.user_id))] as string[];
  const emailById = await emailsByUserId(ids);

  return NextResponse.json(
    {
      gifts: rows.map((r) => ({ ...r, email: emailById.get(r.user_id) ?? null })),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(req: Request) {
  const adminUser = await getAdminUser();
  if (!adminUser) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  let parsed;
  try {
    parsed = giftSchema.parse(await req.json());
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const admin = createAdminClient();
  const target = parsed.email.trim().toLowerCase();

  // Resolve the account through auth, which is where emails live.
  //
  // THIS USED TO READ profiles.email, and profiles has no email column. The
  // GET handler above already carried the note about that 42703; the POST
  // handler never got the same fix. PostgREST answered every lookup with an
  // error, the error was not read, `data` was null, and every gift fell
  // through to "No Purify account uses that email", including gifts to
  // accounts that plainly existed. The comp route worked for the same address
  // because it asks auth directly. userIdByEmail is the tested helper the
  // stores, verification and owner-alert routes already use.
  const userId = await userIdByEmail(target);

  if (!userId) {
    return NextResponse.json(
      {
        error:
          "No Purify account uses that email yet. Ask them to sign in once, then send the gift.",
      },
      { status: 404 },
    );
  }

  // The letter is written before the gift is made, so a plan that cannot be read stops both.
  let letter: GiftLetter | null = null;
  if (parsed.letter) {
    try {
      letter = await readGiftLetter(admin, { id: userId, email: target }, parsed);
    } catch (e) {
      return NextResponse.json({ error: (e as Error).message }, { status: 503 });
    }
  }

  const { data, error } = await admin
    .from("gifts")
    .insert({
      ...(parsed.giftId ? { id: parsed.giftId } : {}),
      user_id: userId,
      tier: parsed.tier,
      days: parsed.days,
      message: parsed.message?.trim() || null,
      created_by_email: adminUser.email ?? null,
    })
    .select("id")
    .single();

  let made = data as { id: string } | null;
  // Its id is taken: the first tap made it. Only this reader's own gift is taken for it.
  if (error?.code === "23505" && parsed.giftId) {
    made = (await admin.from("gifts").select("id").eq("id", parsed.giftId).eq("user_id", userId).maybeSingle()).data as { id: string } | null;
  }
  if (!made) {
    // The database's own words stay in the log.
    console.error("[gifts] a gift was not made", error?.code, error?.message);
    return NextResponse.json({ error: "The gift was not made. Nothing was sent. Try again." }, { status: 500 });
  }

  // Once for each gift, whatever is tapped twice. The gift stands even when the email does not go, and the answer says
  // which of the two happened.
  const sent = letter?.email
    ? await sendEmailOnce(admin, {
        dedupeKey: `gift_given:${made.id}`,
        kind: "gift_given",
        userId,
        to: target,
        subject: letter.email.subject,
        html: letter.email.html,
        text: letter.email.text,
      })
    : null;

  return NextResponse.json({
    ok: true,
    email: target,
    tier: parsed.tier,
    days: parsed.days,
    letter: sent?.status ?? "none",
  });
}
