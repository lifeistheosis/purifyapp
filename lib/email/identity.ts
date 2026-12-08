import { LEGAL_ADDRESS } from "@/lib/legal/entity";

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
