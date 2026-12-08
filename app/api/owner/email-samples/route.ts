import { NextResponse } from "next/server";
import { z } from "zod";

import { logActivity } from "@/lib/admin/activityLog";
import { sendLoggedEmail } from "@/lib/email/ledger";
import { emailSamples } from "@/lib/email/samples";
import { getOwnerUser } from "@/lib/owner/access";
import { rateLimited } from "@/lib/security/ratelimit";
import { SITE_URL } from "@/lib/site";

/**
 * Every email Purify sends, as a sample, to one address he names (his word,
 * 2026-12-08: "send out all the emails to" an address). Owner only
 * (OWNER_EMAILS), never every admin: it writes to an address of his choosing.
 * Each goes out marked "[Sample n/N]", drawn from the real builders with
 * made-up words and figures (lib/email/samples.ts), logged like every send
 * (email_sends, kind email_sample) and in the activity log. At most three
 * rounds an hour. The address is typed when he sends and kept nowhere but the
 * logs.
 */

const Body = z.object({ to: z.string().trim().toLowerCase().email().max(254) });
const noStore = { "Cache-Control": "no-store" };
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

export async function POST(req: Request) {
  const owner = await getOwnerUser();
  if (!owner) return NextResponse.json({ error: "Only the owner can send the samples." }, { status: 403, headers: noStore });

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Write one email address." }, { status: 400, headers: noStore });
  if (await rateLimited(`email-samples:${owner.id}`, 3600, 3)) {
    return NextResponse.json({ error: "Give it a while between rounds of samples." }, { status: 429, headers: noStore });
  }

  const to = parsed.data.to;
  const list = emailSamples(SITE_URL.replace(/\/$/, ""));
  let sent = 0;
  const failed: string[] = [];
  for (const [i, e] of list.entries()) {
    const result = await sendLoggedEmail("email_sample", { to, subject: `[Sample ${i + 1}/${list.length}] ${e.subject}`, html: e.html, text: e.text });
    if (result.ok) sent += 1;
    else failed.push(e.name);
    // The mail service takes about two a second.
    if (i < list.length - 1) await wait(600);
  }

  void logActivity({ actorEmail: owner.email ?? null, action: "email.samples", entityType: "email", entityId: null, detail: { to, sent, failed } });
  return NextResponse.json({ ok: failed.length === 0, sent, of: list.length, failed, to }, { headers: noStore });
}
