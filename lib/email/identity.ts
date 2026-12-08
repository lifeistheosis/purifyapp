import { LEGAL_ADDRESS, LEGAL_NAME } from "@/lib/legal/entity";

/**
 * What every Purify email says about itself at its foot (his word, 2026-12-08,
 * with Uber's foot as the model: "This is a promotional email from Uber
 * Technologies", its street address, "Uber.com"; "every email must include"
 * it). Three lines, centred under Unsubscribe: what kind of email it is and
 * who sent it, the company's postal address, and the site.
 *
 * What the law asks of a list email, held here for every email: the sender
 * named truthfully and a valid postal address (CAN-SPAM, 15 U.S.C. 7704); a
 * working unsubscribe, also as the one-click List-Unsubscribe headers that
 * Gmail and Yahoo require of bulk senders (lib/email/consent.ts); and, for
 * readers in Canada (CASL), the sender's name, a mailing address and a way to
 * reach them, which the site is. A promotional email says that it is one.
 * Service email (an account, an order, a reply from support) is not
 * advertising, so it says what it is instead, and is never called promotional.
 */
export type EmailKind = "promotional" | "newsletter" | "service" | "internal";

const KIND: Record<EmailKind, string> = {
  promotional: "a promotional email",
  newsletter: "a newsletter",
  service: "a service email",
  internal: "an internal email",
};

/** "This is a newsletter from Purify Orthodox LLC". */
export const senderLine = (kind: EmailKind): string => `This is ${KIND[kind]} from ${LEGAL_NAME}`;

/**
 * The postal address every Purify email prints, as the law asks of a list
 * email (CAN-SPAM): the LLC's registered address, from lib/legal/entity.ts, the
 * one place it lives (his word, 2026-12-08: "ensure its our exact address that
 * listed and our accurate info for our llc (IMPORTANT)").
 *
 * The server's EMAIL_POSTAL_ADDRESS, set on 2026-09-15 before the LLC existed,
 * is no longer read, so an old address can never print. A list send still
 * refuses where this is empty (lib/email/consent.ts); only a test's stand-in
 * can make it so.
 */
export function postalAddress(): string | null {
  return LEGAL_ADDRESS;
}
