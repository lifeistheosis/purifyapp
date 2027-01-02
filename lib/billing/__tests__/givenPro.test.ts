// A given Pro beside a paid Plus (F-58, found on 2026-12-27).
//
// A member pays for Plus, and is given Pro, as a gift or a comp. Their row then says that Pro runs, and each renewal of
// their own Plus writes the store's name beside it. "Nobody pays twice" read the two together as a Pro they pay for in
// that store: at the second renewal their own payment was refunded, their subscription ended, and they were written to.
//
// And the other way round (F-61, found the same day): a Pro they pay for on top of a longer Plus, and what is left of
// that Plus when Pro is over.
//
// The real routes are driven here, month after month: the gift is claimed at /api/gifts/claim, the comp is made at
// /api/admin/subscriptions/comp, and every store event comes in at the webhook. Around them stand a small database kept
// in memory and a RevenueCat that remembers what each member truly pays for, and answers in the shape of its own API
// reference. Every member is made up, and nothing leaves this machine.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

type Row = Record<string, unknown>;
type Sub = {
  id: string; store: "rc_billing" | "play_store" | "app_store"; plan: "plus" | "pro"; product: string; ends: number; renews: boolean; refunded: boolean;
  /** A free trial: nothing has been charged yet. */
  trial?: boolean;
  /** The next period is charged for before this one ends: the day that one ends. */
  paidTo?: number;
};
type Mode = "answers" | "cannot be reached" | "never answers in time" | "answers with an error" | "answers without entitlements";

const USER = "8a6f3c1e-2b4d-4e5f-9a1b-3c5d7e9f1a2b";
const EMAIL = "reader@example.com";
const SECRET = "a-secret-for-this-test-alone";
const DAY = 86_400_000;

const world = vi.hoisted(() => ({
  tables: {} as Record<string, Record<string, unknown>[]>,
  /** Tables that answer everything with an error. */
  down: new Set<string>(),
  /** A free week that waits for every plan to end, or its last day once the table's own guard has begun it (keep_plus_week). */
  week: null as "waits" | number | null,
  after: [] as (() => unknown)[],
  mail: [] as { subject: string; text?: string }[],
  owner: [] as { title: string; body: string }[],
}));
const revenuecat = {
  mode: "answers" as Mode, subs: [] as Sub[], heard: 0, did: [] as string[], refused: 0,
  /** Its list as it stood a moment ago: it can come behind its own events. */
  behind: null as Sub[] | null,
  /** What happens while it is being asked, once. */
  meanwhile: null as (() => Promise<unknown>) | null,
};

/** A column that was never written is null, as in the table itself. */
const NO_PLAN: Row = { plus_until: null, plus_source: null, pro_until: null, auto_renew: null, billing_issue_at: null, updated_at: null };

/** One question to the database, as supabase-js asks it: filters, then a read or a write. */
class Query implements PromiseLike<{ data: unknown; error: { code?: string; message: string } | null }> {
  private where: ((r: Row) => boolean)[] = [];
  private write: ((rows: Row[]) => Row[] | { code: string; message: string }) | null = null;
  constructor(private name: string) {}
  private first: ((a: Row, b: Row) => number) | null = null;
  select() { return this; }
  order(col: string, how?: { ascending?: boolean }) { this.first ??= (a, b) => String(a[col]).localeCompare(String(b[col])) * (how?.ascending === false ? -1 : 1); return this; }
  limit() { return this; }
  range() { return this; }
  returns() { return this; }
  eq(col: string, v: unknown) { this.where.push((r) => r[col] === v); return this; }
  neq(col: string, v: unknown) { this.where.push((r) => r[col] !== v); return this; }
  not(col: string, _is: "is", v: null) { this.where.push((r) => (r[col] ?? null) !== v); return this; }
  is(col: string, v: unknown) { this.where.push((r) => (r[col] ?? null) === v); return this; }
  in(col: string, vs: unknown[]) { this.where.push((r) => vs.includes(r[col])); return this; }
  contains(col: string, part: Row) { this.where.push((r) => Object.entries(part).every(([k, v]) => (r[col] as Row | undefined)?.[k] === v)); return this; }
  private made = (row: Row): Row => ({ ...(this.name === "entitlements" ? NO_PLAN : { created_at: new Date().toISOString() }), ...row });
  private hits = (rows: Row[]) => rows.filter((r) => this.where.every((ok) => ok(r)));
  insert(row: Row) {
    this.write = (rows) => {
      const once = this.name === "entitlements" ? "user_id" : "dedupe_key";
      if (row[once] !== undefined && rows.some((r) => r[once] === row[once])) return { code: "23505", message: "duplicate key" };
      rows.push(this.made(row));
      return [row];
    };
    return this;
  }
  update(patch: Row) { this.write = (rows) => this.hits(rows).map((r) => Object.assign(r, patch)); return this; }
  upsert(row: Row, opts: { onConflict: string; ignoreDuplicates?: boolean }) {
    this.write = (rows) => {
      const was = rows.find((r) => r[opts.onConflict] === row[opts.onConflict]);
      if (!was) rows.push(this.made(row));
      else if (!opts.ignoreDuplicates) Object.assign(was, row);
      return [row];
    };
    return this;
  }
  private run() {
    const rows = (world.tables[this.name] ??= []);
    if (world.down.has(this.name)) return { data: null, error: { message: "made-up failure" } };
    if (this.write) {
      const done = this.write(rows);
      const [r] = this.name === "entitlements" && Array.isArray(done) ? done : [];
      if (r && world.week && [r.plus_until, r.pro_until].every((day) => !day || Date.parse(String(day)) <= Date.now() + 3_600_000)) {
        if (world.week === "waits") world.week = Date.now() + 7 * DAY;
        if (world.week > Date.now()) Object.assign(r, { plus_until: new Date(world.week).toISOString(), plus_source: "comp", auto_renew: null });
      }
      return Array.isArray(done) ? { data: done.map((r) => ({ ...r })) as unknown, error: null } : { data: null, error: done };
    }
    const found = this.hits(rows).map((r) => ({ ...r }));
    return { data: (this.first ? found.sort(this.first) : found) as unknown, error: null };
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

const { planLifecycle } = await import("@/lib/email/lifecyclePlan");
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
    // Money goes back once.
    if (!s || (how !== "cancel" && s.refunded)) return (revenuecat.refused += 1), Response.json({ code: 7259 }, { status: 404 });
    revenuecat.did.push(`${how} ${s.id}`);
    s.renews = false;
    if (how !== "cancel") s.refunded = true;
    // A refund takes a moment. The refusal of a second one does not.
    return new Promise<Response>((done) => setTimeout(() => done(Response.json({})), how === "cancel" ? 0 : 5));
  };
  const [, version, ...path] = url.pathname.split("/").map(decodeURIComponent);
  if (version === "v2" && init?.method === "POST") return end(revenuecat.subs.find((s) => s.id === path[3]), path[5]);
  if (version === "v2") {
    const { meanwhile } = revenuecat;
    revenuecat.meanwhile = null;
    await meanwhile?.();
    const items = (revenuecat.behind ?? revenuecat.subs).map((s) => ({
      object: "subscription", id: s.id, customer_id: USER, store: s.store, environment: "production", ownership: "purchased", pending_payment: false,
      status: !live(s) ? "expired" : s.trial ? "trialing" : "active", gives_access: live(s), current_period_ends_at: s.ends, ends_at: s.paidTo ?? s.ends, pending_changes: null,
      auto_renewal_status: s.paidTo ? "has_already_renewed" : s.renews && live(s) ? "will_renew" : "will_not_renew",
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
        store: s.store, expires_date: new Date(s.ends).toISOString(), period_type: s.trial ? "trial" : "normal", is_sandbox: false, ownership_type: "PURCHASED",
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
async function deliver(event: Row, times = 1) {
  const heard = revenuecat.heard;
  const [res] = await Promise.all(Array.from({ length: times }, () => webhook(json("/api/billing/revenuecat", { event }, { authorization: SECRET }) as never)));
  expect(revenuecat.heard, "RevenueCat was kept waiting").toBe(heard);
  while (world.after.length) await Promise.all(world.after.splice(0, times).map((job) => job()));
  await new Promise((r) => setTimeout(r, 0));
  return res;
}

/** The store takes a payment, for a month unless `more` says how long, or fails to: its own memory first, then the event. */
async function store(type: "INITIAL_PURCHASE" | "RENEWAL" | "BILLING_ISSUE", plan: "plus" | "pro", shop: Shop, more: Row = {}, times = 1) {
  const now = Date.now();
  const product = `purify_${plan}:monthly`;
  let sub = revenuecat.subs.find((s) => s.plan === plan && s.store === shop.api);
  if (!sub) revenuecat.subs.push((sub = { id: `${shop.api}_${plan}`, store: shop.api, plan, product, ends: 0, renews: true, refunded: false }));
  if (type !== "BILLING_ISSUE") Object.assign(sub, { ends: Number(more.expiration_at_ms ?? now + 30 * DAY), renews: true, refunded: false, trial: more.period_type === "TRIAL", paidTo: undefined });
  const event = {
    type, id: `${type}-${plan}-${now}`, app_user_id: USER, store: shop.event, environment: "PRODUCTION", product_id: product, entitlement_ids: [plan],
    period_type: "NORMAL", purchased_at_ms: now, event_timestamp_ms: now, expiration_at_ms: sub.ends, ...more,
  };
  expect((await deliver(event, times)).status).toBe(200);
  return event;
}
/** Thirty days on, less an hour: a store renews a plan just before it ends. */
const nextMonth = () => vi.setSystemTime(Date.now() + 30 * DAY - 3_600_000);
/** What has been said and done so far is let go of, so that what comes next stands alone. */
const forget = () => { world.mail.length = 0; world.owner.length = 0; revenuecat.did.length = 0; revenuecat.refused = 0; };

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
  world.down.clear();
  world.week = null;
  world.after.length = 0;
  Object.assign(revenuecat, { mode: "answers", subs: [], heard: 0, behind: null, meanwhile: null });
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

  it.each(SHOPS)("their Pro is charged for its next month before this one ends, as the App Store does, and Plus on $name renews in those hours: it is given back", async (plus) => {
    await store("INITIAL_PURCHASE", "plus", plus);
    await store("INITIAL_PURCHASE", "pro", APPLE);
    nextMonth();
    await store("RENEWAL", "pro", APPLE);
    // The month they are in still ends in an hour. The one after it is paid for.
    Object.assign(revenuecat.subs.find((s) => s.plan === "pro")!, { ends: Date.now() + 3_600_000, paidTo: Date.now() + 30 * DAY });
    forget();
    await store("RENEWAL", "plus", plus);
    refunded(plus);
  });

  it.each([WEB, GOOGLE])("one charge, sent twice in one instant, Plus on $name: given back once, written of once, and neither says that it was not", async (plus) => {
    await paysForBoth(plus, APPLE);
    await store("RENEWAL", "plus", plus, {}, 2);
    expect(revenuecat).toMatchObject({ did: [`${plus.refund} ${plus.api}_plus`], refused: 1 });
    // The one that was refused is done first, so its words are the ones that go.
    expect(world.mail).toHaveLength(1);
    expect(world.mail[0].text).toContain("The money goes back to you, and that subscription ends.");
    expect(world.owner).toHaveLength(1);
    expect(world.owner[0].body).toContain("It may have gone back already");
  });
});

describe("Pro bought, and the Plus it replaces", () => {
  const PAIRS = SHOPS.flatMap((plus) => SHOPS.map((pro) => ({ plus, pro, plusAt: plus.name, proAt: pro.name })));

  it.each(PAIRS)("RevenueCat names neither, Plus on $plusAt, Pro on $proAt: what may be the Pro they just paid for is left on, and a Plus elsewhere is not", async ({ plus, pro }) => {
    await store("INITIAL_PURCHASE", "plus", plus);
    forget();
    revenuecat.mode = "answers without entitlements";
    await store("INITIAL_PURCHASE", "pro", pro);
    // Google Play gives each by its product's own name, so there the two are told apart even in one store.
    const apart = plus !== pro || plus === GOOGLE;
    expect(revenuecat.did).toEqual(apart && plus.refund ? [`cancel ${plus.api}_plus`] : []);
    expect(subjects().includes("Your Plus subscription, now that you have Pro")).toBe(apart);
    expect(revenuecat.subs.find((s) => s.plan === "pro")).toMatchObject({ renews: true, refunded: false });
  });

  it.each(SHOPS)("a free trial of Pro on $name turns off no Plus. Its first payment does", async (pro) => {
    await store("INITIAL_PURCHASE", "plus", WEB);
    forget();
    await store("INITIAL_PURCHASE", "pro", pro, { period_type: "TRIAL" });
    expect(revenuecat).toMatchObject({ did: [], subs: [{ plan: "plus", renews: true }, { plan: "pro", trial: true }] });
    // Nor does it say how long a plan they have (the EIKON Box's twelve a year ask).
    expect(row()).not.toHaveProperty("pro_period");
    await store("RENEWAL", "pro", pro);
    expect(revenuecat.did).toEqual(["cancel rc_billing_plus"]);
    expect(row()).toHaveProperty("pro_period", "monthly");
  });
});

describe("a free trial of Plus, begun by a member who has Plus already", () => {
  const TRIAL = { period_type: "TRIAL" };
  /** Turned off before it charges, or in the App Store theirs to cancel. Nothing was paid, so nobody speaks of a charge or a refund. */
  const turnedOff = async (shop: Shop, event: Row) => {
    // The same event again: it is turned off once, and they are written to once.
    await deliver(event);
    expect(revenuecat).toMatchObject({ did: shop.refund ? [`cancel ${shop.api}_plus`] : [], refused: 0 });
    expect(subjects()).toEqual(["About your free trial of Plus"]);
    expect(world.mail[0].text).toContain("Nothing was charged.");
    expect(world.mail[0].text).toContain(shop.refund ? "We have turned it off, so it will not charge you." : "Please cancel it in the App Store before the trial ends");
    expect(world.mail[0].text).not.toMatch(/refund|money/i);
    expect(world.mail[0].text, "where its button leads").toMatch(shop.refund ? /Your account: https:\/\/[^/]+\/account\?/ : /Open the App Store: https:\/\/apps\.apple\.com\/account\/subscriptions/);
    // His phone is silent, so the audit log is where he can read of it.
    const logged = world.tables.admin_activity_log.filter((r) => r.action === "plus.trial_off");
    expect(logged.map((r) => [r.entity_id, (r.detail as Row).turnedOff])).toEqual([[USER, shop.refund ? [shop === WEB ? "web" : "google"] : []]]);
    expect(world.owner).toEqual([]);
  };

  it.each(SHOPS)("beside a Pro they pay for, on $name", async (shop) => {
    await store("INITIAL_PURCHASE", "pro", shop === WEB ? GOOGLE : WEB);
    forget();
    await turnedOff(shop, await store("INITIAL_PURCHASE", "plus", shop, TRIAL));
  });

  it.each(SHOPS)("beside Plus for life, on $name", async (shop) => {
    world.tables.plus_lifetime = [{ user_id: USER, founding_number: null, refunded_at: null }];
    await turnedOff(shop, await store("INITIAL_PURCHASE", "plus", shop, TRIAL));
  });

  it.each(SHOPS)("beside a Pro they were given, on $name, is their own and goes on", async (shop) => {
    await GIVEN["a gift"]();
    await store("INITIAL_PURCHASE", "plus", shop, TRIAL);
    expect(revenuecat).toMatchObject({ did: [], subs: [{ plan: "plus", trial: true, renews: true }] });
    expect(subjects()).toEqual(["Your Purify membership is active"]);
  });

  it.each(SHOPS)("and RevenueCat cannot say who pays for their Pro, on $name: he is told of a trial, never of a charge", async (shop) => {
    await GIVEN["a gift"]();
    revenuecat.mode = "cannot be reached";
    await store("INITIAL_PURCHASE", "plus", shop, TRIAL);
    expect(revenuecat.did).toEqual([]);
    expect(world.owner).toHaveLength(1);
    expect(world.owner[0].body).toContain("began a free trial of Plus");
    expect(world.owner[0].body).not.toMatch(/was charged for|refund/);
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

  it("given back: a Plus they then pay for is their own again", async () => {
    world.tables.plus_lifetime = [{ user_id: USER, founding_number: null, refunded_at: "2026-12-20T09:00:00Z" }];
    await store("INITIAL_PURCHASE", "plus", WEB);
    nextMonth();
    await store("RENEWAL", "plus", WEB);
    expect(revenuecat.did).toEqual([]);
    expect(subjects()).toEqual(["Your Purify membership is active"]);
  });

  it("that cannot be read when a charge lands is asked about again, and then the charge is given back", async () => {
    const bought = await store("INITIAL_PURCHASE", "plus", GOOGLE);
    world.tables.plus_lifetime = [{ user_id: USER, founding_number: null, refunded_at: null }];
    forget();
    nextMonth();
    const renewal = { ...bought, type: "RENEWAL", id: "a-renewal", expiration_at_ms: Date.now() + 30 * DAY };
    world.down.add("plus_lifetime");
    expect((await deliver(renewal)).status).toBe(500);
    expect(revenuecat.did).toEqual([]);
    expect(world.mail).toEqual([]);
    world.down.clear();
    expect((await deliver(renewal)).status).toBe(200);
    expect(revenuecat.did).toEqual(["revoke play_store_plus"]);
    expect(subjects()).toEqual(["We refunded a charge for Plus you already have"]);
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
    world.down.add("admin_activity_log");
    forget();
    revenuecat.mode = "cannot be reached";
    await store("RENEWAL", "plus", WEB);
    expect(world.owner).toHaveLength(1);
    expect(revenuecat.did).toEqual([]);
  });
});

describe("what the webhook writes beside it", () => {
  it("a row that cannot be written: RevenueCat is asked to send the event again, and the given Pro stands", async () => {
    await store("INITIAL_PURCHASE", "plus", WEB);
    await GIVEN["a gift"]();
    const before = { ...row() };
    world.down.add("entitlements");
    const now = Date.now();
    const res = await deliver({ type: "RENEWAL", id: "unwritten", app_user_id: USER, store: "RC_BILLING", environment: "PRODUCTION", product_id: "purify_plus:monthly", entitlement_ids: ["plus"], purchased_at_ms: now, expiration_at_ms: now + 30 * DAY });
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

// The row has one place for "renews" and one for "the card failed". The day's emails and the admin read them (audit F-64).
describe("word of a Plus that a higher plan has replaced", () => {
  const PAIRS = SHOPS.flatMap((plus) => SHOPS.map((pro) => ({ plus, pro, plusAt: plus.name, proAt: pro.name })));
  const word = (of: Row, type: string, more: Row = {}) => deliver({ ...of, type, id: `${type}-${Date.now()}`, event_timestamp_ms: Date.now(), ...more });
  const asked = () =>
    planLifecycle({
      rows: world.tables.entitlements.map((r) => ({ ...r }) as never), openDrops: [], claimedBy: new Map(), now: new Date(),
      cancels: world.tables.plus_events.filter((e) => e.type === "CANCELLATION").slice(-1).map((e) => ({ userId: USER, eventId: String(e.event_id), at: String(e.event_at) })),
    }).map((e) => e.kind);

  it.each(PAIRS)("Plus from $plusAt, and Pro they bought from $proAt: turned off or its card failed, the row still speaks of Pro, and nobody is asked why they leave", async ({ plus, pro }) => {
    const first = await store("INITIAL_PURCHASE", "plus", plus);
    vi.setSystemTime(Date.now() + 10 * DAY);
    const bought = await store("INITIAL_PURCHASE", "pro", pro);
    await word(first, "CANCELLATION", { cancel_reason: "UNSUBSCRIBE" });
    await word(first, "BILLING_ISSUE");
    expect(row()).toMatchObject({ auto_renew: true, billing_issue_at: null });
    expect(asked()).toEqual([]);
    vi.setSystemTime(bought.expiration_at_ms - 2 * DAY);
    expect(asked()).toEqual([]);
    // What is said of Pro itself still counts.
    await word(bought, "CANCELLATION", { cancel_reason: "UNSUBSCRIBE" });
    expect(row()).toMatchObject({ auto_renew: false });
    expect(asked()).toEqual(["cancel_question", "plus_ending"]);
    // And turning the Plus on again does not turn on the Pro.
    await word(first, "UNCANCELLATION");
    expect(row()).toMatchObject({ auto_renew: false });
  });

  it.each(EVERY)("$where, and $given: the Pro was given to them, so the row speaks of the Plus they pay for", async ({ shop, given }) => {
    const first = await store("INITIAL_PURCHASE", "plus", shop);
    await GIVEN[given]();
    await word(first, "BILLING_ISSUE");
    await word(first, "CANCELLATION", { cancel_reason: "UNSUBSCRIBE" });
    expect(row()).toMatchObject({ auto_renew: false, billing_issue_at: new Date().toISOString() });
    expect(asked()).toEqual(["cancel_question"]);
  });

  it.each(SHOPS)("$name: Plus for life takes the place of a plan, which is turned off: nobody is asked why they leave", async (plus) => {
    const first = await store("INITIAL_PURCHASE", "plus", plus);
    world.tables.plus_lifetime = [{ user_id: USER, founding_number: null, refunded_at: null }];
    await word(first, "CANCELLATION", { cancel_reason: "UNSUBSCRIBE" });
    // The table's own guard keeps the day for them.
    Object.assign(world.tables.entitlements[0], { plus_until: "2999-12-31T00:00:00+00:00", plus_source: "lifetime" });
    expect(asked()).toEqual([]);
    // It is written, for it is true of that plan: given their money back, they are on it again until its last day.
    expect(row()).toMatchObject({ auto_renew: false });
  });

  it.each([
    { what: "granted in RevenueCat's own dashboard", store: "PROMOTIONAL", environment: "PRODUCTION" },
    { what: "bought with test money", store: "PLAY_STORE", environment: "SANDBOX" },
  ])("a Pro $what is not one they pay for: the row speaks of the Plus they do", async ({ store: from, environment }) => {
    const first = await store("INITIAL_PURCHASE", "plus", WEB);
    const now = Date.now();
    await deliver({ type: "INITIAL_PURCHASE", id: "not-theirs", app_user_id: USER, store: from, environment, product_id: "purify_pro:monthly", entitlement_ids: ["pro"], period_type: "NORMAL", purchased_at_ms: now, event_timestamp_ms: now, expiration_at_ms: now + 60 * DAY });
    await word(first, "BILLING_ISSUE");
    await word(first, "CANCELLATION", { cancel_reason: "UNSUBSCRIBE" });
    expect(row()).toMatchObject({ auto_renew: false, billing_issue_at: new Date().toISOString() });
  });

  it("who steps down from Pro to Plus is charged for it in Pro's last hours: then the row speaks of that Plus", async () => {
    const pro = await store("INITIAL_PURCHASE", "pro", APPLE);
    await word(pro, "CANCELLATION", { cancel_reason: "UNSUBSCRIBE" });
    vi.setSystemTime(pro.expiration_at_ms - 5 * 3_600_000);
    await store("RENEWAL", "plus", APPLE);
    expect(row()).toMatchObject({ auto_renew: true });
  });

  it("the kept words cannot be read, or there are none: it is written as before", async () => {
    const first = await store("INITIAL_PURCHASE", "plus", WEB);
    await store("INITIAL_PURCHASE", "pro", GOOGLE);
    world.down.add("plus_events");
    await word(first, "CANCELLATION", { cancel_reason: "UNSUBSCRIBE" });
    expect(row()).toMatchObject({ auto_renew: false });
  });
});

describe("Pro that is over, on top of a Plus they paid for", () => {
  type Told = Awaited<ReturnType<typeof store>>;
  type Way = { how: string; first?: () => Row; over: (bought: Told, pro: Shop) => Promise<number> };
  /** Every two shops but the App Store twice: there Pro takes the place of the Plus (below). */
  const PAIRS = SHOPS.flatMap((plus) => SHOPS.filter((pro) => plus !== APPLE || pro !== APPLE).map((pro) => ({ plus, pro, plusAt: plus.name, proAt: pro.name })));
  const iso = (ms: number) => new Date(ms).toISOString();
  const later = (days: number) => vi.setSystemTime(Date.now() + days * DAY);
  const their = (plan: Sub["plan"]) => revenuecat.subs.find((s) => s.plan === plan)!;
  const said = () => ({ did: revenuecat.did, wrote: subjects(), told: world.owner.length });
  let sent = 0;
  /** Word of a plan that is no payment for it. No two are sent at the same thousandth of a second. */
  const word = (of: Told, type: string, more: Row = {}) => deliver({ ...of, type, id: `${type}-${of.id}-${Date.now()}`, event_timestamp_ms: Date.now() + (sent += 1), ...more });
  const runsOut = async (bought: Told) => {
    vi.setSystemTime(bought.expiration_at_ms + 60_000);
    forget();
    await word(bought, "EXPIRATION");
    return bought.expiration_at_ms;
  };
  const takenBack = async (bought: Told, plan: Sub["plan"] = "pro") => {
    their(plan).refunded = true;
    forget();
    await word(bought, "CANCELLATION", { cancel_reason: "CUSTOMER_SUPPORT", expiration_at_ms: Date.now() });
    await word(bought, "EXPIRATION", { expiration_at_ms: Date.now() });
    return Date.now();
  };
  /** Plus for a year, and ten days into it Pro. When we turn that Plus off for them, RevenueCat sends word of it. */
  const onTop = async (plus: Shop, pro: Shop, more: () => Row = () => ({})) => {
    const year = Date.now() + 365 * DAY;
    const first = await store("INITIAL_PURCHASE", "plus", plus, { expiration_at_ms: year });
    later(10);
    forget();
    const bought = await store("INITIAL_PURCHASE", "pro", pro, more());
    // Both stand from the first moment, and the store named is Pro's.
    expect(row()).toMatchObject({ plus_until: iso(year), plus_source: pro.word, pro_until: iso(bought.expiration_at_ms) });
    if (revenuecat.did.length) await word(first, "CANCELLATION", { cancel_reason: "UNSUBSCRIBE" });
    return { year, first, bought };
  };
  const over = () => {
    expect(Date.parse(row()!.plus_until)).toBeLessThanOrEqual(Date.now());
    expect(Date.parse(row()!.pro_until!)).toBeLessThanOrEqual(Date.now());
  };

  const WAYS: Way[] = [
    { how: "runs out", over: runsOut },
    {
      how: "is renewed, turned off, and runs out",
      over: async (_, pro) => {
        nextMonth();
        const again = await store("RENEWAL", "pro", pro);
        their("pro").renews = false;
        await word(again, "CANCELLATION", { cancel_reason: "UNSUBSCRIBE" });
        return runsOut(again);
      },
    },
    { how: "is taken back after five days", over: async (bought) => (later(5), takenBack(bought)) },
    {
      how: "cannot be charged again, and is over when the store's days of grace are",
      over: async (bought, pro) => {
        const grace = bought.expiration_at_ms + 7 * DAY;
        vi.setSystemTime(bought.expiration_at_ms + 60_000);
        Object.assign(their("pro"), { ends: grace, renews: false });
        await word(bought, "BILLING_ISSUE", { grace_period_expiration_at_ms: grace });
        await word(bought, "CANCELLATION", { cancel_reason: "BILLING_ERROR" });
        // In those days Pro is theirs, and nobody asks what is left without it.
        expect(row()).toMatchObject({ plus_source: pro.word, pro_until: iso(grace) });
        expect(world.tables.admin_activity_log?.map((r) => r.action) ?? []).not.toContain("plus.after_pro");
        their("pro").ends = bought.expiration_at_ms;
        vi.setSystemTime(grace + 60_000);
        forget();
        // The word names the month that was paid. They had Pro to the end of those days, and that is its last day.
        await word(bought, "EXPIRATION");
        return grace;
      },
    },
    {
      how: "was a free week they did not go on with",
      first: () => ({ period_type: "TRIAL", expiration_at_ms: Date.now() + 7 * DAY }),
      over: async (bought) => {
        later(1);
        their("pro").renews = false;
        await word(bought, "CANCELLATION", { cancel_reason: "UNSUBSCRIBE" });
        return runsOut(bought);
      },
    },
  ];

  it.each(PAIRS.flatMap((pair) => WAYS.map((way) => ({ ...pair, ...way }))))("a year of Plus on $plusAt, and Pro on $proAt that $how: the year is theirs to its own last day", async ({ plus, pro, first, over: ends }) => {
    const { year, bought } = await onTop(plus, pro, first);
    const day = await ends(bought, pro);
    // With its own store and its own renewal, which we turned off when they paid for Pro, and not for a free week.
    expect(row()).toMatchObject({ plus_until: iso(year), plus_source: plus.word, pro_until: iso(day), auto_renew: their("plus").renews });
    expect(their("plus")).toMatchObject({ renews: Boolean(first) || plus === APPLE, refunded: false });
    expect(said()).toEqual({ did: [], wrote: [], told: 0 });
  });

  const told = (times: number) => {
    expect(said()).toEqual({ did: [], wrote: [], told: times });
    if (!times) return;
    expect(world.owner[0].body).toContain("could not say whether a Plus they paid for still runs. No day was changed.");
    // It shows on a lock screen: no address and no account. The audit log has the account.
    expect(JSON.stringify(world.owner)).not.toMatch(new RegExp(`${EMAIL}|${USER}`));
    expect(world.tables.admin_activity_log.filter((r) => r.action === "plus.after_pro_not_checked")).toMatchObject([{ entity_id: USER }]);
  };

  it.each(PAIRS.flatMap((pair) => SILENCE.map((mode) => ({ ...pair, mode }))))("RevenueCat $mode when the Pro on $proAt is over: the year of Plus on $plusAt stands all the same, by its own store, and the owner is told once", async ({ plus, pro, mode }) => {
    const { year, bought } = await onTop(plus, pro);
    later(5);
    revenuecat.mode = mode;
    const day = await takenBack(bought);
    expect(row()).toMatchObject({ plus_until: iso(year), plus_source: plus.word, pro_until: iso(day), auto_renew: their("plus").renews });
    told(1);
  });

  it("RevenueCat cannot be reached, and that Plus is from before its words were kept: the year stands under the name that is there, never by another member's word", async () => {
    const { year, bought } = await onTop(APPLE, GOOGLE);
    world.tables.plus_events = [{ user_id: "somebody else", type: "RENEWAL", store: "RC_BILLING", expires_at: iso(year), event_at: iso(Date.now()) }];
    revenuecat.mode = "cannot be reached";
    await takenBack(bought);
    expect(row()).toMatchObject({ plus_until: iso(year), plus_source: "google" });
    told(1);
  });

  it.each(PAIRS)("a month of Plus on $plusAt that ends before the Pro on $proAt: taken back early, even within the hour, the rest of the month is theirs", async ({ plus, pro }) => {
    for (const [mode, after] of [["answers", 5], ["answers", 1 / 72], ["cannot be reached", 5]] as const) {
      Object.assign(revenuecat, { mode: "answers", subs: [] });
      world.tables = {};
      await store("INITIAL_PURCHASE", "plus", plus);
      later(10);
      const bought = await store("INITIAL_PURCHASE", "pro", pro);
      // Pro reaches further, so its day stands for Plus too, and the row no longer has the month's.
      expect(row()).toMatchObject({ plus_until: iso(bought.expiration_at_ms), pro_until: iso(bought.expiration_at_ms) });
      later(after);
      revenuecat.mode = mode;
      const day = await takenBack(bought);
      const answers = mode === "answers";
      expect(row()).toMatchObject({ plus_until: iso(answers ? their("plus").ends : day), pro_until: iso(day), ...(answers ? { plus_source: plus.word } : {}) });
      // What was put back is in the audit log, with what stood before.
      expect(world.tables.admin_activity_log.filter((r) => r.action === "plus.after_pro").map((r) => [r.entity_id, r.detail])[0]).toEqual(answers ? [USER, { chargeKey: String(bought.purchased_at_ms), was: iso(day), plus_until: iso(their("plus").ends), plus_source: plus.word, auto_renew: their("plus").renews }] : undefined);
      told(answers ? 0 : 1);
    }
  });

  it.each(PAIRS)("a Plus on $plusAt that was refunded does not come back when the Pro on $proAt is over", async ({ plus, pro }) => {
    const { first, bought } = await onTop(plus, pro);
    later(5);
    await takenBack(first, "plus");
    await runsOut(bought);
    over();
    told(0);
  });

  it.each(PAIRS.flatMap((pair) => [["the Plus first", 0], ["the Plus first, in the same second", 1], ["Pro first", 2]].map(([order, n]) => ({ ...pair, order, n }))))(
    "Plus on $plusAt and Pro on $proAt refunded together, $order, and RevenueCat's list has not heard: neither comes back",
    async ({ plus, pro, n }) => {
      const { first, bought } = await onTop(plus, pro);
      later(5);
      revenuecat.behind = structuredClone(revenuecat.subs);
      const back = [() => takenBack(first, "plus"), () => takenBack(bought)];
      if (n === 2) back.reverse();
      await back[0]();
      if (n !== 1) vi.setSystemTime(Date.now() + 20_000);
      await back[1]();
      over();
      told(n === 2 ? 0 : 1);
    },
  );

  it.each(PAIRS.flatMap((pair) => [true, false].map((behind) => ({ ...pair, behind }))))("a Plus on $plusAt that begins as the Pro on $proAt runs out is not taken by the word of that end (RevenueCat's list is behind: $behind)", async ({ plus, pro, behind }) => {
    const bought = await store("INITIAL_PURCHASE", "pro", pro);
    vi.setSystemTime(bought.expiration_at_ms + 30_000);
    if (behind) revenuecat.behind = structuredClone(revenuecat.subs);
    await store("INITIAL_PURCHASE", "plus", plus);
    await runsOut(bought);
    expect(row()).toMatchObject({ plus_until: iso(their("plus").ends), plus_source: plus.word });
    told(behind ? 1 : 0);
  });

  it("a Plus renewed just now keeps the day it was renewed to, though RevenueCat's list still has the old one", async () => {
    await store("INITIAL_PURCHASE", "plus", APPLE);
    const bought = await store("INITIAL_PURCHASE", "pro", WEB);
    vi.setSystemTime(bought.expiration_at_ms - 3_600_000);
    their("plus").ends = Date.now() + DAY;
    revenuecat.behind = structuredClone(revenuecat.subs);
    const { expiration_at_ms: renewed } = await store("RENEWAL", "plus", APPLE, { expiration_at_ms: Date.now() + 31 * DAY });
    await runsOut(bought);
    expect(row()).toMatchObject({ plus_until: iso(renewed), plus_source: "apple" });
    told(0);
  });

  it("a free week that waits for their plans to end: it waits for the year, and is not cut when it begins with the end of Pro", async () => {
    world.week = "waits";
    const { year, bought } = await onTop(GOOGLE, WEB);
    await runsOut(bought);
    expect(world.week).toBe("waits");
    expect(row()).toMatchObject({ plus_until: iso(year), plus_source: "google" });
    // Nothing beneath: the table's guard has begun it by the time RevenueCat is asked.
    Object.assign(revenuecat, { subs: [] });
    world.tables = {};
    await runsOut(await store("INITIAL_PURCHASE", "pro", WEB));
    expect(row()).toMatchObject({ plus_until: iso(Date.now() + 7 * DAY), plus_source: "comp" });
    // Nor does the audit log say that a Plus of theirs ended.
    expect(world.tables.admin_activity_log.map((r) => r.action)).not.toContain("plus.after_pro");
    told(0);
  });

  describe("inside the App Store, where Pro takes the place of the Plus", () => {
    /** Apple ends the Plus and gives back what is left of it. Its word of the change comes before the payment for Pro or after it. */
    const stepUp = async (after: boolean) => {
      const year = Date.now() + 365 * DAY;
      const first = await store("INITIAL_PURCHASE", "plus", APPLE, { expiration_at_ms: year });
      later(10);
      Object.assign(their("plus"), { ends: Date.now(), renews: false });
      const change = () => word(first, "PRODUCT_CHANGE", { new_product_id: "purify_pro:monthly" });
      if (!after) await change();
      const bought = await store("RENEWAL", "pro", APPLE);
      if (after) await change();
      return { year, bought };
    };

    it.each([false, true])("the year they were given back does not return when Pro is over (word of the change after the payment: %s)", async (after) => {
      const { bought } = await stepUp(after);
      nextMonth();
      await store("RENEWAL", "pro", APPLE);
      await runsOut({ ...bought, expiration_at_ms: their("pro").ends });
      over();
      told(0);
    });

    it("nor with a Pro that was given to them before: of that they have what is left, and not the year (F-53)", async () => {
      await GIVEN["a gift"]();
      const { bought } = await stepUp(false);
      await runsOut(bought);
      // It ran beside the Plus for ten days, and waited while they paid for Pro.
      expect(row()).toMatchObject({ plus_source: "gift", plus_until: row()!.pro_until });
      expect(Math.abs(Date.parse(row()!.pro_until!) - bought.expiration_at_ms - 355 * DAY)).toBeLessThan(5_000);
      told(0);
    });

    it.each([
      { now: "the year is not put back beneath Pro (F-73)", gifts: undefined, year: false },
      { now: "with the gifts' switch off it is, and stands", gifts: "off", year: true },
    ])("the word of the change came last and RevenueCat cannot be reached: $now, and the owner is told", async ({ gifts, year: back }) => {
      if (gifts) process.env.GIFT_DAYS = gifts;
      const { year, bought } = await stepUp(true);
      expect(row()).toMatchObject({ plus_until: iso(back ? year : bought.expiration_at_ms), pro_until: iso(bought.expiration_at_ms), plus_source: "apple", auto_renew: true });
      revenuecat.mode = "cannot be reached";
      await runsOut(bought);
      expect(row()).toMatchObject({ plus_until: iso(back ? year : bought.expiration_at_ms) });
      told(1);
    });
  });

  it("what comes while RevenueCat is asked is newer: a Pro they buy again keeps its store, and a Plus refunded just then stays refunded", async () => {
    const { year, first, bought } = await onTop(GOOGLE, WEB);
    let again: Told | null = null;
    revenuecat.meanwhile = async () => (again = await store("INITIAL_PURCHASE", "pro", WEB));
    await runsOut(bought);
    expect(row()).toMatchObject({ plus_until: iso(year), plus_source: "stripe", pro_until: iso(again!.expiration_at_ms), auto_renew: true });
    // Its list was read a moment before the refund.
    revenuecat.behind = structuredClone(revenuecat.subs);
    revenuecat.meanwhile = () => word(first, "EXPIRATION", { expiration_at_ms: Date.now() });
    await runsOut(again!);
    over();
    told(0);
  });

  it("the row cannot be written then: the owner is told, since the year is not on it", async () => {
    await store("INITIAL_PURCHASE", "plus", GOOGLE);
    later(10);
    const bought = await store("INITIAL_PURCHASE", "pro", WEB);
    later(5);
    revenuecat.meanwhile = async () => void world.down.add("entitlements");
    await takenBack(bought);
    told(1);
  });

  it("word that Pro has ended is the end of it, though by our clock its day is a second ahead", async () => {
    await store("INITIAL_PURCHASE", "plus", GOOGLE, { expiration_at_ms: Date.now() + 40 * DAY });
    const month = their("plus").ends;
    later(15);
    const bought = await store("INITIAL_PURCHASE", "pro", WEB);
    later(5);
    their("pro").refunded = true;
    await word(bought, "EXPIRATION", { expiration_at_ms: Date.now() + 1_000 });
    expect(row()).toMatchObject({ plus_until: iso(month), plus_source: "google" });
  });

  it.each(SHOPS)("a reader from before the paywall has Plus for good, and buys Pro on $name: it stands, whichever way that Pro is over, and nobody is told", async (pro) => {
    for (const { first, over: ends } of WAYS) for (const mode of ["answers", "cannot be reached"] as const) {
      Object.assign(revenuecat, { mode: "answers", subs: [] });
      world.tables = { entitlements: [{ ...NO_PLAN, user_id: USER, is_supporter: true, plus_until: "2099-12-31T00:00:00.000Z", plus_source: "legacy" }] };
      const bought = await store("INITIAL_PURCHASE", "pro", pro, first?.());
      expect(row()).toMatchObject({ plus_until: "2099-12-31T00:00:00.000Z", plus_source: pro.word, pro_until: iso(bought.expiration_at_ms) });
      revenuecat.mode = mode;
      const day = await ends(bought, pro);
      expect(row()).toMatchObject({ is_supporter: true, plus_until: "2099-12-31T00:00:00.000Z", plus_source: "legacy", pro_until: iso(day) });
      told(0);
    }
  });

  it("they hold Plus for life: RevenueCat is not asked, and nobody is told", async () => {
    world.tables.plus_lifetime = [{ user_id: USER, founding_number: null, refunded_at: null }];
    const bought = await store("INITIAL_PURCHASE", "pro", WEB);
    const { heard } = revenuecat;
    await runsOut(bought);
    expect(revenuecat.heard).toBe(heard);
    told(0);
  });
});

// A card that fails and is never mended (audit F-75). The store gives its days of grace and says so in two words, in
// either order. When it gives up it says EXPIRATION, and names the month that was paid, days back, or those days' own
// last one. Written down as it stood, the paid day was too old for the letter about an end, which never went, and "a
// month on" came early. So what is measured here is the letters: what the day's job plans, morning after morning.
describe("a card that fails and is never mended", () => {
  const PLANS = ["plus", "pro"] as const;
  const iso = (ms: number) => new Date(ms).toISOString();
  const NO_WEEK = { week: null, waits: "no free week" }, A_WEEK = { week: "waits" as const, waits: "a free week waits for it to end" };
  const STORIES = PLANS.flatMap((plan) => SHOPS.flatMap((shop) => [NO_WEEK, A_WEEK].map((w) => ({ plan, shop, where: shop.name, ...w }))));
  let sent = 0;
  const word = (of: Row, type: string, more: Row = {}) => deliver({ ...of, type, id: `${type}-${Date.now()}-${(sent += 1)}`, event_timestamp_ms: Date.now(), ...more });
  /** The day's job at eleven in the morning, UTC: the first after this moment, or `n` mornings later. What it plans about the end of a plan. */
  const morning = (after: number, n = 0) => {
    const eleven = Math.floor(after / DAY) * DAY + 11 * 3_600_000;
    const now = new Date(eleven + (eleven > after ? n : n + 1) * DAY);
    return planLifecycle({ rows: world.tables.entitlements.map((r) => ({ ...r }) as never), openDrops: [], claimedBy: new Map(), now, renewalStateKnown: true })
      .filter((e) => ["plus_ending", "plus_ended", "winback"].includes(e.kind)).map((e) => e.dedupeKey);
  };
  /** The letter goes on the first morning after they lost it (`late`: or on the next), once, and a month on from there the other. */
  const lettersFrom = (end: number, story: string, late = 0) => {
    const about = [0, 1, 2, 3].map((n) => morning(end, n));
    expect(about[late], `${story}: the letter`).toEqual([`plus_ended:${USER}:${iso(end).slice(0, 10)}`]);
    expect(new Set(about.flat()).size, `${story}: once`).toBe(1);
    expect([morning(end, 28), morning(end, 31)], `${story}: a month on`).toEqual([[], [`winback:${USER}`]]);
  };
  /** They bought it, and at the end of the month the charge fails. The store's days of grace are on their row. */
  const fails = async (plan: "plus" | "pro", shop: Shop, days: number, week: typeof world.week, renewalFirst = false) => {
    Object.assign(revenuecat, { mode: "answers", subs: [] });
    Object.assign(world, { tables: {}, week });
    const bought = await store("INITIAL_PURCHASE", plan, shop);
    vi.setSystemTime(bought.expiration_at_ms + 60_000);
    const grace = bought.expiration_at_ms + days * DAY;
    const two = [() => word(bought, "BILLING_ISSUE", { grace_period_expiration_at_ms: grace }), () => word(bought, "CANCELLATION", { cancel_reason: "BILLING_ERROR" })];
    for (const say of renewalFirst ? two.reverse() : two) await say();
    // Told first, "renewal off" touches a row whose day has just passed, so a week that waits begins there and runs beneath those days.
    expect(row()).toMatchObject({ plus_until: iso(grace), plus_source: shop.word, auto_renew: renewalFirst && week ? null : false, ...(plan === "pro" ? { pro_until: iso(grace) } : {}) });
    return { bought, grace };
  };
  /** It is over, as RevenueCat says it: the row remembers the failed charge, and the word itself may give it as the reason. */
  const over = (bought: Row, plan: Sub["plan"], named: number, reason?: string, said = Date.now()) => {
    Object.assign(revenuecat.subs.find((s) => s.plan === plan)!, { ends: said - 1, renews: false });
    return word(bought, "EXPIRATION", { expiration_at_ms: named, event_timestamp_ms: said, ...(reason ? { expiration_reason: reason } : {}) });
  };
  /** When it is over, in days: from the failed charge (`in`), or from the last day of grace (`after`). */
  const ENDS: { how: string; in?: number; after?: number; leaves?: boolean }[] = [
    { how: "given up when they are over", after: 0 }, { how: "told three days late", after: 3 }, { how: "told a month late", after: 30 },
    { how: "given up after a day and a half", in: 1.5 }, { how: "given up after five days", in: 5 }, { how: "left by them after five days", in: 5, leaves: true },
  ];

  it.each(STORIES)("$plan from $where, and $waits: to the last day the store gave and not one more, and the letter goes once, the morning after", async ({ plan, shop, week }) => {
    for (const days of [3, 7, 16, 28]) for (const renewalFirst of [false, true]) for (const end of ENDS) for (const names of ["the month that was paid", "the last day of grace"]) {
      // The week that waits begins when the word comes, however late, so what is told late is followed without one.
      if ((end.in ?? 0) >= days || (week && end.after)) continue;
      const story = `${days} days of grace, ${renewalFirst ? "renewal off" : "the failed charge"} told first, ${end.how}, naming ${names}`;
      const { bought, grace } = await fails(plan, shop, days, week, renewalFirst);
      for (let n = 0; n < days - 1; n += 1) expect(morning(Date.now(), n), `${story}: while the store still gives them days`).toEqual([]);
      vi.setSystemTime(end.in ? Date.now() + end.in * DAY : grace + end.after! * DAY + 60_000);
      const lost = end.in ? Date.now() : grace;
      if (end.leaves) await word(bought, "CANCELLATION", { cancel_reason: "UNSUBSCRIBE" });
      // A week that waited begins with the end. What is left of one that has begun is theirs too, and the letter is for the end of that.
      const own = world.week === "waits" ? Date.now() + 7 * DAY : (world.week ?? 0);
      const last = own > Date.now() ? own : lost;
      const said = Date.now();
      for (const time of ["told once", "the same word again"]) {
        await over(bought, plan, names === "the last day of grace" ? grace : bought.expiration_at_ms, end.leaves ? "UNSUBSCRIBE" : days > 7 ? "BILLING_ERROR" : undefined, said);
        expect(row(), `${story}, ${time}`).toMatchObject({ plus_until: iso(last), plus_source: last === lost ? shop.word : "comp", ...(plan === "pro" ? { pro_until: iso(lost) } : {}) });
        for (let n = 0; Date.now() + (n + 1) * DAY < last; n += 1) expect(morning(Date.now(), n), `${story}, ${time}: in the week of their own`).toEqual([]);
        lettersFrom(last, `${story}, ${time}`);
        vi.setSystemTime(Date.now() + 60_000);
      }
    }
  });

  it.each(STORIES)("$plan from $where, and $waits: renewal turned off in those days, or off and on again, takes none of them", async ({ plan, shop, week }) => {
    for (const on of [false, true]) {
      const { bought, grace } = await fails(plan, shop, 16, week);
      vi.setSystemTime(Date.now() + 5 * DAY);
      await word(bought, "CANCELLATION", { cancel_reason: "UNSUBSCRIBE" });
      vi.setSystemTime(Date.now() + 60_000);
      if (on) await word(bought, "UNCANCELLATION");
      expect(row()).toMatchObject({ plus_until: iso(grace), plus_source: shop.word, auto_renew: on });
      vi.setSystemTime(grace + 60_000);
      await over(bought, plan, bought.expiration_at_ms, "BILLING_ERROR");
      // A plan that is set to renew has a day more before the letter, for a renewal that is told late (F-76).
      lettersFrom(week ? Date.now() + 7 * DAY : grace, on ? "on again" : "off", on && !week ? 1 : 0);
    }
  });

  // A change of plan says what comes next, and names the month that was paid, over by then. RevenueCat: "This doesn't mean
  // the new subscription is in effect immediately", and where it waits for the next charge "the customer will retain their entitlement".
  const change = (of: Row, plan: string, said = Date.now()) => word(of, "PRODUCT_CHANGE", { new_product_id: `purify_${plan}:yearly`, event_timestamp_ms: said });
  const days = (plan: string, day: number) => ({ plus_until: iso(day), ...(plan === "pro" ? { pro_until: iso(day) } : {}) });

  it.each(STORIES)("$plan from $where, and $waits: another plan chosen in those days, for the next charge, takes none of them", async ({ plan, shop, week }) => {
    for (const late of [0, 3 * 3_600_000]) {
      const { bought, grace } = await fails(plan, shop, 16, week);
      vi.setSystemTime(Date.now() + 5 * DAY + late);
      await change(bought, plan, Date.now() - late);
      expect(row()).toMatchObject({ ...days(plan, grace), plus_source: shop.word, auto_renew: true });
      for (let n = 0; n < 9; n += 1) expect(morning(Date.now(), n), "while the store still gives them days").toEqual([]);
      vi.setSystemTime(grace + 60_000);
      await over(bought, plan, bought.expiration_at_ms, "BILLING_ERROR");
      // It was set to renew, so the letter waits its one day more (F-76).
      lettersFrom(week ? Date.now() + 7 * DAY : grace, "another plan chosen", week ? 0 : 1);
    }
  });

  /** They mend it by paying for a year at once. Google calls that a first purchase, the others a renewal. The word of the change lands before the payment, or so long after it. */
  const YEAR = 365 * DAY;
  const paysForAYear = async (plan: "plus" | "pro", shop: Shop, after: number | null, week: typeof world.week = null) => {
    const { bought } = await fails(plan, shop, 16, week);
    vi.setSystemTime(Date.now() + 5 * DAY);
    if (after === null) await change(bought, plan);
    const { expiration_at_ms: year } = await store(shop === GOOGLE ? "INITIAL_PURCHASE" : "RENEWAL", plan, shop, { expiration_at_ms: Date.now() + YEAR });
    vi.setSystemTime(Date.now() + (after ?? 0));
    if (after !== null) await change(bought, plan);
    return year;
  };

  it.each(STORIES)("$plan from $where, and $waits: a year they pay for in those days stands, whenever the word of the change comes", async ({ plan, shop, week }) => {
    for (const after of [null, 1_000, 41 * 60_000]) {
      const year = await paysForAYear(plan, shop, after, week);
      expect(row(), String(after)).toMatchObject({ ...days(plan, year), plus_source: shop.word, auto_renew: true, billing_issue_at: null, ...(plan === "pro" ? { pro_period: "yearly" } : {}) });
      for (const n of [0, 1, 2, 3, 30, 180, 363]) expect(morning(Date.now(), n), `${after}: morning ${n}`).toEqual([]);
      // And nothing of theirs has ended, so a week that waits is waiting still.
      expect(world.week).toBe(week);
    }
  });

  it.each(SHOPS.flatMap((plus) => SHOPS.filter((pro) => plus !== APPLE || pro !== APPLE).map((pro) => ({ plus, pro, plusAt: plus.name, proAt: pro.name }))))("that year of Plus from $plusAt with a Pro from $proAt beside it, whose own card fails and is mended: the year is there all along, and when Pro is over", async ({ plus, pro }) => {
    const year = await paysForAYear("plus", plus, 41 * 60_000);
    vi.setSystemTime(Date.now() + 7 * DAY);
    const first = await store("INITIAL_PURCHASE", "pro", pro);
    expect(row()).toMatchObject({ plus_until: iso(year), pro_until: iso(first.expiration_at_ms) });
    vi.setSystemTime(first.expiration_at_ms + 60_000);
    const grace = first.expiration_at_ms + 16 * DAY;
    await word(first, "BILLING_ISSUE", { grace_period_expiration_at_ms: grace });
    await word(first, "CANCELLATION", { cancel_reason: "BILLING_ERROR" });
    expect(row()).toMatchObject({ plus_until: iso(year), pro_until: iso(grace) });
    vi.setSystemTime(Date.now() + 3 * DAY);
    const again = await store("RENEWAL", "pro", pro);
    expect(row()).toMatchObject({ plus_until: iso(year), pro_until: iso(again.expiration_at_ms) });
    vi.setSystemTime(again.expiration_at_ms + 60_000);
    Object.assign(revenuecat.subs.find((s) => s.plan === "pro")!, { ends: Date.now() - 1, renews: false });
    await word(again, "EXPIRATION", { expiration_reason: "UNSUBSCRIBE" });
    expect(row()).toMatchObject({ plus_until: iso(year), plus_source: plus.word });
  });

  it.each(STORIES.filter((s) => !s.week))("$plan from $where: a change of plan, or the renewal turned off, while the month still runs gives the day it names, as ever", async ({ plan, shop }) => {
    Object.assign(world, { tables: {}, week: null });
    const bought = await store("INITIAL_PURCHASE", plan, shop);
    vi.setSystemTime(Date.now() + 10 * DAY);
    const named = bought.expiration_at_ms + DAY;
    await change({ ...bought, expiration_at_ms: named }, plan);
    expect(row()).toMatchObject({ ...days(plan, named), auto_renew: true });
    await word(bought, "CANCELLATION", { cancel_reason: "UNSUBSCRIBE" });
    expect(row()).toMatchObject({ ...days(plan, bought.expiration_at_ms), auto_renew: false });
    // Said in time, and told three hours after the end: it is the day they had it to.
    await change({ ...bought, expiration_at_ms: named }, plan);
    const said = named - 3_600_000;
    vi.setSystemTime(named + 2 * 3_600_000);
    await word({ ...bought, expiration_at_ms: named - 60_000 }, "CANCELLATION", { cancel_reason: "UNSUBSCRIBE", event_timestamp_ms: said });
    expect(row()).toMatchObject({ ...days(plan, named - 60_000), auto_renew: false });
  });

  it.each(STORIES.filter((s) => !s.week))("$plan from $where: a charge that goes through after all, and money given back in those days, are as ever", async ({ plan, shop }) => {
    const { bought } = await fails(plan, shop, 16, null);
    vi.setSystemTime(Date.now() + 5 * DAY);
    const again = await store("RENEWAL", plan, shop);
    expect(row()).toMatchObject({ plus_until: iso(again.expiration_at_ms), auto_renew: true, billing_issue_at: null });
    // The reader then turns it off, and it ends on the day it was paid to.
    await word(again, "CANCELLATION", { cancel_reason: "UNSUBSCRIBE" });
    vi.setSystemTime(again.expiration_at_ms + 60_000);
    await word(again, "EXPIRATION", { expiration_reason: "UNSUBSCRIBE" });
    lettersFrom(again.expiration_at_ms, "they left by themselves");

    await fails(plan, shop, 16, null);
    vi.setSystemTime(Date.now() + 5 * DAY);
    const back = Date.now();
    Object.assign(revenuecat.subs[0], { ends: back - 1, renews: false, refunded: true });
    await word(bought, "CANCELLATION", { cancel_reason: "CUSTOMER_SUPPORT", expiration_at_ms: back });
    expect(row()!.plus_until).toBe(iso(back));
    await word(bought, "EXPIRATION", { expiration_reason: "CUSTOMER_SUPPORT", expiration_at_ms: back });
    lettersFrom(back, "their money was given back");
  });
});
