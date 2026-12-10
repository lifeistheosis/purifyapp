import "server-only";

import { createHash, timingSafeEqual } from "node:crypto";

/**
 * The print helper's key (docs/shop/print-helper.md): one long random secret, set by the owner as
 * PRINT_HELPER_TOKEN on the website and typed once into the helper on his PC, which keeps it
 * encrypted to his Windows account. Unset, the print routes answer no one: never open by default.
 * The routes carry customers' names and addresses, so nothing weaker than this guards them.
 */
export type PrintGate = { ok: true } | { ok: false; status: 401 | 503; error: string };

/** At least this long, so a short or placeholder value cannot open the routes. */
export const MIN_TOKEN_LENGTH = 32;

const digest = (s: string) => createHash("sha256").update(s).digest();

export function printGate(authorization: string | null, secret = process.env.PRINT_HELPER_TOKEN): PrintGate {
  if (!secret || secret.trim().length < MIN_TOKEN_LENGTH) {
    return { ok: false, status: 503, error: "Printing is not set up on this website." };
  }
  const given = /^Bearer\s+(.+)$/i.exec(authorization ?? "")?.[1]?.trim() ?? "";
  // Compared as digests, so the comparison takes the same time whatever was sent.
  if (!given || !timingSafeEqual(digest(given), digest(secret.trim()))) {
    return { ok: false, status: 401, error: "Not this helper's key." };
  }
  return { ok: true };
}
