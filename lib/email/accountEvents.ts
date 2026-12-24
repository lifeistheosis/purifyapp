import "server-only";

import { after } from "next/server";

import { emailsByUserId } from "@/lib/admin/accountEmails";
import type { ClergyRank } from "@/lib/profile/clergy";
import { createAdminClient } from "@/lib/supabase/admin";

import { sendEmailOnce } from "./ledger";
import { isNewAccount } from "./newAccount";
import { firstWeekAskLink } from "./retention/firstWeekAsk";
import { accountDeletedEmail, clergyDeclinedEmail, clergyVerifiedEmail, welcomeEmail, type EmailContent } from "./templates/account";

/**
 * Account emails that ride on a request someone is waiting for: signing in,
 * deleting an account, the team answering a priest's request. Each is
 * scheduled with after(), so whoever asked gets their redirect or their
 * confirmation first and the mail provider's latency is never theirs to sit
 * through.
 */

function schedule(label: string, job: () => Promise<unknown>) {
  const run = () =>
    job().catch((e) => console.warn(`[email] ${label} threw: ${(e as Error).message}`));
  try {
    after(run);
  } catch {
    // after() throws outside a request scope (a script). Not reachable from
    // the routes that call this; kept so a script cannot crash on it.
    void run();
  }
}

function sendContent(
  key: string,
  kind: string,
  userId: string | null,
  to: string,
  content: EmailContent,
) {
  return sendEmailOnce(createAdminClient(), {
    dedupeKey: key,
    kind,
    userId,
    to,
    subject: content.subject,
    html: content.html,
    text: content.text,
  });
}

/** Welcome a genuinely new account, once. A returning reader gets nothing. */
export function scheduleWelcome(user: { id: string; email?: string | null; created_at?: string | null }) {
  if (!user.email || !isNewAccount(user.created_at)) return;
  const to = user.email;
  // The first-week guide's asking line, only while the guide reaches readers (lib/email/retention/firstWeekAsk.ts).
  const firstWeek = firstWeekAskLink(user.id);
  schedule("welcome", () => sendContent(`welcome:${user.id}`, "welcome", user.id, to, welcomeEmail({ firstWeek })));
}

/**
 * Confirm a deletion, to the address the account had.
 *
 * Call it only AFTER the delete succeeded: telling someone their account is
 * gone when it is not is the one thing this email must never do. user_id is
 * recorded as null because the auth row no longer exists for the ledger's
 * foreign key to point at; the old id lives on in the dedupe key.
 */
export function scheduleAccountDeleted(user: { id: string; email?: string | null }) {
  if (!user.email) return;
  const to = user.email;
  schedule("account deleted", () =>
    sendContent(`account_deleted:${user.id}`, "account_deleted", null, to, accountDeletedEmail()),
  );
}

/**
 * Tell someone the team has verified them as clergy (his word, 2026-12-23: "whenever I accept them ... it also sends
 * them an email"), at the address their account has now. Once for each person, whatever happens to the seal after:
 * taken back and given again, it says nothing new.
 *
 * Call it only AFTER the decision is written (app/api/admin/clergy): it tells them what they now are.
 */
export function scheduleClergyVerified(userId: string, rank: ClergyRank | null) {
  sendClergy("clergy_verified", userId, userId, clergyVerifiedEmail({ rank }));
}

/**
 * Tell someone the team could not confirm their request, with the team's note and how to ask again. Once for each
 * request: `requestedAt` is when they asked, and asking again is a new one. Not for a seal taken back, which is no
 * answer to a request: that is said to them by a person.
 */
export function scheduleClergyDeclined(userId: string, requestedAt: string | null, note: string | null) {
  sendClergy("clergy_declined", userId, `${userId}:${requestedAt ?? "once"}`, clergyDeclinedEmail({ note }));
}

function sendClergy(kind: "clergy_verified" | "clergy_declined", userId: string, once: string, content: EmailContent) {
  schedule(kind, async () => {
    const to = (await emailsByUserId([userId])).get(userId);
    if (!to) {
      console.warn(`[email] ${kind}: the account has no address`);
      return;
    }
    await sendContent(`${kind}:${once}`, kind, userId, to, content);
  });
}
