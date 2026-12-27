// A given Pro beside a paid Plus (F-58, found on 2026-12-27).
//
// A member pays for Plus, and is given Pro, as a gift or a comp. Their row then says that Pro runs, and each renewal of
// their own Plus writes the store's name beside it. "Nobody pays twice" read the two together as a Pro they pay for in
// that store: at the second renewal their own payment was refunded, their subscription ended, and they were written to.
//
// The real routes are driven here, month after month: the gift is claimed at /api/gifts/claim, the comp is made at
// /api/admin/subscriptions/comp, and every store event comes in at the webhook. Around them stand a small database kept
// in memory and a RevenueCat that remembers what each member truly pays for, and answers in the shape of its own API
// reference. Every member is made up, and nothing leaves this machine.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

type Row = Record<string, unknown>;
type Sub = { id: string; store: "rc_billing" | "play_store" | "app_store"; plan: "plus" | "pro"; product: string; ends: number; renews: boolean; refunded: boolean };
type Mode = "answers" | "cannot be reached" | "never answers in time" | "answers with an error" | "answers without entitlements";

const USER = "8a6f3c1e-2b4d-4e5f-9a1b-3c5d7e9f1a2b";
const EMAIL = "reader@example.com";
const SECRET = "a-secret-for-this-test-alone";
const DAY = 86_400_000;

const world = vi.hoisted(() => ({
  tables: {} as Record<string, Record<string, unknown>[]>,
  /** Tables that answer every read with an error. */
  unreadable: new Set<string>(),
  after: [] as (() => unknown)[],
  mail: [] as { subject: string; text?: string }[],
  owner: [] as { title: string; body: string }[],
}));
const revenuecat = { mode: "answers" as Mode, subs: [] as Sub[], heard: 0, did: [] as string[] };

/** One question to the database, as supabase-js asks it: filters, then a read or a write. */
class Query implements PromiseLike<{ data: unknown; error: { code?: string; message: string } | null }> {
  private where: ((r: Row) => boolean)[] = [];
  private write: ((rows: Row[]) => Row[] | { code: string; message: string }) | null = null;
  constructor(private name: string) {}
  select() { return this; }
  order() { return this; }
  limit() { return this; }
  eq(col: string, v: unknown) { this.where.push((r) => r[col] === v); return this; }
  is(col: string, v: unknown) { this.where.push((r) => (r[col] ?? null) === v); return this; }
  in(col: string, vs: unknown[]) { this.where.push((r) => vs.includes(r[col])); return this; }
  contains(col: string, part: Row) { this.where.push((r) => Object.entries(part).every(([k, v]) => (r[col] as Row | undefined)?.[k] === v)); return this; }
  private hits = (rows: Row[]) => rows.filter((r) => this.where.every((ok) => ok(r)));
  insert(row: Row) {
    this.write = (rows) => {
      if (row.dedupe_key !== undefined && rows.some((r) => r.dedupe_key === row.dedupe_key)) return { code: "23505", message: "duplicate key" };
      rows.push({ ...row });
      return [row];
    };
    return this;
  }
  update(patch: Row) { this.write = (rows) => this.hits(rows).map((r) => Object.assign(r, patch)); return this; }
  upsert(row: Row, opts: { onConflict: string; ignoreDuplicates?: boolean }) {
    this.write = (rows) => {
      const was = rows.find((r) => r[opts.onConflict] === row[opts.onConflict]);
      if (!was) rows.push({ ...row });
      else if (!opts.ignoreDuplicates) Object.assign(was, row);
      return [row];
    };
    return this;
  }
  private run() {
    const rows = (world.tables[this.name] ??= []);
    if (this.write) {
      const done = this.write(rows);
      return Array.isArray(done) ? { data: done as unknown, error: null } : { data: null, error: done };
    }
    if (world.unreadable.has(this.name)) return { data: null, error: { message: "made-up failure" } };
    return { data: this.hits(rows).map((r) => ({ ...r })) as unknown, error: null };
  }
  async maybeSingle() { const { data, error } = this.run(); return { data: (data as Row[] | null)?.[0] ?? null, error }; }
  then<A, B>(yes?: ((v: { data: unknown; error: { code?: string; message: string } | null }) => A | PromiseLike<A>) | null, no?: ((e: unknown) => B | PromiseLike<B>) | null) {
    return Promise.resolve(this.run()).then(yes, no);
  }
}

const database = {
  from: (name: string) => new Query(name),
  rpc: (name: string, args: Row) => {
    if (name === "upsert_entitlement") {
      const { p_user_id: user_id, p_is_supporter: is_supporter, p_plus_until: plus_until, p_plus_source: plus_source, p_pro_until: pro_until } = args;
      return new Query("entitlements").upsert({ user_id, is_supporter, plus_until, plus_source, pro_until }, { onConflict: "user_id" });
    }
    if (name === "claim_gift") return new Query("gifts").eq("id", args.p_gift_id).eq("user_id", args.p_user_id).is("claimed_at", null).update({ claimed_at: new Date().toISOString() });
    return Promise.resolve({ data: null, error: null });
  },
  auth: {
    admin: {
      getUserById: async (id: string) => ({ data: { user: { id, email: EMAIL } }, error: null }),
      listUsers: async () => ({ data: { users: [{ id: USER, email: EMAIL, user_metadata: {} }] }, error: null }),
    },
  },
};

vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: () => database }));
vi.mock("@/lib/supabase/server", () => ({ createClientFromRequest: async () => ({ auth: { getUser: async () => ({ data: { user: { id: USER, email: EMAIL } } }) } }) }));
vi.mock("@/lib/admin/access", () => ({ adminEmails: () => [], getAdminUser: async () => ({ id: "owner", email: "owner@example.com" }) }));
vi.mock("@/lib/admin/ownerAlert", () => ({ notifyOwner: async (a: { title: string; body: string }) => (world.owner.push(a), { sent: 1, failed: 0, noRecipients: false }) }));
vi.mock("@/lib/email/send", async (original) => ({ ...(await original<object>()), sendEmail: async (m: { subject: string; text?: string }) => (world.mail.push(m), { ok: true }) }));
vi.mock("next/server", async (original) => ({ ...(await original<object>()), after: (job: () => unknown) => void world.after.push(job) }));

const { POST: webhook } = await import("@/app/api/billing/revenuecat/route");
const { POST: claim } = await import("@/app/api/gifts/claim/route");
const { POST: comp } = await import("@/app/api/admin/subscriptions/comp/route");

/** RevenueCat, made up: API v2 (docs/api-v2/subscription) and API v1 (docs/api-v1/transactions). */
async function rcFetch(input: unknown, init?: RequestInit): Promise<Response> {
  const url = new URL(String(input));
  if (url.hostname !== "api.revenuecat.com") throw new Error(`nothing leaves this machine: ${url.hostname}`);
  revenuecat.heard += 1;
  if (revenuecat.mode === "cannot be reached") throw new TypeError("fetch failed");
  if (revenuecat.mode === "never answers in time") return new Promise((_, no) => init?.signal?.addEventListener("abort", () => no(init.signal?.reason)));
  if (revenuecat.mode === "answers with an error") return Response.json({ code: 7000 }, { status: 503 });
  const live = (s: Sub) => s.ends > Date.now() && !s.refunded;
  const end = (s: Sub | undefined, how: string) => {
    if (!s) return Response.json({ code: 7259 }, { status: 404 });
    revenuecat.did.push(`${how} ${s.id}`);
    s.renews = false;
    if (how !== "cancel") s.refunded = true;
    return Response.json({});
  };
  const [, version, ...path] = url.pathname.split("/").map(decodeURIComponent);
  if (version === "v2" && init?.method === "POST") return end(revenuecat.subs.find((s) => s.id === path[3]), path[5]);
  if (version === "v2") {
    const items = revenuecat.subs.map((s) => ({
      object: "subscription", id: s.id, customer_id: USER, store: s.store, environment: "production", ownership: "purchased", pending_payment: false,
      status: live(s) ? "active" : "expired", gives_access: live(s), auto_renewal_status: s.renews && live(s) ? "will_renew" : "will_not_renew", current_period_ends_at: s.ends,
      ...(revenuecat.mode === "answers without entitlements" ? {} : { entitlements: { object: "list", items: [{ object: "entitlement", id: `entl_${s.plan}`, lookup_key: s.plan }] } }),
    }));
    return Response.json({ object: "list", items, next_page: null });
  }
  const google = revenuecat.subs.filter((s) => s.store === "play_store");
  if (init?.method === "POST") return end(google.find((s) => [s.id, s.product, s.product.split(":")[0]].includes(path[3])), path[4]);
  const pro = revenuecat.mode === "answers without entitlements" ? undefined : revenuecat.subs.find((s) => s.plan === "pro" && live(s));
  return Response.json({
    subscriber: {
      entitlements: pro ? { pro: { product_identifier: pro.product.split(":")[0], expires_date: new Date(pro.ends).toISOString() } } : {},
      subscriptions: Object.fromEntries(revenuecat.subs.map((s) => [s.product.split(":")[0], {
        store: s.store, expires_date: new Date(s.ends).toISOString(), period_type: "normal", is_sandbox: false, ownership_type: "PURCHASED",
        unsubscribe_detected_at: s.renews ? null : new Date().toISOString(), refunded_at: s.refunded ? new Date().toISOString() : null, billing_issues_detected_at: null, store_transaction_id: s.id,
      }])),
    },
  });
}

type Shop = { name: string; event: string; api: Sub["store"]; word: string; refund: string | null };
const WEB: Shop = { name: "the website", event: "RC_BILLING", api: "rc_billing", word: "stripe", refund: "refund" };
const GOOGLE: Shop = { name: "Google Play", event: "PLAY_STORE", api: "play_store", word: "google", refund: "revoke" };
const APPLE: Shop = { name: "the App Store", event: "APP_STORE", api: "app_store", word: "apple", refund: null };
const SHOPS = [WEB, GOOGLE, APPLE];

const row = () => world.tables.entitlements?.[0] as { plus_source: string; plus_until: string; pro_until: string | null } | undefined;
const subjects = () => world.mail.map((m) => m.subject);
const json = (path: string, body: Row, headers: Record<string, string> = {}) =>
  new Request(`https://purifyapp.net${path}`, { method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body) });

/** One event, sent as RevenueCat sends it. It has its answer before anything is asked of it. */
async function deliver(event: Row) {
  const heard = revenuecat.heard;
  const res = await webhook(json("/api/billing/revenuecat", { event }, { authorization: SECRET }) as never);
  expect(revenuecat.heard, "RevenueCat was kept waiting").toBe(heard);
  while (world.after.length) await world.after.shift()?.();
  await new Promise((r) => setTimeout(r, 0));
  return res;
}

/** The store takes a payment for a month, or fails to: its own memory first, then the event. */
async function store(type: "INITIAL_PURCHASE" | "RENEWAL" | "BILLING_ISSUE", plan: "plus" | "pro", shop: Shop, more: Row = {}) {
  const now = Date.now();
  const product = `purify_${plan}:monthly`;
  let sub = revenuecat.subs.find((s) => s.plan === plan && s.store === shop.api);
  if (!sub) revenuecat.subs.push((sub = { id: `${shop.api}_${plan}`, store: shop.api, plan, product, ends: 0, renews: true, refunded: false }));
  if (type !== "BILLING_ISSUE") Object.assign(sub, { ends: now + 30 * DAY, renews: true, refunded: false });
  const event = {
    type, id: `${type}-${plan}-${now}`, app_user_id: USER, store: shop.event, environment: "PRODUCTION", product_id: product, entitlement_ids: [plan],
    period_type: "NORMAL", purchased_at_ms: now, event_timestamp_ms: now, expiration_at_ms: sub.ends, ...more,
  };
  expect((await deliver(event)).status).toBe(200);
  return event;
}
/** Thirty days on, less an hour: a store renews a plan just before it ends. */
const nextMonth = () => vi.setSystemTime(Date.now() + 30 * DAY - 3_600_000);
/** What has been said and done so far is let go of, so that what comes next stands alone. */
const forget = () => { world.mail.length = 0; world.owner.length = 0; revenuecat.did.length = 0; };

const GIFT = "11111111-1111-4111-8111-111111111111";
const GIVEN: Record<string, () => Promise<unknown>> = {
  "a gift": async () => {
    (world.tables.gifts ??= []).push({ id: GIFT, user_id: USER, tier: "pro", days: 365, message: null, claimed_at: null });
    expect((await claim(json("/api/gifts/claim", { giftId: GIFT }))).status).toBe(200);
    expect(row()?.plus_source).toBe("gift");
  },
  "a comp": async () => {
    expect((await comp(json("/api/admin/subscriptions/comp", { email: EMAIL, tier: "pro", days: 365 }))).status).toBe(200);
    expect(row()?.plus_source).toBe("comp");
  },
};
const EVERY = SHOPS.flatMap((shop) => Object.keys(GIVEN).map((given) => ({ shop, where: shop.name, given })));
const SILENCE: Mode[] = ["cannot be reached", "never answers in time", "answers with an error", "answers without entitlements"];

const { fetch: realFetch } = globalThis;
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(Date.parse("2027-01-05T09:00:00Z"));
  Object.assign(process.env, { REVENUECAT_WEBHOOK_SECRET: SECRET, REVENUECAT_V1_SECRET_KEY: "made-up", REVENUECAT_V2_SECRET_KEY: "made-up", REVENUECAT_PROJECT_ID: "made-up" });
  world.tables = {};
  world.unreadable.clear();
  world.after.length = 0;
  Object.assign(revenuecat, { mode: "answers", subs: [], heard: 0 });
  forget();
  globalThis.fetch = rcFetch as typeof fetch;
  // The eight seconds a question waits, made short.
  vi.spyOn(AbortSignal, "timeout").mockImplementation(() => {
    const c = new AbortController();
    setTimeout(() => c.abort(new DOMException("too slow", "TimeoutError")), 5);
    return c.signal;
  });
  vi.spyOn(console, "log").mockImplementation(() => undefined);
  vi.spyOn(console, "info").mockImplementation(() => undefined);
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  globalThis.fetch = realFetch;
  for (const k of ["REVENUECAT_WEBHOOK_SECRET", "REVENUECAT_V1_SECRET_KEY", "REVENUECAT_V2_SECRET_KEY", "REVENUECAT_PROJECT_ID"]) delete process.env[k];
});

describe("Pro given to a member who pays for Plus", () => {
  it.each(EVERY)("$where, $given: three renewals, and nothing of theirs is refunded, ended or written about", async ({ shop, given }) => {
    await store("INITIAL_PURCHASE", "plus", shop);
    await GIVEN[given]();
    const pro = row()?.pro_until;
    forget();
    for (const renewal of [1, 2, 3]) {
      nextMonth();
      await store("RENEWAL", "plus", shop);
      expect({ renewal, didToTheirPlus: revenuecat.did, wroteToThem: subjects(), toldTheOwner: world.owner }).toEqual({ renewal, didToTheirPlus: [], wroteToThem: [], toldTheOwner: [] });
      // Both stand: the Plus they paid for to its own day, and the Pro they were given to its own.
      expect(row()).toMatchObject({ plus_source: shop.word, plus_until: new Date(Date.now() + 30 * DAY).toISOString(), pro_until: pro });
    }
    expect(revenuecat.subs).toMatchObject([{ plan: "plus", renews: true, refunded: false }]);
  });

  it.each(EVERY)("$where, $given: when their card fails, the store's email still reaches them", async ({ shop, given }) => {
    await store("INITIAL_PURCHASE", "plus", shop);
    await GIVEN[given]();
    nextMonth();
    await store("RENEWAL", "plus", shop);
    nextMonth();
    forget();
    await store("BILLING_ISSUE", "plus", shop);
    expect(subjects()).toEqual(["Your Plus renewal did not go through"]);
    expect(revenuecat.did).toEqual([]);
  });

  it.each(SHOPS)("who then buys Plus on $name keeps it, and is thanked for it", async (shop) => {
    await GIVEN["a gift"]();
    await store("INITIAL_PURCHASE", "plus", shop);
    nextMonth();
    await store("RENEWAL", "plus", shop);
    expect(revenuecat.did).toEqual([]);
    expect(subjects()).toEqual(["Your Purify membership is active"]);
  });
});

describe("a member who truly pays for both", () => {
  const PAIRS = SHOPS.flatMap((plus) => SHOPS.map((pro) => ({ plus, pro, plusAt: plus.name, proAt: pro.name })));
  /** Plus, then Pro, which turns Plus off where a server may; then a Plus renewal that lands anyway. */
  const paysForBoth = async (plus: Shop, pro: Shop) => {
    await store("INITIAL_PURCHASE", "plus", plus);
    vi.setSystemTime(Date.now() + 10 * DAY);
    await store("INITIAL_PURCHASE", "pro", pro);
    vi.setSystemTime(Date.now() + 20 * DAY);
    forget();
  };
  const refunded = (plus: Shop) => {
    expect(revenuecat.did).toEqual(plus.refund ? [`${plus.refund} ${plus.api}_plus`] : []);
    expect(subjects()).toEqual([plus.refund ? "We refunded a charge for Plus you already have" : "You were charged for Plus you already have"]);
    expect(world.owner.map((a) => a.title)).toEqual(plus.refund ? [] : ["Purify: an App Store double charge"]);
    expect(revenuecat.subs.find((s) => s.plan === "pro")).toMatchObject({ renews: true, refunded: false });
  };

  it.each(PAIRS)("Plus on $plusAt, Pro on $proAt: the Plus is given back, once, and Pro is untouched", async ({ plus, pro }) => {
    await paysForBoth(plus, pro);
    const event = await store("RENEWAL", "plus", plus);
    refunded(plus);
    // The same event again: nobody is written to twice.
    await deliver(event);
    expect(world.mail).toHaveLength(1);
  });

  it.each(SHOPS)("and is given Pro as well, with Plus on $name: the second payment is still given back", async (plus) => {
    await paysForBoth(plus, plus === WEB ? GOOGLE : WEB);
    await GIVEN["a gift"]();
    await store("RENEWAL", "plus", plus);
    refunded(plus);
  });

  it.each(SHOPS)("is not asked to pay again when the Plus on $name fails", async (plus) => {
    await paysForBoth(plus, WEB);
    await store("BILLING_ISSUE", "plus", plus);
    expect(world.mail).toEqual([]);
  });
});

describe("Plus for life, as it was", () => {
  it.each(EVERY)("$where, with $given beside it: a Plus charge is given back, and no email asks them to pay again", async ({ shop, given }) => {
    await store("INITIAL_PURCHASE", "plus", shop);
    await GIVEN[given]();
    world.tables.plus_lifetime = [{ user_id: USER, founding_number: null, refunded_at: null }];
    forget();
    nextMonth();
    await store("RENEWAL", "plus", shop);
    expect(revenuecat.did).toEqual(shop.refund ? [`${shop.refund} ${shop.api}_plus`] : []);
    expect(subjects()).toEqual([shop.refund ? "We refunded a charge for Plus you already have" : "You were charged for Plus you already have"]);
    forget();
    await store("BILLING_ISSUE", "plus", shop);
    expect(world.mail).toEqual([]);
  });
});

describe("when RevenueCat cannot say who pays for Pro", () => {
  const CASES = SILENCE.flatMap((mode) => SHOPS.map((shop) => ({ mode, shop, where: shop.name })));

  it.each(CASES)("it $mode, Plus on $where: nothing is given back or ended, and the owner is told once for each charge", async ({ mode, shop }) => {
    await store("INITIAL_PURCHASE", "plus", shop);
    await GIVEN["a gift"]();
    nextMonth();
    await store("RENEWAL", "plus", shop);
    forget();
    for (const charge of [1, 2]) {
      nextMonth();
      revenuecat.mode = mode;
      const event = await store("RENEWAL", "plus", shop);
      // RevenueCat sends an event again when it is not sure of the answer.
      await deliver(event);
      revenuecat.mode = "answers";
      expect({ charge, did: revenuecat.did, wrote: subjects(), told: world.owner.length }).toEqual({ charge, did: [], wrote: [], told: charge });
    }
    // What reaches his phone shows on a lock screen: no address and no account in it.
    expect(JSON.stringify(world.owner)).not.toContain(EMAIL);
    expect(JSON.stringify(world.owner)).not.toContain(USER);
    // The audit log names the account.
    expect(world.tables.admin_activity_log.filter((r) => r.action === "plus.charge_not_checked")).toMatchObject([{ entity_id: USER }, { entity_id: USER }]);
    expect(revenuecat.subs).toMatchObject([{ plan: "plus", renews: true, refunded: false }]);
  });

  it.each(SILENCE)("it %s, and their card fails: the store's email still goes", async (mode) => {
    await store("INITIAL_PURCHASE", "plus", WEB);
    await GIVEN["a gift"]();
    nextMonth();
    await store("RENEWAL", "plus", WEB);
    forget();
    revenuecat.mode = mode;
    await store("BILLING_ISSUE", "plus", WEB);
    expect(subjects()).toEqual(["Your Plus renewal did not go through"]);
  });

  it("the audit log cannot be read either: he is told all the same", async () => {
    await store("INITIAL_PURCHASE", "plus", WEB);
    await GIVEN["a gift"]();
    nextMonth();
    world.unreadable.add("admin_activity_log");
    forget();
    revenuecat.mode = "cannot be reached";
    await store("RENEWAL", "plus", WEB);
    expect(world.owner).toHaveLength(1);
    expect(revenuecat.did).toEqual([]);
  });
});

describe("what the webhook writes beside it", () => {
  it("a row that cannot be read is not taken for an empty one: RevenueCat is asked to send the event again, and the given Pro stands", async () => {
    await store("INITIAL_PURCHASE", "plus", WEB);
    await GIVEN["a gift"]();
    const before = { ...row() };
    world.unreadable.add("entitlements");
    const now = Date.now();
    const res = await deliver({ type: "RENEWAL", id: "unread", app_user_id: USER, store: "RC_BILLING", environment: "PRODUCTION", product_id: "purify_plus:monthly", entitlement_ids: ["plus"], purchased_at_ms: now, expiration_at_ms: now + 30 * DAY });
    expect(res.status).toBe(500);
    expect(row()).toEqual(before);
  });

  it("test money, a Pro granted in RevenueCat's own dashboard and one shared by their family turn off no one's Plus", async () => {
    await store("INITIAL_PURCHASE", "plus", WEB);
    forget();
    const now = Date.now();
    const pro = { type: "INITIAL_PURCHASE", app_user_id: USER, product_id: "purify_pro:monthly", entitlement_ids: ["pro"], period_type: "NORMAL", purchased_at_ms: now, expiration_at_ms: now + 30 * DAY };
    await deliver({ ...pro, id: "tester", store: "PLAY_STORE", environment: "SANDBOX" });
    await deliver({ ...pro, id: "granted", store: "PROMOTIONAL", environment: "PRODUCTION" });
    await deliver({ ...pro, id: "shared", store: "APP_STORE", environment: "PRODUCTION", is_family_share: true });
    expect(revenuecat.did).toEqual([]);
    // The same Pro, paid for by them, does.
    await deliver({ ...pro, id: "bought", store: "APP_STORE", environment: "PRODUCTION", is_family_share: false });
    expect(revenuecat.did).toHaveLength(1);
  });
});
