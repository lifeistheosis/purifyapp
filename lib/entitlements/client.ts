"use client";

// Client-side entitlement lookup, the browser counterpart to
// lib/entitlements/server.ts. Used by the sync modules (lib/sync/*) to
// gate cross-device sync, which runs entirely on the client.
//
// Enforcement is surface-scoped exactly like the server, by the one rule in
// entitlements.ts: locked wherever this build can sell Plus (web and Android
// by default), open where it cannot (iOS until its store products are live).
// Where a surface is open this never queries: the caller gets
// OPEN_ENTITLEMENTS.

import { askWho } from "@/lib/supabase/askWho";
import { createClient } from "@/lib/supabase/client";
import { readLocalSessionUser } from "@/lib/supabase/localSession";
import { isNativeClient, nativePlatform } from "@/lib/platform/native";
import { isDeveloperEmail, DEV_PLUS_ENTITLEMENTS } from "@/lib/dev/developer";
import { devPlusCookiePresent } from "@/lib/dev/options";
import { deviceMatchesAccount } from "@/lib/accounts/gate";
import {
  deriveEntitlements,
  plusEnforcedFor,
  proShipsFree,
  OPEN_ENTITLEMENTS,
  FREE_ENTITLEMENTS,
  type Entitlements,
  type EntitlementRow,
  type Surface,
} from "./entitlements";

/**
 * Which surface is this browser? The client is the only place that can tell
 * the two store builds apart: Capacitor names the platform, while the server
 * sees one shared "PurifyNative" UA token for both.
 *
 * A native shell whose Capacitor bridge has not injected itself yet reports
 * "native-unknown", which enforces only when both stores are launched. That is
 * the safe direction: a subscriber stays briefly ungated instead of a reader
 * being locked out of something their store does not sell.
 */
export function clientSurface(): Surface {
  if (!isNativeClient()) return "web";
  const platform = nativePlatform();
  if (platform === "ios") return "ios";
  if (platform === "android") return "android";
  return "native-unknown";
}

/**
 * Whether the account server could not be asked who the reader is. Only a
 * missing session (its error is a 400) and a refusal are answers: no signal,
 * a server that is down (500 to 599), too many questions (429) and a reply
 * that is no reply (no status at all) are not a "no".
 */
function couldNotAsk(error: { status?: number } | null): boolean {
  if (!error) return false;
  const status = error.status ?? 0;
  return status < 400 || status >= 500 || status === 429;
}

/**
 * The entitlement lookup, with whether the account server was reached for it.
 *
 * `heard` is false when the answer is only the fallback: the server could
 * not be asked (no signal, a server that did not answer, a failed read).
 * `entitlements` is then FREE_ENTITLEMENTS, as it has always been, so
 * nothing the server grants (sync, downloads, voices) is ever opened on a
 * guess. A reader with no session on the device is a real answer: signed
 * out, heard.
 *
 * Who reads `heard`: the gates of what is on the phone already, the reading
 * palettes (lib/reader/plusModesGate.ts) and the Plus features
 * (usePlusFeatures.ts). A device that last knew its reader to have Plus keeps
 * them open with no signal until the server answers otherwise: a member in a
 * tunnel is not told that they have none.
 */
export async function askClientEntitlements(): Promise<{ entitlements: Entitlements; heard: boolean }> {
  // Developer test-premium override. The cookie is only a hint (cheap
  // pre-check); we still verify the signed-in account is an allowlisted
  // developer, so a forged cookie grants a normal user nothing.
  if (devPlusCookiePresent()) {
    const {
      data: { user },
    } = await askWho();
    if (isDeveloperEmail(user?.email)) return { entitlements: DEV_PLUS_ENTITLEMENTS, heard: true };
  }

  const enforced = plusEnforcedFor(clientSurface());
  if (!enforced) return { entitlements: OPEN_ENTITLEMENTS, heard: true };

  const supabase = createClient();
  const {
    data: { user },
    error: authError,
  } = await askWho();
  // No user is "signed out" unless the account server could not be reached:
  // it is then not known who the reader is (couldNotAsk).
  if (!user) return { entitlements: FREE_ENTITLEMENTS, heard: !couldNotAsk(authError) };

  const { data, error } = await supabase
    .from("entitlements")
    .select("is_supporter, plus_until, plus_source, pro_until")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    // Never break the UI on an entitlement read; treat as no extra
    // entitlements (local reading/saving never depends on this). A read that
    // failed is not an answer.
    return { entitlements: FREE_ENTITLEMENTS, heard: false };
  }

  return { entitlements: deriveEntitlements(data as EntitlementRow | null, { enforced: true }), heard: true };
}

export async function getClientEntitlements(): Promise<Entitlements> {
  return (await askClientEntitlements()).entitlements;
}

/** May this client use cross-device sync right now? True on the web and on
 * the native app until its launch switch flips; once enforced, true only
 * for Plus subscribers or pre-launch supporters. */
export async function canSync(): Promise<boolean> {
  // Only the account the device's things belong to (lib/accounts/gate.ts, the account switcher).
  if (!deviceMatchesAccount()) return false;
  return (await getClientEntitlements()).sync;
}

export type PremiumTier = "free" | "plus" | "pro";

/** Whose sign-in this device holds now. */
const readerHere = () => readLocalSessionUser()?.id ?? null;

/**
 * What `read` finds within `ms`, else "unknown": a page never waits longer. An answer that comes after that was thrown
 * away, and a member whose first opening was very slow saw the Plus button until the next page. It is handed to `late`
 * now, if the reader it is about is still here. "unknown" is never handed on: it tells nothing.
 *
 * `asked` is called by `read` once it is known who the reader is.
 */
async function inTime<T>(read: (asked: () => void) => Promise<T | "unknown">, ms: number, late?: (answer: T) => void): Promise<T | "unknown"> {
  let whose: string | null = null;
  let over = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const answer = read(() => (whose = readerHere())).catch(() => "unknown" as const);
  const limit = new Promise<"unknown">((resolve) => {
    timer = setTimeout(() => ((over = true), resolve("unknown")), ms);
  });
  void answer.then((found) => {
    clearTimeout(timer);
    if (over && late && found !== "unknown" && readerHere() === whose) late(found as T);
  });
  return Promise.race([answer, limit]);
}

/**
 * The signed-in user's actual premium tier, read straight from the
 * entitlements row. Deliberately NOT gated on the enforcement flags: a
 * comped or paid account holds Plus/Pro regardless of whether the Plus
 * layer is enforced on this surface, and the nav "Activated" badge should
 * reflect what they actually have. "unknown" when it could not be asked, or
 * not within three seconds (a held cross-tab auth lock), so it can never hang
 * the header: the caller then keeps what it last knew instead of flashing the
 * account down to Free. `late` is given the answer that comes after that.
 */
export function getClientPremiumTier(late?: (tier: PremiumTier) => void): Promise<PremiumTier | "unknown"> {
  return inTime<PremiumTier>(async (asked) => {
    const supabase = createClient();
    const {
      data: { user },
      error: authError,
    } = await askWho();
    asked();
    // Could not ask is not a no (askClientEntitlements above): no signal, or a row that could not be read.
    if (!user) return couldNotAsk(authError) ? "unknown" : "free";
    const { data, error } = await supabase
      .from("entitlements")
      .select("plus_until, pro_until")
      .eq("user_id", user.id)
      .maybeSingle();
    if (error) return "unknown";
    const now = Date.now();
    const active = (ts?: string | null) => !!ts && new Date(ts).getTime() > now;
    if (active(data?.pro_until)) return "pro";
    if (active(data?.plus_until)) return "plus";
    return "free";
  }, 3000, late);
}

export type ClientPlan = {
  tier: PremiumTier;
  plusUntil: string | null;
  proUntil: string | null;
  source: string | null;
  supporter: boolean;
};

/**
 * Full plan detail for the /plan screen: tier + the period-end dates +
 * source. Same direct entitlement read, limit and `late` as
 * getClientPremiumTier; returns "unknown" on a hung read so the screen can
 * keep waiting rather than showing Free.
 */
export async function getClientPlan(late?: (plan: ClientPlan) => void): Promise<ClientPlan | "unknown"> {
  const FREE: ClientPlan = {
    tier: "free",
    plusUntil: null,
    proUntil: null,
    source: null,
    supporter: false,
  };
  return inTime<ClientPlan>(async (asked) => {
    const supabase = createClient();
    const {
      data: { user },
      error: authError,
    } = await askWho();
    asked();
    if (!user) return couldNotAsk(authError) ? "unknown" : FREE;
    const { data, error } = await supabase
      .from("entitlements")
      .select("is_supporter, plus_until, plus_source, pro_until")
      .eq("user_id", user.id)
      .maybeSingle();
    if (error) return "unknown";
    if (!data) return FREE;
    const now = Date.now();
    const active = (ts?: string | null) => !!ts && new Date(ts).getTime() > now;
    const pro = active(data.pro_until as string | null);
    const plus = pro || active(data.plus_until as string | null);
    return {
      tier: pro ? "pro" : plus ? "plus" : "free",
      plusUntil: (data.plus_until as string | null) ?? null,
      proUntil: (data.pro_until as string | null) ?? null,
      source: (data.plus_source as string | null) ?? null,
      supporter: data.is_supporter === true,
    };
  }, 3500, late);
}

/**
 * Do the signed-in user's EIKON orders ship free right now? The browser
 * counterpart to lib/shop/checkout → hasProShipping, used to show the
 * free-shipping line in the shop. Free shipping is a Purify PRO perk (it
 * moved from Plus with the Beta 2.1 ladder restructure); the date rule is
 * the shared proShipsFree predicate so display and checkout can never
 * disagree. Unlike getClientEntitlements this is NOT gated on the
 * enforcement flags: it is a perk of actually holding Pro, so it reads
 * the entitlements row directly (RLS self-select).
 *
 * HARD TIME LIMIT, fail open to `false`: supabase-js's getUser() waits on a
 * cross-tab navigator.locks auth lock, and a held lock in another tab can
 * block it indefinitely. This check is display-only (the server recomputes
 * shipping at checkout), and it sits in the product page's critical path —
 * observed live 2026-07-11: catalog APIs returned 200 while the page hung on
 * this call forever. A public page must never wait on an entitlement nicety.
 */
export async function hasActiveProClient(): Promise<boolean> {
  const check = (async () => {
    const supabase = createClient();
    const {
      data: { user },
    } = await askWho();
    if (!user) return false;
    const { data } = await supabase
      .from("entitlements")
      .select("pro_until")
      .eq("user_id", user.id)
      .maybeSingle();
    return proShipsFree(data);
  })();
  const timeout = new Promise<boolean>((resolve) =>
    setTimeout(() => resolve(false), 2500),
  );
  return Promise.race([check, timeout]).catch(() => false);
}
