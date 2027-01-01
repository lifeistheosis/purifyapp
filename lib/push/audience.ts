import "server-only";

// Resolve a broadcast audience to the actual push destinations (web
// subscriptions + native tokens). Recipient count = number of
// destinations, i.e. how many notifications actually go out.
//
//   updates → readers who turned Update alerts on (profiles.push_updates)
//   shop    → readers who turned Shop alerts on (profiles.push_shop)
//   plus    → users with active Plus (entitlements.plus_until > now)
//   pro     → users with active Pro (entitlements.pro_until > now)
//   web     → all web push subscriptions
//   native  → all native device tokens
//
// NO "EVERYONE" (note N55). Most devices are here for the prayer reminders
// alone, and Apple asks that news goes only to those who asked for it
// (guideline 4.5.4). A version's news goes to "updates". The send log's old
// rows still say "all", and its table still takes the word.
//
// EVERY LIST IS READ IN PAGES. These three reads named no limit, and a request
// with none stops at 1,000 rows all the same, without an error. So a
// broadcast to everyone reached at most a thousand browsers and a thousand
// phones and logged that as everyone; and for plus/pro the list of entitled
// readers was cut too, which dropped members who had every right to hear.

import type { SupabaseClient } from "@supabase/supabase-js";
import { pageAllSettled } from "@/lib/supabase/pageAll";
import type { WebSub, NativeToken } from "./send";

/**
 * "shop" and "updates" (2.1, the bell's revamp): only the readers who turned that alert on in Settings, Notifications
 * (profiles.push_shop, push_updates; off until turned on, his answer of 2026-12-18). Before their columns exist the
 * audience cannot be read, and the send is refused rather than sent to everyone.
 */
export const AUDIENCES = ["updates", "shop", "plus", "pro", "web", "native"] as const;
export type Audience = (typeof AUDIENCES)[number];

export type ResolvedAudience = {
  webSubs: WebSub[];
  tokens: NativeToken[];
  webCount: number;
  nativeCount: number;
  total: number;
  /**
   * Query failures encountered while resolving. A missing table (the push
   * migrations were never applied to prod) previously surfaced as an empty
   * `data` and therefore as "0 recipients", which the broadcast log then
   * recorded as a successful-looking `enqueued`. Callers MUST treat a
   * non-empty list as a precondition failure and refuse to claim a send.
   */
  errors: string[];
};

async function activeUserIds(
  supa: SupabaseClient,
  column: "plus_until" | "pro_until",
  errors: string[],
): Promise<Set<string>> {
  const nowIso = new Date().toISOString();
  const { data, error } = await pageAllSettled<{ user_id: string }>((from, to) =>
    supa.from("entitlements").select("user_id").gt(column, nowIso).order("user_id").range(from, to),
  );
  if (error) errors.push(`entitlements.${column}: ${error.message}`);
  return new Set((data ?? []).map((r) => r.user_id));
}

async function optedInIds(
  supa: SupabaseClient,
  column: "push_shop" | "push_updates",
  errors: string[],
): Promise<Set<string>> {
  const { data, error } = await pageAllSettled<{ id: string }>((from, to) =>
    supa.from("profiles").select("id").eq(column, true).order("id").range(from, to),
  );
  if (error) errors.push(`profiles.${column}: ${error.message}`);
  return new Set((data ?? []).map((r) => r.id));
}

export async function resolveAudience(
  supa: SupabaseClient,
  audience: Audience,
): Promise<ResolvedAudience> {
  const wantWeb = audience !== "native";
  const wantNative = audience !== "web";

  let webSubs: WebSub[] = [];
  let tokens: NativeToken[] = [];
  const errors: string[] = [];

  // Restrict to entitled users for plus/pro.
  let allowIds: Set<string> | null = null;
  if (audience === "plus")
    allowIds = await activeUserIds(supa, "plus_until", errors);
  else if (audience === "pro")
    allowIds = await activeUserIds(supa, "pro_until", errors);
  else if (audience === "shop")
    allowIds = await optedInIds(supa, "push_shop", errors);
  else if (audience === "updates")
    allowIds = await optedInIds(supa, "push_updates", errors);

  if (wantWeb) {
    const { data, error } = await pageAllSettled((from, to) =>
      supa.from("push_subscriptions").select("endpoint, p256dh, auth, user_id").order("endpoint").range(from, to),
    );
    if (error) errors.push(`push_subscriptions: ${error.message}`);
    webSubs = (data ?? [])
      .filter((r) => !allowIds || allowIds.has((r as { user_id: string }).user_id))
      .map((r) => {
        const s = r as { endpoint: string; p256dh: string; auth: string };
        return { endpoint: s.endpoint, p256dh: s.p256dh, auth: s.auth };
      });
  }

  if (wantNative) {
    const { data, error } = await pageAllSettled((from, to) =>
      supa.from("device_push_tokens").select("token, platform, user_id").order("token").range(from, to),
    );
    if (error) errors.push(`device_push_tokens: ${error.message}`);
    tokens = (data ?? [])
      .filter((r) => !allowIds || allowIds.has((r as { user_id: string }).user_id))
      .map((r) => {
        const t = r as { token: string; platform: "ios" | "android" };
        return { token: t.token, platform: t.platform };
      });
  }

  return {
    webSubs,
    tokens,
    webCount: webSubs.length,
    nativeCount: tokens.length,
    total: webSubs.length + tokens.length,
    errors,
  };
}
