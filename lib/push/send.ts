import "server-only";

// Shared push transport layer, used by BOTH the hourly reminder cron
// (app/api/cron/push-deliver) and the admin broadcast
// (app/api/admin/push/send). One implementation of each transport so
// delivery + dead-token pruning never drift between them.
//
// Every transport is dry-run-safe: with its credentials unset it counts
// candidates and sends nothing, never throwing. Canonical payload shape is
// { title, body, url } (matches public/sw.js and lib/push/native.ts).

import { randomUUID } from "node:crypto";

import type { SupabaseClient } from "@supabase/supabase-js";
import { apnsConfigured, sendApns } from "./providers/apns";
import { fcmConfigured, sendFcm } from "./providers/fcm";
import { webPushClient, webPushConfigured, webPushProblem } from "./providers/webpush";
import { addFailure, emptyTally, type FailureTally } from "./failures";
import { lifetimeOf, nativeDelivery } from "./lifetime";

export { apnsConfigured, fcmConfigured, webPushConfigured, webPushProblem };

export type PushPayload = { title: string; body: string; url: string };
/**
 * A payload with its name, where it has one. A browser shows one notice of
 * each name: a newer one takes the older one's place, and makes no sound
 * (public/sw.js gives the name as the notification's tag). On a phone only a
 * reminder's name counts (./lifetime.ts).
 */
export type NamedPayload = PushPayload & { kind?: string };
export type WebSub = { endpoint: string; p256dh: string; auth: string };
export type NativeToken = { token: string; platform: "ios" | "android" };

/** How long one push service may take to answer before the send is given up. */
const WEB_SEND_TIMEOUT_MS = 10_000;

/**
 * Send one Web Push message. Updates last_sent_at on success; prunes the
 * subscription on a 410/404 (gone). Returns the outcome for tallying.
 *
 * Always with a timeout. The hourly run sends one after another, and a push
 * service that never answered would hold every reader behind it in the list.
 *
 * Always with a name. Two notices without one shared the worker's own
 * ("prayer"), so an answer in Community took the place of word from Purify,
 * unseen and without a sound. A notice whose sender names none is a thing of
 * its own, and stands beside whatever is there.
 */
export async function sendWebPushOne(
  supa: SupabaseClient,
  sub: WebSub,
  payload: NamedPayload,
): Promise<{ ok: boolean; gone: boolean; reason?: string }> {
  const webpush = await webPushClient();
  if (!webpush) return { ok: false, gone: false, reason: "not-configured" };
  const TTL = lifetimeOf(payload.kind);
  try {
    await webpush.sendNotification(
      { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
      JSON.stringify({ ...payload, kind: payload.kind || `one:${randomUUID()}` }),
      { timeout: WEB_SEND_TIMEOUT_MS, ...(TTL === undefined ? {} : { TTL }) },
    );
    await supa
      .from("push_subscriptions")
      .update({ last_sent_at: new Date().toISOString() })
      .eq("endpoint", sub.endpoint);
    return { ok: true, gone: false };
  } catch (e) {
    // The push service's own answer, when there was one. 404 and 410 mean the
    // browser dropped the subscription; 401 and 403 mean it refused our keys,
    // which is our fault and no reason to forget the browser.
    const status = (e as { statusCode?: unknown } | null)?.statusCode;
    const code = typeof status === "number" ? status : null;
    const msg = String(e);
    const gone = code === 404 || code === 410 || (code === null && (msg.includes("410") || msg.includes("404")));
    if (gone) {
      await supa.from("push_subscriptions").delete().eq("endpoint", sub.endpoint);
    }
    return { ok: false, gone, reason: code === null ? "unreachable" : String(code) };
  }
}

/**
 * Send one native message via the right transport. Updates last_sent_at on
 * success; prunes the token when the provider reports it gone. A failure
 * carries the provider's reason (lib/push/failures.ts) so a caller can say
 * why, instead of counting it and moving on.
 *
 * A reminder's `kind` gives it the lifetime and the tag the browser's
 * reminders already had (./lifetime.ts); any other push goes as it always did.
 */
export async function sendNativeOne(
  supa: SupabaseClient,
  t: NativeToken,
  payload: NamedPayload,
): Promise<{ ok: boolean; gone: boolean; skipped: boolean; reason?: string }> {
  const configured = t.platform === "ios" ? apnsConfigured() : fcmConfigured();
  if (!configured) return { ok: false, gone: false, skipped: true };
  const msg = { title: payload.title, body: payload.body, url: payload.url };
  const delivery = nativeDelivery(payload.kind);
  const res =
    t.platform === "ios"
      ? await sendApns(t.token, msg, delivery)
      : await sendFcm(t.token, msg, delivery);
  if (res.ok) {
    await supa
      .from("device_push_tokens")
      .update({ last_sent_at: new Date().toISOString() })
      .eq("token", t.token);
    return { ok: true, gone: false, skipped: false };
  }
  if (res.gone) {
    await supa.from("device_push_tokens").delete().eq("token", t.token);
  }
  return { ok: false, gone: res.gone, skipped: false, reason: res.reason };
}

export type BroadcastResult = {
  web: { sent: number; failed: number; candidates: number; dryRun: boolean };
  native: {
    sent: number;
    failed: number;
    skipped: number;
    candidates: number;
    dryRun: boolean;
    /** Why the failed ones failed, per platform. */
    failures?: FailureTally;
  };
};

/**
 * Honest delivery status for a broadcast log row: `enqueued` when every
 * transport dry-ran (no secrets, nothing left), `sent` when at least one
 * real delivery succeeded, else `failed`. Never claims a delivery that did
 * not happen.
 */
export function broadcastStatus(
  r: BroadcastResult,
): "sent" | "failed" | "enqueued" {
  if (r.web.dryRun && r.native.dryRun) return "enqueued";
  const sent = r.web.sent + r.native.sent;
  const failed = r.web.failed + r.native.failed;
  if (sent > 0) return "sent";
  if (failed > 0) return "failed";
  return "enqueued";
}

/** Send one payload to an explicit set of web subs + native tokens. */
export async function broadcast(
  supa: SupabaseClient,
  payload: NamedPayload,
  targets: { webSubs: WebSub[]; tokens: NativeToken[] },
): Promise<BroadcastResult> {
  const web = { sent: 0, failed: 0, candidates: targets.webSubs.length, dryRun: false };
  if (!webPushConfigured()) {
    web.dryRun = true;
  } else {
    for (const s of targets.webSubs) {
      const r = await sendWebPushOne(supa, s, payload);
      if (r.ok) web.sent++;
      else web.failed++;
    }
  }

  const native = {
    sent: 0,
    failed: 0,
    skipped: 0,
    candidates: targets.tokens.length,
    dryRun: false,
    failures: emptyTally(),
  };
  if (!apnsConfigured() && !fcmConfigured()) {
    native.dryRun = true;
  } else {
    for (const t of targets.tokens) {
      const r = await sendNativeOne(supa, t, payload);
      if (r.ok) native.sent++;
      else if (r.skipped) native.skipped++;
      else {
        native.failed++;
        addFailure(native.failures, t.platform, r.reason);
      }
    }
  }

  return { web, native };
}
