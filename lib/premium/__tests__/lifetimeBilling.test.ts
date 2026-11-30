// Plus for life: nobody pays twice (his word, 2026-11-30: "lets fix the double
// billing"). Each rule, and the three moments with RevenueCat, the email and
// the owner's phone faked: the purchase, the reminder before a store's charge,
// and a charge that lands anyway.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import type { RcSubscription } from "@/lib/billing/revenuecatV2";
import { lifetimeChargedEmail, lifetimeReminderEmail, lifetimeThanksEmail } from "@/lib/email/templates/account";

import { chargedTwice, planOtherBilling, proPaidThrough, remindNow, storeOf } from "../lifetimeBilling";
import { chargedAnyway, remindBeforeCharge, settleOtherBilling, type BillingDeps } from "../lifetimeBilling.server";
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

describe("the rules", () => {
  it("know the stores Purify sells through", () => {
    expect(storeOf("rc_billing")).toBe("web");
    expect(storeOf("play_store")).toBe("google");
    expect(storeOf("app_store")).toBe("apple");
    expect(storeOf("promotional")).toBeNull();
  });

  it("turn a website Plus subscription off, and name a store's with the day it would charge", () => {
    const plan = planOtherBilling(
      [sub({ id: "web" }), sub({ id: "play", store: "play_store", current_period_ends_at: Date.parse("2026-12-20T09:00:00Z") }), sub({ id: "done", auto_renewal_status: "will_not_renew" }), sub({ id: "old", status: "expired" })],
      null,
    );
    expect(plan).toEqual({ cancel: ["web"], remind: [{ id: "play", store: "google", chargeOn: "2026-12-20" }], keepsPro: false });
  });

  it("leave Pro alone: it is not Plus for life, whether RevenueCat names it or the store does", () => {
    expect(planOtherBilling([sub({ entitlements: ["pro"] })], null)).toEqual({ cancel: [], remind: [], keepsPro: true });
    expect(planOtherBilling([sub({ store: "play_store" })], "google")).toEqual({ cancel: [], remind: [], keepsPro: true });
    // A Plus subscription beside a Pro one RevenueCat names is still turned off.
    expect(planOtherBilling([sub({ id: "plus", entitlements: ["plus"] }), sub({ id: "pro", entitlements: ["pro"] })], "web").cancel).toEqual(["plus"]);
    expect(proPaidThrough({ pro_until: "2027-01-01T00:00:00Z", plus_source: "google" }, NOW)).toBe("google");
    expect(proPaidThrough({ pro_until: "2026-12-01T00:00:00Z", plus_source: "google" }, NOW)).toBeNull();
    expect(proPaidThrough({ pro_until: "2027-01-01T00:00:00Z", plus_source: "comp" }, NOW)).toBeNull();
  });

  it("remind once, within three days of the charge", () => {
    expect(remindNow(NOW.getTime() + 2 * DAY, NOW)).toBe(true);
    expect(remindNow(NOW.getTime() + 4 * DAY, NOW)).toBe(false);
    expect(remindNow(NOW.getTime() - DAY, NOW)).toBe(false);
    expect(remindNow(null, NOW)).toBe(false);
  });

  it("call a Plus renewal or purchase a double charge, never Pro or a cancellation", () => {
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
  it("thank a founder, and say what happens to each subscription", () => {
    const web = lifetimeThanksEmail({ foundingNumber: 7, turnedOff: true, remind: null, keepsPro: false, unchecked: false });
    expect(web.subject).toBe("Founding Member #7: Purify Plus is yours for life");
    expect(web.text).toContain("We have turned off your Plus subscription on the website");
    const play = lifetimeThanksEmail({ foundingNumber: null, turnedOff: false, remind: { store: "google", chargeOn: new Date("2026-12-20T12:00:00Z") }, keepsPro: false, unchecked: false });
    expect(play.text).toContain("Only you can cancel that one, so please cancel it there before December 20, 2026");
    expect(play.html).toContain("https://play.google.com/store/account/subscriptions");
  });

  it("promise a refund only where Purify can give one", () => {
    expect(lifetimeChargedEmail({ store: "google", turnedOff: false }).text).toContain("We will refund this charge");
    expect(lifetimeChargedEmail({ store: "web", turnedOff: true }).text).toContain("We will refund this charge");
    const apple = lifetimeChargedEmail({ store: "apple", turnedOff: false }).text;
    expect(apple).toContain("reportaproblem.apple.com");
    expect(apple).not.toContain("We will refund");
    expect(lifetimeReminderEmail({ store: "apple", chargeOn: new Date("2026-12-12T12:00:00Z") }).subject).toBe("Cancel your Plus subscription before December 12, 2026");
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

function fakes(subs: RcSubscription[] | null, cancelWorks = true) {
  const seen = { cancelled: [] as string[], sent: [] as { dedupeKey: string; kind: string; subject: string; text?: string }[], alerts: [] as { title: string }[], keys: new Set<string>() };
  const deps: Partial<BillingDeps> = {
    list: async () => subs,
    cancel: async (id) => {
      seen.cancelled.push(id);
      return cancelWorks ? "cancelled" : "failed";
    },
    emailOf: async () => "reader@example.org",
    send: (async (_a: unknown, msg: { dedupeKey: string; kind: string; subject: string; text?: string }) => {
      if (seen.keys.has(msg.dedupeKey)) return { status: "duplicate" };
      seen.keys.add(msg.dedupeKey);
      seen.sent.push(msg);
      return { status: "sent" };
    }) as never,
    alert: (async (a: { title: string }) => {
      seen.alerts.push(a);
      return { sent: 1 };
    }) as never,
    log: (async () => undefined) as never,
  };
  return { seen, deps };
}

describe("at the purchase", () => {
  it("turns the website subscription off and thanks them, with nothing for the owner to do", async () => {
    const { seen, deps } = fakes([sub({ id: "web_plus" })]);
    expect(await settleOtherBilling(fakeAdmin(), USER, 3, NOW, deps)).toEqual({ turnedOff: 1, failed: 0, reminded: 0, checked: true });
    expect(seen.cancelled).toEqual(["web_plus"]);
    expect(seen.sent.map((m) => [m.kind, m.dedupeKey])).toEqual([["lifetime_thanks", `lifetime_thanks:${USER}`]]);
    expect(seen.sent[0].text).toContain("We have turned off your Plus subscription on the website");
    expect(seen.alerts).toEqual([]);
  });

  it("names a Google Play subscription, which only the member can cancel", async () => {
    const { seen, deps } = fakes([sub({ store: "play_store", current_period_ends_at: Date.parse("2026-12-20T09:00:00Z") })]);
    await settleOtherBilling(fakeAdmin(), USER, null, NOW, deps);
    expect(seen.cancelled).toEqual([]);
    expect(seen.sent[0].text).toContain("You also pay for Plus through Google Play");
  });

  it("tells the owner when RevenueCat cannot be read, or a website subscription will not turn off", async () => {
    const unread = fakes(null);
    await settleOtherBilling(fakeAdmin(), USER, null, NOW, unread.deps);
    expect(unread.seen.sent[0].text).toContain("please cancel that subscription so you are not charged again");
    expect(unread.seen.alerts.map((a) => a.title)).toEqual(["Purify: a Plus for life buyer's billing needs a look"]);
    const stuck = fakes([sub({})], false);
    expect((await settleOtherBilling(fakeAdmin(), USER, null, NOW, stuck.deps)).failed).toBe(1);
    expect(stuck.seen.alerts).toHaveLength(1);
  });
});

describe("before a store's charge", () => {
  it("reminds once, three days out, and not for a charge further off", async () => {
    const soon = sub({ id: "soon", store: "app_store", current_period_ends_at: NOW.getTime() + 2 * DAY });
    const later = sub({ id: "later", store: "play_store", current_period_ends_at: NOW.getTime() + 10 * DAY });
    const { seen, deps } = fakes([soon, later]);
    const admin = fakeAdmin({ holders: [USER] });
    expect(await remindBeforeCharge(admin, NOW, deps)).toMatchObject({ ran: true, holders: 1, reminded: 1 });
    expect(await remindBeforeCharge(admin, NOW, deps)).toMatchObject({ reminded: 0 });
    expect(seen.sent.map((m) => m.kind)).toEqual(["lifetime_remind"]);
    expect(seen.sent[0].subject).toContain("Cancel your Plus subscription before");
  });

  it("reads nothing until the table is there", async () => {
    const { deps } = fakes([]);
    expect(await remindBeforeCharge(fakeAdmin({ absent: true }), NOW, deps)).toEqual({ ran: false, reason: "not kept yet" });
  });
});

describe("a charge that lands anyway", () => {
  it("tells the member it will be refunded, and the owner to refund it, once a charge", async () => {
    const { seen, deps } = fakes([]);
    expect(await chargedAnyway(fakeAdmin(), USER, "PLAY_STORE", "1765000000000", NOW, deps)).toBe("told");
    expect(await chargedAnyway(fakeAdmin(), USER, "PLAY_STORE", "1765000000000", NOW, deps)).toBe("already");
    expect(seen.sent.map((m) => m.kind)).toEqual(["lifetime_charged"]);
    expect(seen.alerts.map((a) => a.title)).toEqual(["Purify: refund a double charge"]);
  });

  it("turns a website subscription off at once", async () => {
    const { seen, deps } = fakes([sub({ id: "web_again" })]);
    await chargedAnyway(fakeAdmin(), USER, "RC_BILLING", "1765000000001", NOW, deps);
    expect(seen.cancelled).toEqual(["web_again"]);
    expect(seen.sent[0].text).toContain("We have turned the subscription off");
  });
});

describe("the wiring", () => {
  const src = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

  it("runs at the purchase, in the store webhook before its emails, and once a day", () => {
    expect(src("app/api/shop/stripe-webhook/route.ts")).toContain("settleOtherBilling(createAdminClient(), userId, founder)");
    const rc = src("app/api/billing/revenuecat/route.ts");
    const held = rc.indexOf("if (await ownLifetime(admin, appUserId)) {");
    expect(held).toBeGreaterThan(0);
    expect(held).toBeLessThan(rc.indexOf("if (effects.email) {"));
    expect(rc).toContain("chargedTwice(type, isPro)");
    expect(src("lib/ops/maintenance.ts")).toContain('every("lifetimeReminders", 20 * 3_600_000, now, () => remindBeforeCharge(admin, new Date(now)))');
  });
});
