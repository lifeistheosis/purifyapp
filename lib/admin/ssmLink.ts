import { createHmac, randomBytes } from "node:crypto";

/**
 * The SSM board's door (his word, 2026-12-09: "i want it live. with its own link. online. only available to
 * me"). The board is its own site, in its own private repository (purify-ads `ssm/server/`); only the owner
 * reaches this from the admin's switcher, and it hands the board a one-time pass, so he signs in once, with the
 * code he already has, and nobody else gets in.
 *
 * The pass: v1.<payload>.<signature>, the payload { aud: "ssm-board", exp, nonce } as base64url JSON and the
 * signature an HMAC-SHA256 of "v1.<payload>" with SSM_LINK_SECRET, which only this site and the board hold. It
 * lives a minute; the board spends its nonce, so it opens once. The board's own check is purify-ads
 * `ssm/server/auth.mjs` (`readPass`), and the two must agree.
 */
export const SSM_PASS_SECONDS = 60;

export function ssmPass(secret: string, nowSec = Math.floor(Date.now() / 1000)): string {
  const payload = Buffer.from(
    JSON.stringify({ aud: "ssm-board", exp: nowSec + SSM_PASS_SECONDS, nonce: randomBytes(16).toString("base64url") }),
  ).toString("base64url");
  const sig = createHmac("sha256", secret).update(`v1.${payload}`).digest("base64url");
  return `v1.${payload}.${sig}`;
}

/**
 * Where the switcher's link sends him: the board's door with a fresh pass once the shared secret is set
 * (32 characters or more), else the address as it is (the claude.ai page held it until the site was up).
 */
export function ssmBoardHref(address: string, secret: string | undefined, nowSec?: number): string {
  const base = address.trim().replace(/\/+$/, "");
  if (!secret || secret.trim().length < 32) return address.trim();
  return `${base}/auth?t=${encodeURIComponent(ssmPass(secret.trim(), nowSec))}`;
}
