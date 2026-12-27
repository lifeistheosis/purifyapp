import "server-only";

import { createHmac, randomBytes } from "node:crypto";

import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Fixed-window rate limiter backed by the public.rate_limit_hit Postgres
 * function. One RPC call per check — atomic, survives restarts, shared
 * across Render instances.
 *
 * Returns true when the caller is OVER budget for the window.
 * Fail-open: any RPC error logs and returns false, so an outage in the
 * limiter never takes the site down.
 *
 * Use:
 *   if (await rateLimited(`track:${ipKey(req.headers)}`, 60, 120)) return new Response(null, { status: 429 });
 */
export async function rateLimited(
  key: string,
  windowSeconds: number,
  max: number,
): Promise<boolean> {
  try {
    const admin = createAdminClient();
    const { data, error } = await admin.rpc("rate_limit_hit", {
      p_key: key,
      p_window_seconds: windowSeconds,
      p_max: max,
    });
    if (error) {
      // Fail open — never let limiter problems break the route.
      console.warn("[ratelimit] rpc error", error.message);
      return false;
    }
    return Boolean(data);
  } catch (e) {
    console.warn("[ratelimit] throw", (e as Error).message);
    return false;
  }
}

const PURPOSE = "purify:ratelimit:address:v1";

/** For a server with no key (a developer's copy): made once, gone when it stops. */
let ownKey: Buffer | null = null;

/** A key for this one purpose, made from the service role key as lib/email/retention/firstWeekAsk.ts makes its own. */
function purposeKey(): Buffer {
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (secret) return createHmac("sha256", secret).update(PURPOSE).digest();
  return (ownKey ??= randomBytes(32));
}

/**
 * What a limiter's key knows a caller by: a scramble of their address that only this server can make, and another one
 * each UTC day. Never the address: the key is written into public.rate_limits, and the privacy page says that the
 * address is not stored. Every window divides a day, so no window is cut in two by the day's turn.
 *
 * The address is the platform proxy's X-Forwarded-For (Render and most managed hosts set this). A caller with none is
 * "unknown", so all of them share one bucket (defensive).
 */
export function ipKey(headers: Headers, now: Date = new Date()): string {
  const address = headers.get("x-forwarded-for")?.split(",")[0].trim() || headers.get("x-real-ip")?.trim();
  if (!address) return "unknown";
  return createHmac("sha256", purposeKey()).update(`${now.toISOString().slice(0, 10)}|${address}`).digest("base64url").slice(0, 22);
}
