// What RevenueCat says a member pays for, as it is read (lib/billing/revenuecatV2.ts, lib/billing/revenuecatGoogle.ts).
// A refund rests on these two answers, so an answer that cannot be read is never taken for "nothing", and a Pro is
// called paid for only when RevenueCat says so. The answers are made up in the shape of its API reference.

import { describe, expect, it } from "vitest";

import { googleSubscriptions } from "../revenuecatGoogle";
import { listSubscriptions } from "../revenuecatV2";

const NOW = new Date("2027-01-05T09:00:00Z");
const ENV = { REVENUECAT_V1_SECRET_KEY: "made-up", REVENUECAT_V2_SECRET_KEY: "made-up", REVENUECAT_PROJECT_ID: "made-up" };
const answers = (body: unknown, status = 200) => (async () => new Response(JSON.stringify(body), { status })) as typeof fetch;

describe("API v2, every store", () => {
  const item = {
    object: "subscription", id: "sub_1", store: "rc_billing", status: "active", auto_renewal_status: "will_renew", current_period_ends_at: 1_800_000_000_000, gives_access: true,
    entitlements: { object: "list", items: [{ object: "entitlement", id: "entl_1", lookup_key: "pro" }] }, environment: "production", ownership: "purchased", pending_payment: false,
  };
  const list = (body: unknown, status?: number) => listSubscriptions("someone", answers(body, status), ENV);

  it("keeps the plan's name, and whether it is test money, shared, or not yet paid", async () => {
    expect(await list({ items: [item] })).toMatchObject([{ id: "sub_1", entitlements: ["pro"], environment: "production", ownership: "purchased", pending_payment: false }]);
    expect(await list({ items: [{ ...item, environment: "sandbox", ownership: "family_shared", pending_payment: true }] })).toMatchObject([{ environment: "sandbox", ownership: "family_shared", pending_payment: true }]);
  });

  it("asks for everything a member has, with no filter: a list that leaves some out would call a Pro they pay for given", async () => {
    const asked: string[] = [];
    await listSubscriptions("a/member", (async (url: string) => (asked.push(url), Response.json({ items: [] }))) as unknown as typeof fetch, ENV);
    expect(asked).toEqual(["https://api.revenuecat.com/v2/projects/made-up/customers/a%2Fmember/subscriptions?limit=100"]);
  });

  it("keeps the end of a period that is charged for already, and whether that period is another product's", async () => {
    expect(await list({ items: [item] })).toMatchObject([{ current_period_ends_at: 1_800_000_000_000, ends_at: null, changes_product: false }]);
    // As the App Store has it up to a day before the end: the next month is paid. What changes with it is named, and only that.
    const ahead = { ...item, auto_renewal_status: "has_already_renewed", ends_at: 1_802_592_000_000 };
    expect(await list({ items: [{ ...ahead, pending_changes: null }] })).toMatchObject([{ ends_at: 1_802_592_000_000, changes_product: false }]);
    expect(await list({ items: [{ ...ahead, pending_changes: { auto_renewal_status: "will_renew" } }] })).toMatchObject([{ changes_product: false }]);
    expect(await list({ items: [{ ...ahead, pending_changes: { product: { object: "product", id: "prod_1", store_identifier: "purify_plus" } } }] })).toMatchObject([{ changes_product: true }]);
  });

  it("says what is missing, rather than guess it", async () => {
    const bare = { id: "sub_1", store: "rc_billing", gives_access: true };
    expect(await list({ items: [bare] })).toEqual([
      { id: "sub_1", store: "rc_billing", status: "unknown", auto_renewal_status: "unknown", current_period_ends_at: null, ends_at: null, changes_product: false, gives_access: true, entitlements: null, environment: "unknown", ownership: "unknown", pending_payment: false },
    ]);
  });

  it("an answer without its list, an error, or no answer is not read; a member it has never seen has nothing", async () => {
    expect(await list({})).toBeNull();
    expect(await list({ items: [item] }, 500)).toBeNull();
    expect(await listSubscriptions("someone", (async () => { throw new TypeError("fetch failed"); }) as typeof fetch, ENV)).toBeNull();
    expect(await listSubscriptions("someone", answers({ items: [item] }), {})).toBeNull();
    expect(await list({ code: 7259 }, 404)).toEqual([]);
  });
});

describe("API v1, Google Play", () => {
  const sub = (over: Record<string, unknown> = {}) => ({
    store: "play_store", expires_date: "2027-02-05T09:00:00Z", period_type: "normal", is_sandbox: false, ownership_type: "PURCHASED",
    unsubscribe_detected_at: null, refunded_at: null, billing_issues_detected_at: null, store_transaction_id: "GPA.1", ...over,
  });
  const read = (subscriptions: Record<string, unknown>, pro?: string) =>
    googleSubscriptions("someone", NOW, answers({ subscriber: { subscriptions, entitlements: pro ? { pro: { product_identifier: pro } } : {} } }), ENV);

  it("they pay for a Pro its entitlement names, in a paid period that runs a day ahead or more", async () => {
    expect(await read({ purify_pro: sub(), purify_plus: sub({ store_transaction_id: "GPA.2" }) }, "purify_pro")).toMatchObject([
      { productId: "purify_pro", isPro: true, paysForPro: true, renewing: true },
      { productId: "purify_plus", isPro: false, paysForPro: false, renewing: true },
    ]);
    // Renewal turned off, the period is paid for all the same.
    expect(await read({ purify_pro: sub({ unsubscribe_detected_at: "2027-01-02T00:00:00Z" }) }, "purify_pro")).toMatchObject([{ paysForPro: true, renewing: false }]);
  });

  it("and not one that is free, shared, test money, unpaid, given back, over, or known by its name alone", async () => {
    const not: Record<string, unknown>[] = [
      { period_type: "trial" },
      { period_type: "promotional" },
      { period_type: undefined },
      { is_sandbox: true },
      { ownership_type: "FAMILY_SHARED" },
      { billing_issues_detected_at: "2027-01-04T00:00:00Z" },
      { refunded_at: "2027-01-04T00:00:00Z" },
      { expires_date: "2027-01-05T12:00:00Z" },
      { expires_date: "2027-01-01T00:00:00Z" },
      { expires_date: null },
    ];
    for (const over of not) expect((await read({ purify_pro: sub(over) }, "purify_pro"))?.[0].paysForPro, JSON.stringify(over)).toBe(false);
    expect(await read({ purify_pro: sub() })).toMatchObject([{ isPro: true, paysForPro: false }]);
  });

  it("a Pro granted free in RevenueCat's dashboard does not make a Pro they pay for look like Plus", async () => {
    // Read as Plus, it would be turned off for them the next time a higher plan began.
    expect(await read({ purify_pro: sub(), rc_promo_pro_yearly: sub({ store: "promotional", period_type: "promotional" }) }, "rc_promo_pro_yearly")).toMatchObject([
      { productId: "purify_pro", isPro: true, paysForPro: false, renewing: true },
    ]);
  });
});
