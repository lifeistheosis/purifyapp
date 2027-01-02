import "server-only";

// Nobody pays twice, carried out (the rules are lib/premium/lifetimeBilling.ts).
// His words, 2026-11-30: "lets fix the double billing", then "if you buy one
// subscription, it cancels the other subscription, and if you get double
// billed, it should refund the old subscription".
//
//   A higher plan begins (Plus for life from the Stripe webhook; Pro from the
//   RevenueCat webhook): the Plus subscription it replaces is turned off on
//   the website (API v2) and in Google Play (API v1), and the member is told.
//   The App Store lets no one but the member cancel: they are told how, and
//   reminded three days before its next charge (once a day, lib/ops/maintenance.ts).
//
//   A Plus charge lands anyway (the RevenueCat webhook): it is refunded and
//   the subscription ended, on the website and in Google Play, and the member
//   is told; in the App Store, which only Apple refunds, they are told how to
//   ask Apple. The owner's phone hears only of what could not be done by itself.
//
//   Beside Pro, that is done only when RevenueCat says they pay for it: a Pro
//   that was given (a gift, a comp) stands beside a Plus they pay for, and
//   nothing of theirs is touched (plusBesidePro).
//
//   Pro is over: a Plus they paid for that runs longer is theirs again
//   (plusAfterPro).
//
// No push carries a reader's detail: it shows on a lock screen. The audit log
// names the account.

import type { SupabaseClient } from "@supabase/supabase-js";

import { emailByUserId } from "@/lib/admin/accountEmails";
import { logActivity } from "@/lib/admin/activityLog";
import { notifyOwner } from "@/lib/admin/ownerAlert";
import { isTableAbsent } from "@/lib/admin/tableAbsent";
import { effectsFor } from "@/lib/billing/lifecycleEvents";
import { sourceForStore } from "@/lib/billing/plusSource";
import { cancelGoogle, googleSubscriptions, refundGoogle, revenuecatGoogleConfigured } from "@/lib/billing/revenuecatGoogle";
import { cancelWebSubscription, listSubscriptions, refundWebSubscription, revenuecatV2Configured } from "@/lib/billing/revenuecatV2";
import { forGood, ownPlus, type HeldPlans } from "@/lib/billing/webhookGrant";
import { sendEmailOnce } from "@/lib/email/ledger";
import { lifetimeChargedEmail, lifetimeReminderEmail, lifetimeThanksEmail, plusOffForProEmail, plusTrialOffEmail } from "@/lib/email/templates/account";

import { chargesNext, paysForPro, planOf, planOtherBilling, plusLeft, proAhead, proRuns, remindNow, storeOf, storeOfSource, willCharge, type PaysForPro, type ProAt, type Store } from "./lifetimeBilling";

export type BillingDeps = {
  list: typeof listSubscriptions;
  cancel: typeof cancelWebSubscription;
  refundWeb: typeof refundWebSubscription;
  google: (userId: string) => ReturnType<typeof googleSubscriptions>;
  cancelGoogle: (userId: string, storeTransactionId: string) => ReturnType<typeof cancelGoogle>;
  refundGoogle: (userId: string, productId: string) => ReturnType<typeof refundGoogle>;
  emailOf: (userId: string) => Promise<string | null>;
  send: typeof sendEmailOnce;
  alert: typeof notifyOwner;
  log: typeof logActivity;
};

const DEFAULTS: BillingDeps = {
  list: (id) => listSubscriptions(id),
  cancel: (id) => cancelWebSubscription(id),
  refundWeb: (id) => refundWebSubscription(id),
  google: (id) => googleSubscriptions(id),
  cancelGoogle: (id, tx) => cancelGoogle(id, tx),
  refundGoogle: (id, product) => refundGoogle(id, product),
  emailOf: (id) => emailByUserId(id).catch(() => null),
  send: sendEmailOnce,
  alert: notifyOwner,
  log: logActivity,
};

/** What a member's row can say of their Pro: that it runs "somewhere", or not at all. A row that could not be read says nothing against it. */
async function proOnRow(admin: SupabaseClient, userId: string, now: Date): Promise<ProAt> {
  const { data, error } = await admin.from("entitlements").select("pro_until").eq("user_id", userId).maybeSingle();
  return error || proRuns(data as { pro_until?: string | null } | null, now) ? "somewhere" : null;
}

/** The noon of a day, so a date said in an email never slips across midnight. */
const noon = (day: string) => new Date(`${day}T12:00:00Z`);

type TurnedOff = {
  turnedOff: ("web" | "google")[];
  failed: number;
  remind: { id: string; store: "google" | "apple"; chargeOn: string | null }[];
  keepsPro: boolean;
  /** RevenueCat was read, and named every subscription that might be a Pro they pay for. */
  checked: boolean;
};

/** The Plus a member no longer needs, turned off wherever a server may: the website and Google Play. */
async function turnOffPlus(userId: string, pro: ProAt, d: BillingDeps): Promise<TurnedOff> {
  const [subs, google] = await Promise.all([d.list(userId), d.google(userId)]);
  const plan = planOtherBilling(subs ?? [], pro, google);
  const turnedOff = new Set<"web" | "google">();
  let failed = 0;
  for (const id of plan.cancel) {
    if ((await d.cancel(id)) === "cancelled") turnedOff.add("web");
    else failed += 1;
  }
  const remind = [...plan.remind];
  for (const g of plan.cancelGoogle) {
    if ((await d.cancelGoogle(userId, g.storeTransactionId)) === "cancelled") turnedOff.add("google");
    else {
      failed += 1;
      remind.push({ id: g.productId, store: "google", chargeOn: null });
    }
  }
  return { turnedOff: [...turnedOff], failed, remind, keepsPro: plan.keepsPro, checked: subs !== null && plan.unsure === 0 };
}

async function alertIfStuck(d: BillingDeps, r: TurnedOff, what: string) {
  if (r.checked && r.failed === 0) return;
  await d
    .alert({
      title: "Purify: a member's billing needs a look",
      body: r.checked
        ? `${what}: a subscription would not turn off by itself. Turn it off in RevenueCat; the audit log names the account.`
        : `${what}: RevenueCat could not say what else they pay for, so a subscription may still be on. Look there; the audit log names the account.`,
      url: "/admin#tab=audit",
      kind: "owner-sale",
    })
    .catch(() => undefined);
}

/**
 * Plus for life just bought: the Plus subscription it replaces is turned off,
 * and the thank-you says so, or names an App Store one still to cancel and the
 * day it would charge next.
 */
export async function settleOtherBilling(
  admin: SupabaseClient,
  userId: string,
  foundingNumber: number | null,
  now: Date = new Date(),
  deps: Partial<BillingDeps> = {},
): Promise<TurnedOff> {
  const d = { ...DEFAULTS, ...deps };
  const r = await turnOffPlus(userId, await proOnRow(admin, userId, now), d);
  const first = r.remind[0] ?? null;
  const to = await d.emailOf(userId);
  if (to) {
    const content = lifetimeThanksEmail({
      foundingNumber,
      turnedOff: r.turnedOff,
      remind: first ? { store: first.store, chargeOn: first.chargeOn ? noon(first.chargeOn) : null } : null,
      keepsPro: r.keepsPro,
      unchecked: !r.checked,
    });
    await d.send(admin, { dedupeKey: `lifetime_thanks:${userId}`, kind: "lifetime_thanks", userId, to, subject: content.subject, html: content.html, text: content.text });
  }
  await alertIfStuck(d, r, "A Plus for life buyer");
  void d.log({ actorEmail: "lifetime", action: "lifetime.billing", entityType: "plus_lifetime", entityId: userId, detail: { ...r } });
  return r;
}

/**
 * Pro just paid for (the RevenueCat webhook's Pro purchase or renewal), in the
 * store `boughtIn`: the Plus subscription it replaces is turned off, and the
 * member told. Once a member: a Pro bought again later is told again only if
 * something was turned off.
 */
export async function settleOnPro(admin: SupabaseClient, userId: string, boughtIn: Store | "web", purchaseKey: string, deps: Partial<BillingDeps> = {}): Promise<TurnedOff> {
  const d = { ...DEFAULTS, ...deps };
  const r = await turnOffPlus(userId, boughtIn, d);
  const apple = r.remind.some((x) => x.store === "apple");
  if (r.turnedOff.length || apple) {
    const to = await d.emailOf(userId);
    if (to) {
      const content = plusOffForProEmail({ turnedOff: r.turnedOff, apple });
      await d.send(admin, { dedupeKey: `plus_off_for_pro:${userId}:${purchaseKey}`, kind: "plus_off_for_pro", userId, to, subject: content.subject, html: content.html, text: content.text });
    }
  }
  await alertIfStuck(d, r, "A new Pro member");
  void d.log({ actorEmail: "billing", action: "pro.plus_off", entityType: "entitlements", entityId: userId, detail: { ...r } });
  return r;
}

/**
 * Once a day: for every member who holds Plus for life, a website or Google
 * Play Plus subscription somehow still on is turned off, and an App Store one
 * (or a Google Play one while it cannot be read) set to charge within three
 * days gets one reminder. Reads nothing until RevenueCat's v2 key is set.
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
    const r = await turnOffPlus(userId, await proOnRow(admin, userId, now), d);
    turnedOff += r.turnedOff.length;
    for (const x of r.remind) {
      // The day it charges, to the minute, from API v2.
      const known = subs.find((s) => s.id === x.id && willCharge(s));
      const at = (known && chargesNext(known)) ?? (x.chargeOn ? Date.parse(`${x.chargeOn}T00:00:00Z`) : null);
      if (at === null || !remindNow(at, now)) continue;
      const to = await d.emailOf(userId);
      if (!to) continue;
      const content = lifetimeReminderEmail({ store: x.store, chargeOn: new Date(at) });
      const sent = await d.send(admin, { dedupeKey: `lifetime_remind:${x.id}:${at}`, kind: "lifetime_remind", userId, to, subject: content.subject, html: content.html, text: content.text });
      if (sent.status === "sent") reminded += 1;
    }
  }
  return { ran: true, holders: (data ?? []).length, reminded, turnedOff };
}

/**
 * A Plus charge landed for a member who already has Plus through a higher plan
 * (the RevenueCat webhook): Plus for life, or a Pro that RevenueCat says they
 * pay for (plusBesidePro, below). It is refunded and that subscription ended,
 * on the website and in Google Play; in the App Store the member is told how to
 * ask Apple. Once for each charge: `chargeKey` is the period it paid for.
 *
 * RevenueCat may send one event twice in one instant. The money goes back once
 * and the second try is refused, and whichever is done first writes. So what is
 * said when no refund is confirmed is true of both.
 */
export async function refundDoubleCharge(
  admin: SupabaseClient,
  userId: string,
  rcStore: string,
  productId: string,
  chargeKey: string,
  now: Date = new Date(),
  deps: Partial<BillingDeps> = {},
): Promise<"refunded" | "told" | "already" | "no address" | "not a store we sell through"> {
  const d = { ...DEFAULTS, ...deps };
  const where = storeOf(rcStore.toLowerCase());
  if (!where) return "not a store we sell through";
  let refunded = false;
  if (where === "web") {
    const subs = (await d.list(userId)) ?? [];
    const pro = await proOnRow(admin, userId, now);
    for (const s of subs) {
      if (storeOf(s.store) !== "web" || !s.gives_access) continue;
      // One RevenueCat does not name is their Plus only when no Pro runs at all. Otherwise it is left, and refunded by hand.
      const named = planOf(s);
      if (named === "pro" || (named === null && pro)) continue;
      if ((await d.refundWeb(s.id)) === "refunded") refunded = true;
    }
  } else if (where === "google" && productId) {
    refunded = (await d.refundGoogle(userId, productId)) === "refunded";
  }
  const to = await d.emailOf(userId);
  if (!to) return "no address";
  const content = lifetimeChargedEmail({ store: where, refunded });
  const sent = await d.send(admin, { dedupeKey: `lifetime_charged:${userId}:${chargeKey}`, kind: "lifetime_charged", userId, to, subject: content.subject, html: content.html, text: content.text });
  if (sent.status !== "sent") return "already";
  if (!refunded) {
    await d
      .alert({
        title: where === "apple" ? "Purify: an App Store double charge" : "Purify: refund a double charge",
        body:
          where === "apple"
            ? "A member who already has Plus was charged by an App Store renewal. Only Apple refunds it; they have been told how to ask."
            : `A member who already has Plus was charged on ${where === "google" ? "Google Play" : "the website"}, and RevenueCat has not confirmed a refund. It may have gone back already: look there, and refund it if it has not. The audit log names the account.`,
        url: "/admin#tab=audit",
        kind: "owner-sale",
      })
      .catch(() => undefined);
  }
  void d.log({ actorEmail: "billing", action: "plus.double_charge", entityType: "entitlements", entityId: userId, detail: { store: where, chargeKey, refunded } });
  return refunded ? "refunded" : "told";
}

/** A payment for Plus, as the RevenueCat webhook heard of it; `key` is the period it paid for. A free trial (`trial`) begins one that has charged nothing yet. */
export type PlusCharge = { store: string; productId: string; key: string; trial: boolean };

/**
 * A Plus that a higher plan already covers, undone: a charge is given back
 * (refundDoubleCharge). A free trial has charged nothing, so there is nothing to
 * give back: it is turned off before it does, or, where only they can, they are
 * told to.
 */
export async function undoPlus(admin: SupabaseClient, userId: string, charge: PlusCharge, now: Date = new Date(), deps: Partial<BillingDeps> = {}): Promise<unknown> {
  if (!charge.trial) return refundDoubleCharge(admin, userId, charge.store, charge.productId, charge.key, now, deps);
  const d = { ...DEFAULTS, ...deps };
  const store = storeOf(charge.store.toLowerCase());
  if (!store) return "not a store we sell through";
  const r = await turnOffPlus(userId, await proOnRow(admin, userId, now), d);
  const off = store !== "apple" && r.turnedOff.includes(store);
  const to = await d.emailOf(userId);
  if (to) {
    const content = plusTrialOffEmail({ store, off });
    const sent = await d.send(admin, { dedupeKey: `plus_trial_off:${userId}:${charge.key}`, kind: "plus_trial_off", userId, to, subject: content.subject, html: content.html, text: content.text });
    // The same event again: it is off by now, and whoever had to hear of it has.
    if (sent.status === "duplicate") return r;
  }
  // RevenueCat's list can come a moment after its event. A trial that was not in it is still on, so the owner looks before it charges.
  await alertIfStuck(d, { ...r, checked: r.checked && (off || r.failed > 0 || store === "apple") }, "A free trial of Plus beside a higher plan");
  void d.log({ actorEmail: "billing", action: "plus.trial_off", entityType: "entitlements", entityId: userId, detail: { ...r } });
  return r;
}

/**
 * RevenueCat could not say what a member pays for: the owner is told, once for
 * each `chargeKey`. RevenueCat may send an event again, so the audit log is
 * asked first whether this one was told, and written before his phone rings,
 * since it is what names the account. A log that cannot be read stops nothing:
 * told twice is better than never.
 */
async function tellOnce(admin: SupabaseClient, userId: string, action: string, detail: { chargeKey: string } & Record<string, unknown>, body: string, d: BillingDeps) {
  const { data } = await admin
    .from("admin_activity_log")
    .select("id")
    .eq("entity_type", "entitlements")
    .eq("entity_id", userId)
    .eq("action", action)
    .contains("detail", { chargeKey: detail.chargeKey })
    .limit(1);
  if (data?.length) return;
  await d.log({ actorEmail: "billing", action, entityType: "entitlements", entityId: userId, detail });
  await d
    .alert({ title: "Purify: a member's billing needs a look", body: `${body}; the audit log names the account.`, url: "/admin#tab=audit", kind: "owner-sale" })
    .catch(() => undefined);
}

/** Whether a member pays for the Pro beside the Plus they were charged for is not known. */
function tellNotChecked(admin: SupabaseClient, userId: string, charge: PlusCharge, d: BillingDeps) {
  const apple = storeOf(charge.store.toLowerCase()) === "apple";
  const said = charge.trial
    ? `began a free trial of Plus, and RevenueCat could not say whether they pay for that Pro. Nothing was charged yet, and nothing ended. If they do, ${apple ? "only they can cancel the trial" : "turn the trial off there"}`
    : `was charged for Plus, and RevenueCat could not say whether they pay for both. Nothing was refunded or ended. If they do, ${apple ? "only Apple can refund the Plus" : "refund the Plus there"}`;
  return tellOnce(admin, userId, "plus.charge_not_checked", { store: charge.store, chargeKey: charge.key }, `A member who has Pro ${said}`, d);
}

/**
 * The store webhook heard of a member's Plus while Pro runs on their row: a
 * charge, or only word of it (`charge` null). Whether that Pro is paid for or
 * was given, RevenueCat alone can say (paysForPro), so it is asked.
 *
 *   yes        they pay for both: a charge is refunded and that Plus ended, and
 *              a free trial is turned off before it charges (undoPlus).
 *   no         their Pro was given to them, and Plus is what they pay for:
 *              both stand, and nothing of theirs is touched.
 *   not known  nothing is refunded and nothing ended, and of a charge the owner
 *              is told.
 */
export async function plusBesidePro(
  admin: SupabaseClient,
  userId: string,
  charge: PlusCharge | null,
  now: Date = new Date(),
  deps: Partial<BillingDeps> = {},
): Promise<PaysForPro> {
  const d = { ...DEFAULTS, ...deps };
  const subs = await d.list(userId);
  let pays = paysForPro(subs, null, now);
  if (pays === "not known") pays = paysForPro(subs, await d.google(userId), now);
  if (charge && pays === "yes") await undoPlus(admin, userId, charge, now, deps);
  if (charge && pays === "not known") await tellNotChecked(admin, userId, charge, d);
  return pays;
}

/** How long RevenueCat's own list may be behind the events it sends. */
const LIST_LAG_MS = 3_600_000;

/** The store of the plan that runs to this day and whether it renews, by the last word that was kept of it (plus_events), or null. */
async function lastWordOf(admin: SupabaseClient, userId: string, day: string | null) {
  const { data } = await admin
    .from("plus_events")
    .select("type, store, environment")
    .eq("user_id", userId)
    .eq("expires_at", day)
    .order("event_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  const word = data as { type: string; store: string | null; environment: string | null } | null;
  return word && { plus_source: sourceForStore(word.store ?? undefined, word.environment ?? undefined), auto_renew: effectsFor(word).autoRenew };
}

/**
 * Pro runs a day ahead or more, to a day named by a store we sell through: it
 * was bought. No store knows the day of one that was given. In Pro's last day a
 * word about Plus may be the step down to it, so that one counts as Plus's own.
 */
export async function boughtPro(admin: SupabaseClient, userId: string, row: HeldPlans, now: Date): Promise<boolean> {
  if (!proAhead(row, now)) return false;
  const word = await lastWordOf(admin, userId, row.pro_until);
  return !!word && storeOfSource(word.plus_source) !== null;
}

/**
 * Pro is over: it ended, was taken back, or was a free trial they did not go on
 * with. They may have paid for a Plus that runs longer (audit F-61), so
 * RevenueCat is asked what they have left of one (plusLeft). `row` is their row
 * as the end of Pro left it: a longer Plus of theirs stands there already
 * (lib/billing/webhookGrant.ts, proColumns), or Pro's day was written over it.
 *
 *   its day    stands from now on, with its own store and renewal. A later day
 *              that is there already is not cut short.
 *   none       a Plus of theirs that still stands is nothing they pay for: Pro
 *              took its place in the App Store. It ends with Pro. A free week
 *              that began by itself is not theirs to pay, and goes on.
 *   not known  no day is changed, and the owner is told, once for each Pro. While
 *              Pro ran, the row named Pro's store. A Plus that stands has its
 *              own again, by the last word that was kept of it.
 *
 * `before` is the row as it stood. When it had word of that Plus itself within
 * the hour, or of Pro's end already, RevenueCat's list may be behind it. Where
 * the two disagree neither is followed, so a Plus just refunded is not given
 * back, and one just bought is not taken.
 *
 * It writes only while the row stands as it was left: what came since is newer.
 *
 * `plusIn` is there for a row that was worked out from everything that is kept,
 * a gift's days with it (lib/gifts/days.ts), and names the stores whose Plus it
 * was worked out from. RevenueCat is then heard only of a Plus from before the
 * words were kept, and only when it runs longer: a gift's days are not cut.
 */
export async function plusAfterPro(
  admin: SupabaseClient,
  userId: string,
  { row, before, plusIn = null }: { row: HeldPlans; before: HeldPlans | null; plusIn?: ReadonlySet<string> | null },
  chargeKey: string,
  now: Date = new Date(),
  deps: Partial<BillingDeps> = {},
): Promise<void> {
  // Plus that was given for good has no end, and RevenueCat knows nothing of it.
  if (forGood(row)) return;
  const d = { ...DEFAULTS, ...deps };
  const notKnown = () => {
    const body = "A member's Pro is over, and RevenueCat could not say whether a Plus they paid for still runs. No day was changed. If one runs, their account should have its last day, and if not, none";
    return tellOnce(admin, userId, "plus.after_pro_not_checked", { chargeKey, plusUntil: row.plus_until }, body, d);
  };
  const write = (change: object) =>
    admin
      .from("entitlements")
      .update({ ...change, updated_at: now.toISOString() })
      .eq("user_id", userId)
      .eq("plus_until", row.plus_until)
      .eq("pro_until", row.pro_until)
      .select("user_id");

  const left = plusLeft(await d.list(userId), now);
  if (plusIn && (left === "not known" ? plusIn.size : left === "none" || plusIn.has(left.source) || Date.parse(left.until) <= Date.parse(row.plus_until ?? ""))) return;
  const stands = (ownPlus(row) ?? 0) > now.getTime();
  const justHeard = !!before?.updated_at && now.getTime() - Date.parse(before.updated_at) < LIST_LAG_MS && (ownPlus(before) !== null || !proRuns(before, now));
  if (left === "not known" || (justHeard && stands !== (left !== "none"))) {
    const name = await lastWordOf(admin, userId, row.plus_until);
    if (name) await write(name);
    return notKnown();
  }
  if (left === "none" && !stands) return;

  const later = (is: string | null, day: string) => (is && Date.parse(is) > Date.parse(day) ? is : day);
  const change = left === "none" ? { plus_until: row.pro_until } : { plus_until: later(row.plus_until, left.until), plus_source: left.source, auto_renew: left.renews };
  const { data, error } = await write(change);
  if (error) return notKnown();
  if (data.length) void d.log({ actorEmail: "billing", action: "plus.after_pro", entityType: "entitlements", entityId: userId, detail: { chargeKey, was: row.plus_until, ...change } });
}

/** Whether Google Play can be cancelled and refunded by the server (RevenueCat's v1 key is set). */
export const googleAutomatic = () => revenuecatGoogleConfigured();
