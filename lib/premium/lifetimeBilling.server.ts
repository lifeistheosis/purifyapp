import "server-only";

// Plus for life, and the member's other billing, carried out (the rules are
// lib/premium/lifetimeBilling.ts; his word of 2026-11-30: "lets fix the double
// billing"). Three moments: the purchase (settleOtherBilling, from the Stripe
// webhook), the days before a store's next charge (remindBeforeCharge, once a
// day from lib/ops/maintenance.ts), and a Plus charge that lands anyway
// (chargedAnyway, from the RevenueCat webhook). No push carries a reader's
// detail: it shows on a lock screen. The audit log names the account.

import type { SupabaseClient } from "@supabase/supabase-js";

import { emailByUserId } from "@/lib/admin/accountEmails";
import { logActivity } from "@/lib/admin/activityLog";
import { notifyOwner } from "@/lib/admin/ownerAlert";
import { isTableAbsent } from "@/lib/admin/tableAbsent";
import { cancelWebSubscription, listSubscriptions, revenuecatV2Configured } from "@/lib/billing/revenuecatV2";
import { sendEmailOnce } from "@/lib/email/ledger";
import { lifetimeChargedEmail, lifetimeReminderEmail, lifetimeThanksEmail } from "@/lib/email/templates/account";

import { planOtherBilling, proPaidThrough, remindNow, storeOf } from "./lifetimeBilling";

export type BillingDeps = {
  list: typeof listSubscriptions;
  cancel: typeof cancelWebSubscription;
  emailOf: (userId: string) => Promise<string | null>;
  send: typeof sendEmailOnce;
  alert: typeof notifyOwner;
  log: typeof logActivity;
};

const DEFAULTS: BillingDeps = {
  list: (id) => listSubscriptions(id),
  cancel: (id) => cancelWebSubscription(id),
  emailOf: (id) => emailByUserId(id).catch(() => null),
  send: sendEmailOnce,
  alert: notifyOwner,
  log: logActivity,
};

async function proStoreOf(admin: SupabaseClient, userId: string, now: Date) {
  const { data } = await admin.from("entitlements").select("pro_until, plus_source").eq("user_id", userId).maybeSingle();
  return proPaidThrough(data as { pro_until?: string | null; plus_source?: string | null } | null, now);
}

/** The noon of a day, so a date said in an email never slips across midnight. */
const noon = (day: string) => new Date(`${day}T12:00:00Z`);

/**
 * Just bought: turn off a website Plus subscription, and write the thank-you,
 * which names any store subscription still to cancel and the day it would
 * charge next. When RevenueCat cannot be read, or a website subscription will
 * not turn off, the email says the general word and the owner is told.
 */
export async function settleOtherBilling(
  admin: SupabaseClient,
  userId: string,
  foundingNumber: number | null,
  now: Date = new Date(),
  deps: Partial<BillingDeps> = {},
): Promise<{ turnedOff: number; failed: number; reminded: number; checked: boolean }> {
  const d = { ...DEFAULTS, ...deps };
  const [subs, proStore] = await Promise.all([d.list(userId), proStoreOf(admin, userId, now)]);
  const plan = planOtherBilling(subs ?? [], proStore);
  let turnedOff = 0;
  let failed = 0;
  for (const id of plan.cancel) {
    if ((await d.cancel(id)) === "cancelled") turnedOff += 1;
    else failed += 1;
  }
  const first = plan.remind[0] ?? null;
  const to = await d.emailOf(userId);
  if (to) {
    const content = lifetimeThanksEmail({
      foundingNumber,
      turnedOff: turnedOff > 0,
      remind: first ? { store: first.store, chargeOn: first.chargeOn ? noon(first.chargeOn) : null } : null,
      keepsPro: plan.keepsPro,
      unchecked: subs === null || failed > 0,
    });
    await d.send(admin, { dedupeKey: `lifetime_thanks:${userId}`, kind: "lifetime_thanks", userId, to, subject: content.subject, html: content.html, text: content.text });
  }
  if (subs === null || failed > 0) {
    await d
      .alert({
        title: "Purify: a Plus for life buyer's billing needs a look",
        body:
          subs === null
            ? "RevenueCat could not be read, so their other subscriptions were not checked. The audit log names the account."
            : "Their website subscription would not turn off. Turn it off in RevenueCat; the audit log names the account.",
        url: "/admin#tab=audit",
        kind: "owner-sale",
      })
      .catch(() => undefined);
  }
  const result = { turnedOff, failed, reminded: plan.remind.length, checked: subs !== null };
  void d.log({ actorEmail: "lifetime", action: "lifetime.billing", entityType: "plus_lifetime", entityId: userId, detail: { ...result, keepsPro: plan.keepsPro } });
  return result;
}

/**
 * Once a day: for every member who holds Plus for life, a store subscription
 * still set to charge within three days gets one reminder, and a website one
 * that is somehow still on is turned off. Reads nothing until RevenueCat's key
 * is set, and nothing more than one call a member a day after.
 */
export async function remindBeforeCharge(
  admin: SupabaseClient,
  now: Date = new Date(),
  deps: Partial<BillingDeps> = {},
): Promise<{ ran: boolean; reason?: string; holders?: number; reminded?: number; turnedOff?: number }> {
  const d = { ...DEFAULTS, ...deps };
  if (!deps.list && !revenuecatV2Configured()) return { ran: false, reason: "RevenueCat's v2 key is not set" };
  const { data, error } = await admin.from("plus_lifetime").select("user_id").is("refunded_at", null);
  if (error) return { ran: false, reason: isTableAbsent(error) ? "not kept yet" : error.message };
  let reminded = 0;
  let turnedOff = 0;
  for (const { user_id: userId } of (data ?? []) as { user_id: string }[]) {
    const subs = await d.list(userId);
    if (!subs) continue;
    const plan = planOtherBilling(subs, await proStoreOf(admin, userId, now));
    for (const id of plan.cancel) if ((await d.cancel(id)) === "cancelled") turnedOff += 1;
    for (const r of plan.remind) {
      const at = subs.find((s) => s.id === r.id)?.current_period_ends_at ?? null;
      if (at === null || !remindNow(at, now)) continue;
      const to = await d.emailOf(userId);
      if (!to) continue;
      const content = lifetimeReminderEmail({ store: r.store, chargeOn: new Date(at) });
      const sent = await d.send(admin, { dedupeKey: `lifetime_remind:${r.id}:${at}`, kind: "lifetime_remind", userId, to, subject: content.subject, html: content.html, text: content.text });
      if (sent.status === "sent") reminded += 1;
    }
  }
  return { ran: true, holders: (data ?? []).length, reminded, turnedOff };
}

/**
 * A Plus charge landed for a member who holds Plus for life (the RevenueCat
 * webhook, lib/premium/lifetimeBilling.ts chargedTwice). A website one is
 * turned off at once; the member is told it will be refunded (Google Play and
 * the website), or how to ask Apple; the owner is told to refund it. Once for
 * each charge: `chargeKey` is the period it paid for.
 */
export async function chargedAnyway(
  admin: SupabaseClient,
  userId: string,
  rcStore: string,
  chargeKey: string,
  now: Date = new Date(),
  deps: Partial<BillingDeps> = {},
): Promise<"told" | "already" | "no address" | "not a store we sell through"> {
  const d = { ...DEFAULTS, ...deps };
  const where = storeOf(rcStore.toLowerCase());
  if (!where) return "not a store we sell through";
  let turnedOff = false;
  if (where === "web") {
    const subs = await d.list(userId);
    const plan = planOtherBilling(subs ?? [], await proStoreOf(admin, userId, now));
    for (const id of plan.cancel) if ((await d.cancel(id)) === "cancelled") turnedOff = true;
  }
  const to = await d.emailOf(userId);
  if (!to) return "no address";
  const content = lifetimeChargedEmail({ store: where, turnedOff });
  const sent = await d.send(admin, { dedupeKey: `lifetime_charged:${userId}:${chargeKey}`, kind: "lifetime_charged", userId, to, subject: content.subject, html: content.html, text: content.text });
  if (sent.status !== "sent") return "already";
  await d
    .alert({
      title: "Purify: refund a double charge",
      body:
        where === "apple"
          ? "A Plus for life member was charged by an App Store renewal. They have been told how to ask Apple for a refund."
          : `A Plus for life member was charged for a Plus renewal on ${where === "google" ? "Google Play" : "the website"}. Refund it in RevenueCat: they have been told it will be. The audit log names the account.`,
      url: "/admin#tab=audit",
      kind: "owner-sale",
    })
    .catch(() => undefined);
  void d.log({ actorEmail: "lifetime", action: "lifetime.charged", entityType: "plus_lifetime", entityId: userId, detail: { store: where, chargeKey, turnedOff } });
  return "told";
}
