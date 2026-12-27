import { NextResponse } from "next/server";
import { z } from "zod";

import { userIdByEmail } from "@/lib/admin/accountEmails";
import { getAdminUser } from "@/lib/admin/access";
import { logActivity } from "@/lib/admin/activityLog";
import { sendLoggedEmail } from "@/lib/email/ledger";
import { readGiftLetter } from "@/lib/gifts/letter";
import { rateLimited } from "@/lib/security/ratelimit";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * The email that goes with a gift, before the gift is sent (his note 6, 2026-12-25: "I don't really know what it shows
 * them"): the very letter this reader would get, from their own plan (lib/gifts/letter.ts).
 *
 * NO GIFT IS EVER MADE HERE. With `toMe` it goes, marked as a test, to the signed-in admin's own address and to no one
 * else: the address is the session's, never one the request names. The gift itself is POST /api/admin/gifts.
 */
const Body = z.object({
  email: z.string().email(),
  tier: z.enum(["plus", "pro"]),
  days: z.number().int().min(1).max(3650),
  message: z.string().max(280).optional().nullable(),
  toMe: z.boolean().optional(),
});

export async function POST(req: Request) {
  const adminUser = await getAdminUser();
  if (!adminUser) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  const { email: reader, toMe, ...gift } = parsed.data;

  const target = reader.trim().toLowerCase();
  const userId = await userIdByEmail(target);
  if (!userId) return NextResponse.json({ error: "No Purify account uses that email yet. Ask them to sign in once, then send the gift." }, { status: 404 });

  try {
    const letter = await readGiftLetter(createAdminClient(), { id: userId, email: target }, gift);
    if (!letter.email) return NextResponse.json({ ok: true, subject: null, html: null, why: letter.why });
    if (!toMe) return NextResponse.json({ ok: true, subject: letter.email.subject, html: letter.email.html, why: null });

    const to = adminUser.email?.trim();
    if (!to) return NextResponse.json({ error: "Your account has no email address to send it to." }, { status: 400 });
    if (await rateLimited(`gift-letter-test:${adminUser.id}`, 300, 5)) {
      return NextResponse.json({ error: "Give it a few minutes between tests." }, { status: 429 });
    }
    const sent = await sendLoggedEmail("gift_test", { to, subject: `[Test] ${letter.email.subject}`, html: letter.email.html, text: letter.email.text });
    if (!sent.ok) return NextResponse.json({ error: sent.error ?? "The test did not go." }, { status: 502 });
    void logActivity({ actorEmail: to, action: "gift.letter_test", entityType: "gift", entityId: "test", detail: { tier: gift.tier, days: gift.days } });
    return NextResponse.json({ ok: true, to });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 503 });
  }
}
