// Nobody pays twice (his words, 2026-11-30: "lets fix the double billing",
// then "if you buy one subscription, it cancels the other subscription, and if
// you get double billed, it should refund the old subscription"). Each rule,
// and each moment with RevenueCat, the email and the owner's phone faked: Plus
// for life bought, Pro begun, the reminder before an App Store charge, and a
// Plus charge that lands anyway.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import type { GoogleSub } from "@/lib/billing/revenuecatGoogle";
import type { RcSubscription } from "@/lib/billing/revenuecatV2";
import { lifetimeChargedEmail, lifetimeReminderEmail, lifetimeThanksEmail, plusOffForProEmail } from "@/lib/email/templates/account";

import { chargesForPlus, paysForPro, planOf, planOtherBilling, plusLeft, proAhead, proRuns, remindNow, storeOf, storeOfSource } from "../lifetimeBilling";
import { plusBesidePro, refundDoubleCharge, remindBeforeCharge, settleOnPro, settleOtherBilling, undoPlus, type BillingDeps } from "../lifetimeBilling.server";
import { lifetimeOpen } from "../lifetimeServer";

const NOW = new Date("2026-12-10T12:00:00Z");
const DAY = 86_400_000;
const USER = "8a6f3c1e-2b4d-4e5f-9a1b-3c5d7e9f1a2b";

const sub = (over: Partial<RcSubscription>): RcSubscription => ({
  id: "sub_1",
  store: "rc_billing",
  status: "active",
  auto_renewal_status: "will_renew",
  current_period_ends_at: NOW.getTime() + 20 * DAY,
  ends_at: null,
  changes_product: false,
  gives_access: true,
  entitlements: null,
  environment: "production",
  ownership: "purchased",
  pending_payment: false,
  ...over,
});
const gsub = (over: Partial<GoogleSub>): GoogleSub => ({ productId: "purify_plus_monthly", storeTransactionId: "GPA.1", isPro: false, paysForPro: false, renewing: true, expiresAt: "2026-12-20T09:00:00Z", ...over });

describe("the rules", () => {
  it("know the stores Purify sells through", () => {
    expect(storeOf("rc_billing")).toBe("web");
    expect(storeOf("play_store")).toBe("google");
    expect(storeOf("app_store")).toBe("apple");
    expect(storeOf("promotional")).toBeNull();
  });

  it("turn off Plus on the website and in Google Play, and leave the App Store's to the member", () => {
    const plan = planOtherBilling(
      [sub({ id: "web" }), sub({ id: "apple", store: "app_store", current_period_ends_at: Date.parse("2026-12-20T09:00:00Z") }), sub({ id: "done", auto_renewal_status: "will_not_renew" }), sub({ id: "play_v2", store: "play_store" })],
      null,
      [gsub({}), gsub({ productId: "old", renewing: false })],
    );
    expect(plan).toEqual({
      cancel: ["web"],
      cancelGoogle: [{ productId: "purify_plus_monthly", storeTransactionId: "GPA.1" }],
      remind: [{ id: "apple", store: "apple", chargeOn: "2026-12-20" }],
      keepsPro: false,
      unsure: 0,
    });
  });

  it("remind for Google Play only while it cannot be read", () => {
    expect(planOtherBilling([sub({ id: "play", store: "play_store", current_period_ends_at: Date.parse("2026-12-20T09:00:00Z") })], null, null).remind).toEqual([
      { id: "play", store: "google", chargeOn: "2026-12-20" },
    ]);
  });

  it("know that a Plus charged for its next month a day early charges again after that one; one set to become another plan is left alone (audit F-65)", () => {
    const early = { auto_renewal_status: "has_already_renewed", current_period_ends_at: Date.parse("2026-12-11T09:00:00Z"), ends_at: Date.parse("2027-01-11T09:00:00Z"), entitlements: ["plus"] };
    expect(planOtherBilling([sub({ id: "web", ...early }), sub({ id: "apple", store: "app_store", ...early })], "google")).toMatchObject({
      cancel: ["web"],
      remind: [{ id: "apple", store: "apple", chargeOn: "2027-01-11" }],
    });
    const changing = { auto_renewal_status: "will_change_product", changes_product: true, entitlements: ["plus"] };
    expect(planOtherBilling([sub({ id: "web", ...changing }), sub({ id: "apple", store: "app_store", ...changing })], "google")).toMatchObject({ cancel: [], remind: [] });
  });

  it("leave Pro alone, whether RevenueCat names it or it is in the store Pro was just paid for in", () => {
    expect(planOtherBilling([sub({ entitlements: ["pro"] })], null)).toEqual({ cancel: [], cancelGoogle: [], remind: [], keepsPro: true, unsure: 0 });
    expect(planOtherBilling([sub({})], "web")).toMatchObject({ cancel: [], keepsPro: true });
    expect(planOtherBilling([], null, [gsub({ isPro: true })]).keepsPro).toBe(true);
    expect(planOtherBilling([sub({ id: "plus", entitlements: ["plus"] }), sub({ id: "pro", entitlements: ["pro"] })], "web").cancel).toEqual(["plus"]);
    expect(["google", "apple", "stripe", "gift", "comp", "lifetime", "test", "unknown"].map(storeOfSource)).toEqual(["google", "apple", "web", null, null, null, null, null]);
  });

  it("leave on what might be a Pro they pay for: Pro runs, and RevenueCat names no plan", () => {
    const unnamed = [sub({ id: "web" }), sub({ id: "apple", store: "app_store" }), sub({ id: "other", entitlements: [] })];
    expect(planOtherBilling(unnamed, "somewhere")).toEqual({ cancel: [], cancelGoogle: [], remind: [], keepsPro: false, unsure: 3 });
    // Named Plus, it is Plus, whatever Pro runs beside it.
    expect(planOtherBilling([sub({ id: "plus", entitlements: ["plus"] })], "somewhere")).toMatchObject({ cancel: ["plus"], unsure: 0 });
  });

  it("read from the row only that Pro runs, never who pays for it, and a day ahead (never a downgrade at Pro's end)", () => {
    const soon = { pro_until: new Date(NOW.getTime() + 3_600_000).toISOString() };
    const ahead = { pro_until: "2027-01-01T00:00:00Z" };
    expect([ahead, soon, { pro_until: NOW.toISOString() }, { pro_until: null }, null].map((r) => proRuns(r, NOW))).toEqual([true, true, false, false, false]);
    expect([ahead, soon, { pro_until: NOW.toISOString() }, { pro_until: null }, null].map((r) => proAhead(r, NOW))).toEqual([true, false, false, false, false]);
    // The rule has no use for the store's name on the row: it is the one thing that misled it.
    expect(proAhead.toString() + proRuns.toString()).not.toContain("plus_source");
  });

  it("name a subscription Pro when it carries Pro, though it carries Plus too", () => {
    expect([["pro"], ["plus", "pro"], ["plus"], [], ["entl_1"], null].map((entitlements) => planOf({ entitlements }))).toEqual(["pro", "pro", "plus", null, null, null]);
  });

  it("remind once, within three days of the charge; know a payment for Plus, a renewal or a purchase", () => {
    expect(remindNow(NOW.getTime() + 2 * DAY, NOW)).toBe(true);
    expect(remindNow(NOW.getTime() + 4 * DAY, NOW)).toBe(false);
    expect(chargesForPlus("RENEWAL", false)).toBe(true);
    expect(chargesForPlus("INITIAL_PURCHASE", false)).toBe(true);
    expect(chargesForPlus("RENEWAL", true)).toBe(false);
    expect(chargesForPlus("CANCELLATION", false)).toBe(false);
  });

  it("do not open Plus for life without the key that turns website subscriptions off", () => {
    const env = { PLUS_LIFETIME_OPEN: "1", STRIPE_SECRET_KEY: "sk" };
    expect(lifetimeOpen(env)).toBe(false);
    expect(lifetimeOpen({ ...env, REVENUECAT_V2_SECRET_KEY: "k", REVENUECAT_PROJECT_ID: "p" })).toBe(true);
  });
});

describe("who pays for Pro, on RevenueCat's word alone", () => {
  const plus = sub({ id: "plus", store: "play_store", entitlements: ["plus"] });
  const pro = (over: Partial<RcSubscription> = {}) => sub({ id: "pro", entitlements: ["pro"], ...over });

  it("yes: a Pro in a paid period, a day ahead or more, in any store that takes money, set to renew or not", () => {
    for (const store of ["rc_billing", "play_store", "app_store", "mac_app_store", "stripe"]) expect(paysForPro([plus, pro({ store })], null, NOW), store).toBe("yes");
    expect(paysForPro([plus, pro({ auto_renewal_status: "will_not_renew" })], null, NOW)).toBe("yes");
    // An answer that leaves out who owns it and whether it is test money still says that it is paid for.
    expect(paysForPro([plus, pro({ environment: "unknown", ownership: "unknown" })], null, NOW)).toBe("yes");
  });

  it("no: everything they have is named, and no Pro among it is theirs to pay", () => {
    const given: Partial<RcSubscription>[] = [
      { store: "promotional" }, // granted free in RevenueCat's own dashboard
      { environment: "sandbox" }, // test money
      { ownership: "family_shared" }, // somebody else pays
      { status: "trialing" }, // a free trial, which may end unpaid
      { gives_access: false, status: "expired" },
      { current_period_ends_at: NOW.getTime() + 3_600_000 }, // Pro's last day: a store's step down to Plus
    ];
    expect(paysForPro([plus], null, NOW)).toBe("no");
    for (const over of given) expect(paysForPro([plus, pro(over)], null, NOW), JSON.stringify(over)).toBe("no");
    // One that is not theirs to pay leaves nothing open when it has no name either.
    for (const over of given.slice(0, 5)) expect(paysForPro([plus, pro({ ...over, entitlements: null })], null, NOW), JSON.stringify(over)).toBe("no");
  });

  it("not known: not read, nothing shown, or one that is unnamed or unsettled", () => {
    expect(paysForPro(null, null, NOW)).toBe("not known");
    expect(paysForPro([], null, NOW)).toBe("not known");
    const unsettled: Partial<RcSubscription>[] = [
      { entitlements: null },
      { entitlements: [] },
      { status: "in_grace_period" },
      { status: "unknown" },
      { pending_payment: true },
      { store: "amazon" },
      { current_period_ends_at: null },
    ];
    for (const over of unsettled) expect(paysForPro([plus, pro(over)], null, NOW), JSON.stringify(over)).toBe("not known");
    // One that is settled settles it, whatever stands beside it.
    expect(paysForPro([sub({ entitlements: null }), pro()], null, NOW)).toBe("yes");
  });

  it("counts the next period once it is charged for: the App Store charges up to a day before this one ends", () => {
    const soon = NOW.getTime() + 5 * 3_600_000, month = NOW.getTime() + 30 * DAY;
    const ahead = { store: "app_store", auto_renewal_status: "has_already_renewed", current_period_ends_at: soon, ends_at: month };
    expect(paysForPro([plus, pro(ahead)], null, NOW)).toBe("yes");
    // A free trial in its last hours, with the first month paid for.
    expect(paysForPro([plus, pro({ ...ahead, status: "trialing" })], null, NOW)).toBe("yes");
    // The next period is another product's: it may be the step down to the very Plus that was charged, so nothing is called a second payment.
    expect(paysForPro([plus, pro({ ...ahead, changes_product: true })], null, NOW)).toBe("not known");
    // A free trial, whatever is left of it, is paid for by its next period alone.
    const trial = { ...ahead, status: "trialing", current_period_ends_at: NOW.getTime() + 3 * DAY };
    expect(paysForPro([plus, pro(trial)], null, NOW)).toBe("yes");
    expect(paysForPro([plus, pro({ ...trial, changes_product: true })], null, NOW)).toBe("not known");
    // Until then the change is only planned, and the Pro that runs is still theirs to the end.
    expect(paysForPro([plus, pro({ changes_product: true, ends_at: NOW.getTime() + 20 * DAY })], null, NOW)).toBe("yes");
    // Not charged for: both dates are one, and Pro's last day is Pro's last day.
    expect(paysForPro([plus, pro({ store: "app_store", current_period_ends_at: soon, ends_at: soon })], null, NOW)).toBe("no");
    expect(paysForPro([plus, pro({ status: "trialing", ends_at: NOW.getTime() + 20 * DAY })], null, NOW)).toBe("no");
  });

  it("API v1 can say yes for Google Play, and never no", () => {
    expect(paysForPro(null, [gsub({ isPro: true, paysForPro: true })], NOW)).toBe("yes");
    expect(paysForPro(null, [gsub({ isPro: true })], NOW)).toBe("not known");
    expect(paysForPro(null, [], NOW)).toBe("not known");
  });
});

describe("what is left of Plus once Pro is over, on RevenueCat's word alone", () => {
  const plus = (over: Partial<RcSubscription> = {}) => sub({ id: "plus", store: "play_store", entitlements: ["plus"], ...over });
  const pro = (over: Partial<RcSubscription> = {}) => sub({ id: "pro", entitlements: ["pro"], gives_access: false, status: "expired", ...over });
  const inDays = (days: number) => NOW.getTime() + days * DAY;
  const day = (days: number) => new Date(inDays(days)).toISOString();

  it("its own last day, store and renewal, whoever pays for it and whatever ended beside it", () => {
    expect(plusLeft([pro(), plus()], NOW)).toEqual({ until: day(20), source: "google", renews: true });
    expect(plusLeft([plus({ auto_renewal_status: "will_not_renew" })], NOW)).toMatchObject({ renews: false });
    for (const [store, source] of [["rc_billing", "stripe"], ["stripe", "stripe"], ["app_store", "apple"], ["mac_app_store", "apple"], ["promotional", "comp"]]) expect(plusLeft([pro(), plus({ store })], NOW), store).toMatchObject({ source });
    expect(plusLeft([plus({ environment: "sandbox" })], NOW)).toMatchObject({ source: "test" });
    // Of two, the later, in either order; and one that is named settles it, whatever is unnamed beside it.
    const two = [plus({ store: "rc_billing", current_period_ends_at: inDays(300) }), plus()];
    for (const subs of [two, [...two].reverse(), [...two, sub({})]]) expect(plusLeft(subs, NOW)).toMatchObject({ until: day(300), source: "stripe" });
  });

  it("counts the next period once it is charged for, and not when that is another product's", () => {
    const ahead = { store: "app_store", auto_renewal_status: "has_already_renewed", current_period_ends_at: inDays(0.2), ends_at: inDays(30) };
    expect(plusLeft([plus(ahead)], NOW)).toEqual({ until: day(30), source: "apple", renews: true });
    expect(plusLeft([plus({ ...ahead, changes_product: true })], NOW)).toMatchObject({ until: day(0.2) });
  });

  it("none: all that gives them access is named, and no Plus is among it", () => {
    expect(plusLeft([pro()], NOW)).toBe("none");
    // One refunded or run out gives no access. The Pro that is over may still be shown as running, and it may carry Plus too.
    expect(plusLeft([pro(), plus({ gives_access: false, status: "expired" })], NOW)).toBe("none");
    expect(plusLeft([pro({ gives_access: true, status: "active", entitlements: ["plus", "pro"] })], NOW)).toBe("none");
  });

  it("not known: not read, nothing shown, or one that is unnamed or has no day ahead", () => {
    expect(plusLeft(null, NOW)).toBe("not known");
    expect(plusLeft([], NOW)).toBe("not known");
    for (const over of [{ entitlements: null }, { entitlements: [] }, { current_period_ends_at: null }, { current_period_ends_at: inDays(-1) }]) expect(plusLeft([pro(), plus(over)], NOW), JSON.stringify(over)).toBe("not known");
  });
});

describe("the emails", () => {
  it("thank a founder and say where Plus was turned off, or which App Store one is theirs to cancel", () => {
    const off = lifetimeThanksEmail({ foundingNumber: 7, turnedOff: ["web", "google"], remind: null, keepsPro: false, unchecked: false });
    expect(off.subject).toBe("Founding Member #7: Purify Plus is yours for life");
    expect(off.text).toContain("We have turned off your Plus subscription on the website and in Google Play");
    const apple = lifetimeThanksEmail({ foundingNumber: null, turnedOff: [], remind: { store: "apple", chargeOn: new Date("2026-12-20T12:00:00Z") }, keepsPro: false, unchecked: false });
    expect(apple.text).toContain("which only you can cancel: please cancel it there before December 20, 2026");
    expect(apple.html).toContain("https://apps.apple.com/account/subscriptions");
  });

  it("say a charge was refunded when it was, and send App Store members to Apple", () => {
    expect(lifetimeChargedEmail({ store: "google", refunded: true }).text).toContain("We have refunded it and ended that subscription");
    expect(lifetimeChargedEmail({ store: "web", refunded: false }).text).toContain("The money goes back to you, and that subscription ends.");
    const apple = lifetimeChargedEmail({ store: "apple", refunded: false }).text;
    expect(apple).toContain("reportaproblem.apple.com");
    expect(apple).not.toContain("refunded it");
    expect(lifetimeReminderEmail({ store: "apple", chargeOn: new Date("2026-12-12T12:00:00Z") }).subject).toBe("Cancel your Plus subscription before December 12, 2026");
    expect(plusOffForProEmail({ turnedOff: ["web"], apple: false }).text).toContain("We have turned off your Plus subscription on the website");
  });
});

/** A database with what these reads ask: one entitlements row, the holders of Plus for life, and an audit log with nothing in it. */
function fakeAdmin(opts: { pro_until?: string | null; holders?: string[]; absent?: boolean; unreadable?: boolean } = {}) {
  return {
    from(table: string) {
      const q = {
        select: () => q,
        eq: () => q,
        contains: () => q,
        limit: () => Promise.resolve({ data: [], error: null }),
        is: () => Promise.resolve(opts.absent ? { data: null, error: { code: "PGRST205", message: "not there" } } : { data: (opts.holders ?? []).map((user_id) => ({ user_id })), error: null }),
        maybeSingle: () => Promise.resolve(opts.unreadable ? { data: null, error: { message: "made-up failure" } } : { data: table === "entitlements" ? { pro_until: opts.pro_until ?? null } : null, error: null }),
      };
      return q;
    },
  } as never;
}

function fakes(subs: RcSubscription[] | null, google: GoogleSub[] | null = [], works = true) {
  const seen = { cancelled: [] as string[], refunded: [] as string[], sent: [] as { dedupeKey: string; kind: string; subject: string; text?: string }[], alerts: [] as { title: string; body: string }[], keys: new Set<string>() };
  const deps: Partial<BillingDeps> = {
    list: async () => subs,
    google: async () => google,
    cancel: async (id) => (seen.cancelled.push(`web:${id}`), works ? "cancelled" : "failed"),
    cancelGoogle: async (_u, tx) => (seen.cancelled.push(`google:${tx}`), works ? "cancelled" : "failed"),
    refundWeb: async (id) => (seen.refunded.push(`web:${id}`), works ? "refunded" : "failed"),
    refundGoogle: async (_u, product) => (seen.refunded.push(`google:${product}`), works ? "refunded" : "failed"),
    emailOf: async () => "reader@example.org",
    send: (async (_a: unknown, msg: { dedupeKey: string; kind: string; subject: string; text?: string }) => {
      if (seen.keys.has(msg.dedupeKey)) return { status: "duplicate" };
      seen.keys.add(msg.dedupeKey);
      seen.sent.push(msg);
      return { status: "sent" };
    }) as never,
    alert: (async (a: { title: string; body: string }) => (seen.alerts.push(a), { sent: 1 })) as never,
    log: (async () => undefined) as never,
  };
  return { seen, deps };
}

describe("Plus for life bought", () => {
  it("turns off Plus on the website and in Google Play, and thanks them, with nothing for the owner", async () => {
    const { seen, deps } = fakes([sub({ id: "web_plus" })], [gsub({ storeTransactionId: "GPA.7" })]);
    const r = await settleOtherBilling(fakeAdmin(), USER, 3, NOW, deps);
    expect(r).toMatchObject({ turnedOff: ["web", "google"], failed: 0, checked: true });
    expect(seen.cancelled).toEqual(["web:web_plus", "google:GPA.7"]);
    expect(seen.sent[0].text).toContain("on the website and in Google Play");
    expect(seen.alerts).toEqual([]);
  });

  it("names an App Store subscription, which only the member can cancel", async () => {
    const { seen, deps } = fakes([sub({ store: "app_store", current_period_ends_at: Date.parse("2026-12-20T09:00:00Z") })]);
    await settleOtherBilling(fakeAdmin(), USER, null, NOW, deps);
    expect(seen.cancelled).toEqual([]);
    expect(seen.sent[0].text).toContain("You also pay for Plus through the App Store");
  });

  it("tells the owner when RevenueCat cannot be read, or a subscription will not turn off", async () => {
    const unread = fakes(null);
    await settleOtherBilling(fakeAdmin(), USER, null, NOW, unread.deps);
    expect(unread.seen.sent[0].text).toContain("please cancel that subscription so you are not charged again");
    expect(unread.seen.alerts).toHaveLength(1);
    const stuck = fakes([sub({})], [], false);
    expect((await settleOtherBilling(fakeAdmin(), USER, null, NOW, stuck.deps)).failed).toBe(1);
    expect(stuck.seen.alerts).toHaveLength(1);
  });

  it("with Pro beside it, turns off a Plus RevenueCat names, and leaves on one that might be a Pro they pay for", async () => {
    const PRO = fakeAdmin({ pro_until: "2027-03-01T00:00:00Z" });
    const named = fakes([sub({ id: "web_plus", entitlements: ["plus"] }), sub({ id: "web_pro", entitlements: ["pro"] })]);
    expect(await settleOtherBilling(PRO, USER, null, NOW, named.deps)).toMatchObject({ turnedOff: ["web"], keepsPro: true, checked: true });
    expect(named.seen.cancelled).toEqual(["web:web_plus"]);
    // Whoever paid for that Pro, the row cannot say; nor can it when it is not read.
    for (const admin of [PRO, fakeAdmin({ unreadable: true })]) {
      const unnamed = fakes([sub({ id: "unnamed" })]);
      expect(await settleOtherBilling(admin, USER, null, NOW, unnamed.deps)).toMatchObject({ turnedOff: [], keepsPro: false, checked: false });
      expect(unnamed.seen.cancelled).toEqual([]);
      expect(unnamed.seen.sent[0].text).toContain("please cancel that subscription so you are not charged again");
      expect(unnamed.seen.alerts.map((a) => a.title)).toEqual(["Purify: a member's billing needs a look"]);
    }
  });
});

describe("Pro begun", () => {
  it("turns off the Plus it replaces, and says so once", async () => {
    const { seen, deps } = fakes([sub({ id: "web_plus", entitlements: ["plus"] }), sub({ id: "web_pro", entitlements: ["pro"] })], [gsub({})]);
    await settleOnPro(fakeAdmin(), USER, "web", "1765000000000", deps);
    expect(seen.cancelled).toEqual(["web:web_plus", "google:GPA.1"]);
    expect(seen.sent.map((m) => m.kind)).toEqual(["plus_off_for_pro"]);
    await settleOnPro(fakeAdmin(), USER, "web", "1765000000000", deps);
    expect(seen.sent).toHaveLength(1);
  });

  it("never risks Pro: a subscription RevenueCat does not name, in the store Pro was just paid for in, is kept", async () => {
    const { seen, deps } = fakes([sub({ id: "unnamed" })], []);
    await settleOnPro(fakeAdmin(), USER, "web", "5", deps);
    expect(seen.cancelled).toEqual([]);
  });

  it("writes nothing when there was no Plus to turn off", async () => {
    const { seen, deps } = fakes([], []);
    await settleOnPro(fakeAdmin(), USER, "web", "1", deps);
    expect(seen.sent).toEqual([]);
  });
});

describe("before an App Store charge", () => {
  it("reminds once, three days out, and not for a charge further off", async () => {
    const soon = sub({ id: "soon", store: "app_store", current_period_ends_at: NOW.getTime() + 2 * DAY });
    const later = sub({ id: "later", store: "app_store", current_period_ends_at: NOW.getTime() + 10 * DAY });
    const paid = sub({ id: "paid", store: "app_store", auto_renewal_status: "has_already_renewed", current_period_ends_at: NOW.getTime() + DAY / 3, ends_at: NOW.getTime() + 30 * DAY });
    const { seen, deps } = fakes([soon, later, paid]);
    const admin = fakeAdmin({ holders: [USER] });
    expect(await remindBeforeCharge(admin, NOW, deps)).toMatchObject({ ran: true, holders: 1, reminded: 1 });
    expect(await remindBeforeCharge(admin, NOW, deps)).toMatchObject({ reminded: 0 });
    expect(seen.sent.map((m) => m.kind)).toEqual(["lifetime_remind"]);
  });

  it("reads nothing until the table is there", async () => {
    const { deps } = fakes([]);
    expect(await remindBeforeCharge(fakeAdmin({ absent: true }), NOW, deps)).toEqual({ ran: false, reason: "not kept yet" });
  });
});

describe("a Plus charge that lands anyway", () => {
  it("is refunded and ended in Google Play by itself, once a charge, with nothing for the owner", async () => {
    const { seen, deps } = fakes([]);
    expect(await refundDoubleCharge(fakeAdmin(), USER, "PLAY_STORE", "purify_plus_monthly", "1765000000000", NOW, deps)).toBe("refunded");
    expect(await refundDoubleCharge(fakeAdmin(), USER, "PLAY_STORE", "purify_plus_monthly", "1765000000000", NOW, deps)).toBe("already");
    expect(seen.refunded).toEqual(["google:purify_plus_monthly", "google:purify_plus_monthly"]);
    expect(seen.sent.map((m) => m.kind)).toEqual(["lifetime_charged"]);
    expect(seen.sent[0].text).toContain("We have refunded it");
    expect(seen.alerts).toEqual([]);
  });

  it("is refunded on the website, its Pro untouched", async () => {
    const { seen, deps } = fakes([sub({ id: "web_plus" }), sub({ id: "web_pro", entitlements: ["pro"] })]);
    expect(await refundDoubleCharge(fakeAdmin(), USER, "RC_BILLING", "", "2", NOW, deps)).toBe("refunded");
    expect(seen.refunded).toEqual(["web:web_plus"]);
  });

  it("in the App Store, sends the member to Apple and tells the owner", async () => {
    const { seen, deps } = fakes([]);
    expect(await refundDoubleCharge(fakeAdmin(), USER, "APP_STORE", "plus", "3", NOW, deps)).toBe("told");
    expect(seen.sent[0].text).toContain("reportaproblem.apple.com");
    expect(seen.alerts.map((a) => a.title)).toEqual(["Purify: an App Store double charge"]);
  });

  it("tells the owner to refund by hand only when the refund did not go through", async () => {
    const { seen, deps } = fakes([], [], false);
    expect(await refundDoubleCharge(fakeAdmin(), USER, "PLAY_STORE", "purify_plus_monthly", "4", NOW, deps)).toBe("told");
    expect(seen.alerts.map((a) => a.title)).toEqual(["Purify: refund a double charge"]);
  });

  it("on the website, with Pro beside it, is refunded only where RevenueCat names it Plus; one left unnamed is for the owner's hand", async () => {
    const { seen, deps } = fakes([sub({ id: "unnamed" }), sub({ id: "web_pro", entitlements: ["pro"] })]);
    expect(await refundDoubleCharge(fakeAdmin({ pro_until: "2027-03-01T00:00:00Z" }), USER, "RC_BILLING", "", "5", NOW, deps)).toBe("told");
    expect(seen.refunded).toEqual([]);
    expect(seen.alerts.map((a) => a.title)).toEqual(["Purify: refund a double charge"]);
  });
});

describe("a free trial of Plus beside a higher plan", () => {
  it("that will not turn off by itself is for the owner's hand, and in Google Play for theirs too, before it charges", async () => {
    for (const [store, subs, google, words] of [
      ["RC_BILLING", [sub({ id: "web_plus", status: "trialing" })], [], "We will turn it off, so it will not charge you."],
      ["PLAY_STORE", [], [gsub({})], "Please cancel it in Google Play before the trial ends"],
    ] as const) {
      const { seen, deps } = fakes([...subs], [...google], false);
      await undoPlus(fakeAdmin(), USER, { store, productId: "purify_plus", key: "6", trial: true }, NOW, deps);
      expect(seen.cancelled).toHaveLength(1);
      expect(seen.refunded).toEqual([]);
      expect(seen.sent.map((m) => m.kind)).toEqual(["plus_trial_off"]);
      expect(seen.sent[0].text).toContain(words);
      expect(seen.alerts.map((a) => a.body)).toEqual([expect.stringContaining("a subscription would not turn off by itself")]);
    }
  });

  it("that RevenueCat does not list yet is for the owner to look at, once: its list can come a moment after its event", async () => {
    for (const store of ["RC_BILLING", "PLAY_STORE"]) {
      const { seen, deps } = fakes([], []);
      const trial = { store, productId: "purify_plus", key: "6", trial: true };
      await undoPlus(fakeAdmin(), USER, trial, NOW, deps);
      await undoPlus(fakeAdmin(), USER, trial, NOW, deps);
      expect(seen.sent, store).toHaveLength(1);
      expect(seen.sent[0].text, store).not.toContain("We have turned it off");
      expect(seen.alerts, store).toHaveLength(1);
      expect(seen.alerts[0].body, store).toContain("a subscription may still be on. Look there");
    }
  });
});

describe("a Plus charge with Pro beside it", () => {
  const PRO = fakeAdmin({ pro_until: "2027-03-01T00:00:00Z" });
  const charge = { store: "PLAY_STORE", productId: "purify_plus:monthly", key: "1765000000000", trial: false };
  const plus = sub({ id: "plus", store: "play_store", entitlements: ["plus"] });
  const pro = sub({ id: "pro", store: "app_store", entitlements: ["pro"] });

  it("is refunded when RevenueCat says they pay for that Pro, and is theirs when it does not", async () => {
    const both = fakes([plus, pro]);
    expect(await plusBesidePro(PRO, USER, charge, NOW, both.deps)).toBe("yes");
    expect(both.seen.refunded).toEqual(["google:purify_plus:monthly"]);
    const given = fakes([plus]);
    expect(await plusBesidePro(PRO, USER, charge, NOW, given.deps)).toBe("no");
    expect(given.seen).toMatchObject({ refunded: [], cancelled: [], sent: [], alerts: [] });
  });

  it("asks API v1 only when API v2 cannot say", async () => {
    const asked = (subs: RcSubscription[] | null, google: GoogleSub[] | null) => {
      const f = fakes(subs, google);
      let times = 0;
      return { ...f, deps: { ...f.deps, google: async () => ((times += 1), google) }, times: () => times };
    };
    const known = asked([plus], []);
    await plusBesidePro(PRO, USER, charge, NOW, known.deps);
    expect(known.times()).toBe(0);
    const silent = asked(null, [gsub({ productId: "purify_pro", isPro: true, paysForPro: true })]);
    expect(await plusBesidePro(PRO, USER, charge, NOW, silent.deps)).toBe("yes");
    expect(silent.times()).toBe(1);
    expect(silent.seen.refunded).toEqual(["google:purify_plus:monthly"]);
  });

  it("not known: nothing is refunded or ended, and he is told what to do, the App Store's way for the App Store", async () => {
    for (const [store, words] of [["PLAY_STORE", "refund the Plus there"], ["APP_STORE", "only Apple can refund the Plus"]]) {
      const { seen, deps } = fakes(null, null);
      expect(await plusBesidePro(PRO, USER, { ...charge, store }, NOW, deps)).toBe("not known");
      expect(seen).toMatchObject({ refunded: [], cancelled: [], sent: [] });
      expect(seen.alerts.map((a) => a.title)).toEqual(["Purify: a member's billing needs a look"]);
      expect(seen.alerts[0].body).toContain(words);
    }
  });

  it("only word of it, no charge: nothing is refunded, and nobody is told", async () => {
    for (const subs of [[plus, pro], [plus], null]) {
      const { seen, deps } = fakes(subs, null);
      await plusBesidePro(PRO, USER, null, NOW, deps);
      expect(seen).toMatchObject({ refunded: [], cancelled: [], sent: [], alerts: [] });
    }
  });
});

describe("the wiring", () => {
  const src = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

  it("runs at the purchase, in the store webhook before its emails, and once a day", () => {
    expect(src("app/api/shop/stripe-webhook/route.ts")).toContain("settleOtherBilling(createAdminClient(), userId, founder)");
    const rc = src("app/api/billing/revenuecat/route.ts");
    const refund = rc.indexOf("if (forLife && charge) {");
    expect(refund).toBeGreaterThan(0);
    expect(refund).toBeLessThan(rc.indexOf("if (effects.email) {"));
    // The one Plus the webhook undoes by itself is beside Plus for life. Beside Pro, RevenueCat is asked (lib/billing/__tests__/givenPro.test.ts).
    expect(rc.match(/undoPlus\(admin, appUserId, charge\)/g)).toHaveLength(1);
    expect(rc).not.toContain("refundDoubleCharge");
    expect(rc).toContain("plusBesidePro(admin, appUserId, charge)");
    expect(rc).toContain('(extra.period_type ?? "").toUpperCase() === "TRIAL"');
    expect(rc).toContain("settleOnPro(admin, appUserId,");
    expect(src("lib/ops/maintenance.ts")).toContain('every("lifetimeReminders", 20 * 3_600_000, now, () => remindBeforeCharge(admin, new Date(now)))');
  });
});
