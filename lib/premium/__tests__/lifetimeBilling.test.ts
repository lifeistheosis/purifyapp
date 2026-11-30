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

import { chargedTwice, paysForProAhead, planOtherBilling, proPaidThrough, remindNow, storeOf } from "../lifetimeBilling";
import { refundDoubleCharge, remindBeforeCharge, settleOnPro, settleOtherBilling, type BillingDeps } from "../lifetimeBilling.server";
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
  gives_access: true,
  entitlements: null,
  ...over,
});
const gsub = (over: Partial<GoogleSub>): GoogleSub => ({ productId: "purify_plus_monthly", storeTransactionId: "GPA.1", isPro: false, renewing: true, expiresAt: "2026-12-20T09:00:00Z", ...over });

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
    });
  });

  it("remind for Google Play only while it cannot be read", () => {
    expect(planOtherBilling([sub({ id: "play", store: "play_store", current_period_ends_at: Date.parse("2026-12-20T09:00:00Z") })], null, null).remind).toEqual([
      { id: "play", store: "google", chargeOn: "2026-12-20" },
    ]);
  });

  it("leave Pro alone, whether RevenueCat names it or the store does", () => {
    expect(planOtherBilling([sub({ entitlements: ["pro"] })], null)).toEqual({ cancel: [], cancelGoogle: [], remind: [], keepsPro: true });
    expect(planOtherBilling([], null, [gsub({ isPro: true })]).keepsPro).toBe(true);
    expect(planOtherBilling([sub({ id: "plus", entitlements: ["plus"] }), sub({ id: "pro", entitlements: ["pro"] })], "web").cancel).toEqual(["plus"]);
    expect(proPaidThrough({ pro_until: "2027-01-01T00:00:00Z", plus_source: "google" }, NOW)).toBe("google");
    expect(proPaidThrough({ pro_until: "2027-01-01T00:00:00Z", plus_source: "comp" }, NOW)).toBeNull();
  });

  it("take a Plus charge beside Pro for a second one only with Pro a day ahead (never a downgrade at Pro's end)", () => {
    expect(paysForProAhead({ pro_until: "2027-01-01T00:00:00Z", plus_source: "google" }, NOW)).toBe(true);
    expect(paysForProAhead({ pro_until: new Date(NOW.getTime() + 3_600_000).toISOString(), plus_source: "google" }, NOW)).toBe(false);
    expect(paysForProAhead({ pro_until: "2027-01-01T00:00:00Z", plus_source: "gift" }, NOW)).toBe(false);
  });

  it("remind once, within three days of the charge; call a Plus renewal or purchase a double charge", () => {
    expect(remindNow(NOW.getTime() + 2 * DAY, NOW)).toBe(true);
    expect(remindNow(NOW.getTime() + 4 * DAY, NOW)).toBe(false);
    expect(chargedTwice("RENEWAL", false)).toBe(true);
    expect(chargedTwice("INITIAL_PURCHASE", false)).toBe(true);
    expect(chargedTwice("RENEWAL", true)).toBe(false);
    expect(chargedTwice("CANCELLATION", false)).toBe(false);
  });

  it("do not open Plus for life without the key that turns website subscriptions off", () => {
    const env = { PLUS_LIFETIME_OPEN: "1", STRIPE_SECRET_KEY: "sk" };
    expect(lifetimeOpen(env)).toBe(false);
    expect(lifetimeOpen({ ...env, REVENUECAT_V2_SECRET_KEY: "k", REVENUECAT_PROJECT_ID: "p" })).toBe(true);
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
    expect(lifetimeChargedEmail({ store: "web", refunded: false }).text).toContain("We will refund it");
    const apple = lifetimeChargedEmail({ store: "apple", refunded: false }).text;
    expect(apple).toContain("reportaproblem.apple.com");
    expect(apple).not.toContain("refunded it");
    expect(lifetimeReminderEmail({ store: "apple", chargeOn: new Date("2026-12-12T12:00:00Z") }).subject).toBe("Cancel your Plus subscription before December 12, 2026");
    expect(plusOffForProEmail({ turnedOff: ["web"], apple: false }).text).toContain("We have turned off your Plus subscription on the website");
  });
});

/** A database with what these reads ask: one entitlements row, and the holders of Plus for life. */
function fakeAdmin(opts: { pro_until?: string | null; plus_source?: string | null; holders?: string[]; absent?: boolean } = {}) {
  return {
    from(table: string) {
      const q = {
        select: () => q,
        eq: () => q,
        is: () => Promise.resolve(opts.absent ? { data: null, error: { code: "PGRST205", message: "not there" } } : { data: (opts.holders ?? []).map((user_id) => ({ user_id })), error: null }),
        maybeSingle: () => Promise.resolve({ data: table === "entitlements" ? { pro_until: opts.pro_until ?? null, plus_source: opts.plus_source ?? "lifetime" } : null, error: null }),
      };
      return q;
    },
  } as never;
}

function fakes(subs: RcSubscription[] | null, google: GoogleSub[] | null = [], works = true) {
  const seen = { cancelled: [] as string[], refunded: [] as string[], sent: [] as { dedupeKey: string; kind: string; subject: string; text?: string }[], alerts: [] as { title: string }[], keys: new Set<string>() };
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
    alert: (async (a: { title: string }) => (seen.alerts.push(a), { sent: 1 })) as never,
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
});

describe("Pro begun", () => {
  it("turns off the Plus it replaces, and says so once", async () => {
    const { seen, deps } = fakes([sub({ id: "web_plus", entitlements: ["plus"] }), sub({ id: "web_pro", entitlements: ["pro"] })], [gsub({})]);
    await settleOnPro(fakeAdmin({ pro_until: "2027-01-10T00:00:00Z", plus_source: "stripe" }), USER, "1765000000000", NOW, deps);
    expect(seen.cancelled).toEqual(["web:web_plus", "google:GPA.1"]);
    expect(seen.sent.map((m) => m.kind)).toEqual(["plus_off_for_pro"]);
    await settleOnPro(fakeAdmin(), USER, "1765000000000", NOW, deps);
    expect(seen.sent).toHaveLength(1);
  });

  it("never risks Pro: a subscription RevenueCat does not name, in the store Pro is paid through, is kept", async () => {
    const { seen, deps } = fakes([sub({ id: "unnamed" })], []);
    await settleOnPro(fakeAdmin({ pro_until: "2027-01-10T00:00:00Z", plus_source: "stripe" }), USER, "5", NOW, deps);
    expect(seen.cancelled).toEqual([]);
  });

  it("writes nothing when there was no Plus to turn off", async () => {
    const { seen, deps } = fakes([], []);
    await settleOnPro(fakeAdmin(), USER, "1", NOW, deps);
    expect(seen.sent).toEqual([]);
  });
});

describe("before an App Store charge", () => {
  it("reminds once, three days out, and not for a charge further off", async () => {
    const soon = sub({ id: "soon", store: "app_store", current_period_ends_at: NOW.getTime() + 2 * DAY });
    const later = sub({ id: "later", store: "app_store", current_period_ends_at: NOW.getTime() + 10 * DAY });
    const { seen, deps } = fakes([soon, later]);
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
});

describe("the wiring", () => {
  const src = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

  it("runs at the purchase, in the store webhook before its emails, and once a day", () => {
    expect(src("app/api/shop/stripe-webhook/route.ts")).toContain("settleOtherBilling(createAdminClient(), userId, founder)");
    const rc = src("app/api/billing/revenuecat/route.ts");
    const refund = rc.indexOf("if (higher && chargedTwice(type, isPro)) {");
    expect(refund).toBeGreaterThan(0);
    expect(refund).toBeLessThan(rc.indexOf("if (effects.email) {"));
    expect(rc).toContain("refundDoubleCharge(admin, appUserId,");
    expect(rc).toContain('(extra.period_type ?? "").toUpperCase() !== "TRIAL"');
    expect(rc).toContain("settleOnPro(admin, appUserId,");
    expect(src("lib/ops/maintenance.ts")).toContain('every("lifetimeReminders", 20 * 3_600_000, now, () => remindBeforeCharge(admin, new Date(now)))');
  });
});
