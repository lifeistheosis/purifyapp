// What a RevenueCat event writes to a member's row (lib/billing/webhookGrant.ts): the columns it speaks for, and what
// happens when two of one member's events cross. At a step up from Plus to Pro in the App Store RevenueCat sends word of
// the change and word of the payment together. Each used to read the row and write all of it back, so the one about Plus
// could put back the "no Pro" it had read a moment before, and a Pro just paid for was gone (audit F-60).
//
// An event about Pro speaks for Plus as well, so it looks at the row first, and leaves a longer Plus of theirs where it
// stands (audit F-61; what RevenueCat is asked when that Pro is over is givenPro.test.ts).
//
// The real route is driven here, with every order in which two events can reach the table. Every member is made up.

import { AsyncLocalStorage } from "node:async_hooks";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { dayOn, grantColumns, lastDayOf, ownPlus, proColumns, type HeldPlans } from "@/lib/billing/webhookGrant";

type Row = Record<string, unknown>;
type Answer = { data: Row[] | null; error: { code?: string; message: string } | null };

const USER = "8a6f3c1e-2b4d-4e5f-9a1b-3c5d7e9f1a2b";
const DAY = 86_400_000;
const NOW = Date.now();
const at = (days: number) => new Date(NOW + days * DAY).toISOString();

describe("the columns an event speaks for", () => {
  it("Pro says both days, because it is a superset of Plus, and an earlier day as well as a later one", () => {
    // A subscription MUST be able to shorten access: a refund and a downgrade arrive as an earlier day.
    for (const until of [at(365), at(-1)]) expect(grantColumns({ isPro: true, until, source: "apple" })).toEqual({ plus_until: until, plus_source: "apple", pro_until: until });
  });

  it("Plus says its own day and source, and has no word on Pro or on the supporter's mark", () => {
    expect(grantColumns({ isPro: false, until: at(30), source: "google" })).toEqual({ plus_until: at(30), plus_source: "google" });
  });
});

describe("the day a word gives", () => {
  const day = (type: string, named: number, more: object = {}) => lastDayOf({ type, expiration_at_ms: named, event_timestamp_ms: NOW, ...more });

  it.each([
    ["PRODUCT_CHANGE"], ["UNCANCELLATION"], ["CANCELLATION"], ["CANCELLATION", "UNSUBSCRIBE"], ["CANCELLATION", "DEVELOPER_INITIATED"], ["CANCELLATION", "PRICE_INCREASE"], ["CANCELLATION", "UNKNOWN"],
  ])("%s %s is about what comes next: none where the day it names was over as it was said, and that day where it was ahead, however late it is told", (type, cancel_reason?: string) => {
    for (const over of [NOW - 30 * DAY, NOW - 1, NOW]) expect(day(type, over, { cancel_reason })).toBeNull();
    for (const ahead of [NOW + 1, NOW + 300 * DAY]) expect(day(type, ahead, { cancel_reason })).toBe(ahead);
    // Said two hours before the day, and told three days after it: its own moment counts. Nobody asks what time it is here.
    expect(day(type, NOW - 3 * DAY, { cancel_reason, event_timestamp_ms: NOW - 3 * DAY - 7_200_000 })).toBe(NOW - 3 * DAY);
  });

  it("what is over, money given back and a payment give their own day, past or not", () => {
    for (const named of [NOW - 5 * DAY, NOW, NOW + 5 * DAY]) {
      for (const type of ["EXPIRATION", "RENEWAL", "INITIAL_PURCHASE", "BILLING_ISSUE", "SUBSCRIPTION_EXTENDED"]) expect(day(type, named), type).toBe(named);
      expect(day("CANCELLATION", named, { cancel_reason: "CUSTOMER_SUPPORT" })).toBe(named);
    }
  });
});

// The stories of it, with the letters that follow, are in givenPro.test.ts ("never mended").
describe("the day of an end, once a charge has failed", () => {
  const PAID = NOW - 10 * DAY;
  const day = (held: number, failed: boolean, more: object = {}) =>
    dayOn({ plus_until: at(held), plus_source: "google", pro_until: at(held + 1), updated_at: null, billing_issue_at: failed ? at(-10) : null }, { type: "EXPIRATION", expiration_at_ms: PAID, event_timestamp_ms: NOW, ...more }, false, new Date(NOW));

  it("is never behind what was given: the row's mark or the word's own reason is enough to know", () => {
    expect(day(-3, true)).toBe(NOW - 3 * DAY);
    expect(day(-3, false, { expiration_reason: "BILLING_ERROR" })).toBe(NOW - 3 * DAY);
    // Where the word names a later day than the row's, that one was given.
    expect(day(-3, true, { expiration_at_ms: NOW - DAY })).toBe(NOW - DAY);
  });

  it("and never later than the word: still ahead, it ends when it was said, by their clock or by ours, whichever is the earlier", () => {
    expect(day(5, true)).toBe(NOW);
    expect(day(5, true, { expiration_at_ms: NOW + 5 * DAY })).toBe(NOW);
    expect(day(5, true, { event_timestamp_ms: NOW - 3_600_000 })).toBe(NOW - 3_600_000);
    expect(day(5, true, { event_timestamp_ms: NOW + 60_000 })).toBe(NOW);
    expect(day(5, true, { event_timestamp_ms: null })).toBe(NOW);
  });

  it("is the day the word names where no charge had failed, and for a refund", () => {
    for (const held of [-3, 5]) expect(day(held, false, { expiration_reason: "UNSUBSCRIBE" })).toBe(PAID);
    for (const failed of [true, false]) expect(day(5, failed, { type: "CANCELLATION", cancel_reason: "CUSTOMER_SUPPORT", expiration_at_ms: NOW - 60_000 })).toBe(NOW - 60_000);
  });
});

// The stories of it, in each store and in every order: lib/gifts/__tests__/daysWebhook.test.ts.
describe("the day of a change of plan (audit F-79)", () => {
  const day = (type: string, named: number, plus: number | null, pro: number | null, isPro: boolean) =>
    dayOn({ plus_until: plus === null ? null : at(plus), plus_source: "google", pro_until: pro === null ? null : at(pro), updated_at: null }, { type, expiration_at_ms: NOW + named * DAY, event_timestamp_ms: NOW }, isPro, new Date(NOW));

  it("names the plan they leave: it is no day where the row holds as late a one, or a later", () => {
    for (const isPro of [false, true]) for (const held of [20, 365]) expect(day("PRODUCT_CHANGE", 20, held, held, isPro)).toBeNull();
  });

  it("and its day where the row has an earlier one of that plan, or none", () => {
    expect(day("PRODUCT_CHANGE", 20, 12, 365, false)).toBe(NOW + 20 * DAY);
    expect(day("PRODUCT_CHANGE", 20, 365, 12, true)).toBe(NOW + 20 * DAY);
    for (const isPro of [false, true]) expect(day("PRODUCT_CHANGE", 20, null, null, isPro)).toBe(NOW + 20 * DAY);
  });

  it("no other word is asked what stands there: a plan must be able to become shorter", () => {
    for (const type of ["RENEWAL", "INITIAL_PURCHASE", "CANCELLATION", "UNCANCELLATION", "SUBSCRIPTION_EXTENDED", "EXPIRATION"]) expect(day(type, 20, 365, 365, false), type).toBe(NOW + 20 * DAY);
  });
});

describe("the columns an event about Pro leaves alone", () => {
  const held = (plus: number | null, source: string | null, pro: number | null): HeldPlans => ({ plus_until: plus === null ? null : at(plus), plus_source: source, pro_until: pro === null ? null : at(pro), updated_at: at(-9) });
  const pro = (days: number, source: string, row: HeldPlans) => proColumns({ until: at(days), source }, row, new Date(NOW));
  const both = (days: number, source: string) => ({ plus_until: at(days), plus_source: source, pro_until: at(days) });

  it("a longer Plus of theirs stays, and the store named is Pro's while Pro runs", () => {
    for (const plus of ["apple", "google", "stripe"]) for (const store of ["apple", "google", "stripe"]) {
      expect(pro(30, store, held(365, plus, 20)), `${store} over ${plus}`).toEqual({ pro_until: at(30), plus_source: store });
      expect(pro(0, store, held(365, plus, 20)), `${store} over ${plus}, at its end`).toEqual({ pro_until: at(0) });
    }
    // A Pro that nobody pays for is not where they manage what they pay for.
    for (const store of ["comp", "test", "unknown"]) expect(pro(30, store, held(365, "google", null))).toEqual({ pro_until: at(30) });
  });

  it("Pro that reaches as far says both days", () => {
    for (const plus of [30, 12, -3]) expect(pro(30, "google", held(plus, "apple", 20))).toEqual(both(30, "google"));
  });

  it("Pro that is over says nothing of a Plus of theirs, not even of one that ended or was refunded", () => {
    expect(pro(-1, "google", held(-2, "stripe", 20))).toEqual({ pro_until: at(-1) });
  });

  it("a first Pro in the App Store takes the place of a Plus from there, and of no other", () => {
    expect(pro(30, "apple", held(365, "apple", null))).toEqual(both(30, "apple"));
    expect(pro(30, "apple", held(365, "google", null))).toEqual({ pro_until: at(30), plus_source: "apple" });
    expect(pro(30, "google", held(365, "apple", null))).toEqual({ pro_until: at(30), plus_source: "google" });
    // Once they have had Pro, "apple" may be that Pro's own name on a Plus from somewhere else.
    expect(pro(30, "apple", held(365, "apple", -40))).toEqual({ pro_until: at(30), plus_source: "apple" });
  });

  it("Plus given for good to a reader from before the paywall stays, and has its own name back when Pro is over", () => {
    const good = { plus_until: "2099-12-31T00:00:00+00:00", plus_source: "legacy", pro_until: null, updated_at: at(-90) };
    for (const store of ["apple", "google", "stripe"]) {
      expect(pro(30, store, good)).toEqual({ pro_until: at(30), plus_source: store });
      const runs = { ...good, plus_source: store, pro_until: at(1) };
      expect(pro(31, store, runs), "renewed").toEqual({ pro_until: at(31), plus_source: store });
      expect(pro(0, store, runs), "at its end").toEqual({ pro_until: at(0), plus_source: "legacy" });
    }
    expect(pro(30, "comp", good)).toEqual({ pro_until: at(30) });
  });

  it("a day that Pro wrote for both is Pro's, and one that was given is written over as before (F-53)", () => {
    expect(ownPlus(held(90, "google", 90))).toBeNull();
    expect(pro(-1, "google", held(90, "google", 90))).toEqual(both(-1, "google"));
    for (const given of ["gift", "comp", "test", "unknown", null]) {
      expect(pro(30, "google", held(365, given, null))).toEqual(both(30, "google"));
      expect(pro(-1, "google", held(365, given, 20))).toEqual(both(-1, "google"));
    }
    expect(pro(30, "google", held(null, null, null))).toEqual(both(30, "google"));
  });
});

/** What can go wrong as a row is made. */
const TROUBLES = ["nothing", "it is refused", "the answer is lost"] as const;

/** The table, with the one rule that matters here: a member has one row. */
const db = vi.hoisted(() => ({
  row: null as Record<string, unknown> | null,
  /** What goes wrong the next time a row is made, once. */
  trouble: "nothing" as (typeof TROUBLES)[number],
  /** Every change fails. */
  down: false,
  /** Another event is always there first. */
  restless: false,
  asked: [] as string[],
}));
/** Whose turn it is at the table's door, when two events are sent at once. */
const who = new AsyncLocalStorage<string>();
const door: { name: string; open: () => void }[] = [];

async function ask(what: string, run: () => Answer): Promise<Answer> {
  const name = who.getStore();
  if (name) await new Promise<void>((open) => door.push({ name, open }));
  db.asked.push(what);
  return run();
}
const put = (values: Row): Answer => {
  db.row = { ...(db.row ?? { is_supporter: false, pro_until: null }), ...values };
  return { data: [{ ...db.row }], error: null };
};
const down: Answer = { data: null, error: { message: "made-up failure" } };

vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    from: (table: string) => {
      if (table !== "entitlements") {
        const none = { select: () => none, eq: () => none, maybeSingle: async () => ({ data: null, error: null }) };
        return none;
      }
      /** The row is changed where it stands, or, when the change says over which days, only while those stand. */
      const change = (values: Row) => {
        const over: Row = {};
        const only = (column: string, v: unknown) => (column !== "user_id" && (over[column] = v), it);
        const stands = () => db.row && (!Object.keys(over).length || (!db.restless && Object.entries(over).every(([column, day]) => db.row?.[column] === day)));
        const it = { eq: only, is: only, select: () => ask("change", () => (db.down ? down : stands() ? put(values) : { data: [], error: null })) };
        return it;
      };
      const make = (values: Row) =>
        ask("make", () => {
          const trouble = db.trouble;
          db.trouble = "nothing";
          if (db.down || trouble === "it is refused") return down;
          const answer = db.row ? { data: null, error: { code: "23505", message: "duplicate key" } } : put(values);
          return trouble === "the answer is lost" ? down : answer;
        });
      return {
        select: () => ({ eq: () => ({ maybeSingle: async () => { const { data, error } = await ask("read", () => (db.down ? down : { data: db.row && [{ ...db.row }], error: null })); return { data: data?.[0] ?? null, error }; } }) }),
        update: change,
        insert: make,
      };
    },
    // The table's own function, which writes the whole row. Nothing an event does may go through it.
    rpc: (_name: string, a: Row) =>
      ask("function", () => (db.down ? down : put({ user_id: a.p_user_id, is_supporter: a.p_is_supporter, plus_until: a.p_plus_until, plus_source: a.p_plus_source, pro_until: a.p_pro_until }))),
  }),
}));
vi.mock("@/lib/billing/applyLifecycle", () => ({ writeLifecycleState: async () => undefined, sendLifecycleEmail: async () => undefined }));
vi.mock("@/lib/premium/lifetimeBilling.server", async (original) => ({ ...(await original<object>()), boughtPro: async () => false }));
// What the webhook does once RevenueCat has its answer is another test's (givenPro.test.ts).
vi.mock("next/server", async (original) => ({ ...(await original<object>()), after: () => undefined }));

const { POST } = await import("@/app/api/billing/revenuecat/route");

const event = (plan: "plus" | "pro", type: string, days: number, store = "APP_STORE") => ({
  type, id: `${type}-${plan}`, app_user_id: USER, store, environment: "PRODUCTION", product_id: `purify_${plan}`, entitlement_ids: [plan], purchased_at_ms: NOW, expiration_at_ms: NOW + days * DAY,
});
const deliver = async (e: Row) =>
  (await POST(new Request("https://purifyapp.net/api/billing/revenuecat", { method: "POST", headers: { authorization: "a-secret-for-this-test-alone" }, body: JSON.stringify({ event: e }) }) as never)).status;

/** Sent until it is taken, as RevenueCat does: how many times that was. */
const taken = async (e: Row) => {
  for (let times = 1; times <= 5; times += 1) if ((await deliver(e)) === 200) return times;
  return "never taken";
};

/** What stands on their row, without the clock of the write. */
const stands = () => Object.fromEntries(Object.entries(db.row ?? {}).filter(([column]) => column !== "updated_at" && column !== "user_id"));

/** Two events at once. At each step both stand at the table's door, or are through, and `order` says which one goes in. */
async function cross(order: string[], events: Record<string, Row>) {
  let left = Object.keys(events).length;
  const answers = Promise.all(Object.entries(events).map(([name, e]) => who.run(name, () => taken(e)).finally(() => (left -= 1))));
  const turns = [...order];
  while (left) {
    if (door.length < left) { await new Promise((r) => setImmediate(r)); continue; }
    const turn = turns.shift();
    const i = door.findIndex((d) => d.name === turn);
    if (i < 0 && turns.length) continue; // That event is through, so its turn is nobody's.
    door.splice(Math.max(i, 0), 1)[0].open();
  }
  return answers;
}

/** Every order of two events that go to the table up to four times each. */
const ORDERS = Array.from({ length: 256 }, (_, n) => Array.from({ length: 8 }, (_, i) => ((n >> i) & 1 ? "pro" : "plus")));

beforeEach(() => {
  process.env.REVENUECAT_WEBHOOK_SECRET = "a-secret-for-this-test-alone";
  Object.assign(db, { row: null, trouble: "nothing", down: false, restless: false, asked: [] });
  door.length = 0;
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  // No word is kept here, so the gifts' rule cannot be asked. It says so each time, and leaves the row to these lines.
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
});

describe("two events of one member that cross", () => {
  const MEMBER = { user_id: USER, is_supporter: true, plus_until: at(12), plus_source: "apple", pro_until: null, auto_renew: true };
  const STEP_UP = { plus: event("plus", "PRODUCT_CHANGE", 12), pro: event("pro", "RENEWAL", 365) };

  /** The row after the two events one behind the other, in either order. A crossing may leave no third thing. */
  async function oneByOne(row: Row | null, events: Record<string, Row>) {
    const ends = [];
    for (const order of [["plus", "pro"], ["pro", "plus"]]) {
      db.row = row && { ...row };
      for (const name of order) expect(await deliver(events[name])).toBe(200);
      ends.push(stands());
    }
    return ends;
  }

  it("a step up from Plus to Pro: the Pro they paid for stands, whichever is first and however they cross", async () => {
    const right = await oneByOne(MEMBER, STEP_UP);
    for (const end of right) expect(end).toMatchObject({ pro_until: at(365), is_supporter: true, auto_renew: true });
    for (const order of ORDERS) {
      db.row = { ...MEMBER };
      expect(await cross(order, STEP_UP)).toEqual([1, 1]);
      expect(right, order.join(", ")).toContainEqual(stands());
    }
  });

  const NEW = { member: "who has no row yet", row: null };
  const BACK = { member: "whose last Plus is over", row: { user_id: USER, is_supporter: false, plus_until: at(-5), plus_source: "google", pro_until: null } };

  it.each([{ ...BACK, trouble: "nothing" }, ...TROUBLES.map((trouble) => ({ ...NEW, trouble }))])("a year of Plus and a month of Pro, bought together by a member $member: the year stands. What goes wrong as a row is made: $trouble", async ({ row: member, trouble }) => {
    const bought = { plus: event("plus", "INITIAL_PURCHASE", 365, "PLAY_STORE"), pro: event("pro", "INITIAL_PURCHASE", 30, "RC_BILLING") };
    const right = await oneByOne(member, bought);
    for (const end of right) expect(end).toMatchObject({ plus_until: at(365), pro_until: at(30) });
    for (const order of ORDERS) {
      Object.assign(db, { row: member && { ...member }, trouble });
      expect((await cross(order, bought)).sort()).toEqual(trouble === "nothing" ? [1, 1] : [1, 2]);
      expect(right, order.join(", ")).toContainEqual(stands());
    }
  });

  it.each(TROUBLES)("the first two events of a member who has no row yet: one row, nothing of either is lost, and neither is refused without need. What goes wrong as it is made: %s", async (trouble) => {
    const first = { plus: event("plus", "INITIAL_PURCHASE", 30, "PLAY_STORE"), pro: event("pro", "INITIAL_PURCHASE", 365, "RC_BILLING") };
    const right = await oneByOne(null, first);
    for (const order of ORDERS) {
      Object.assign(db, { row: null, trouble });
      expect((await cross(order, first)).sort()).toEqual(trouble === "nothing" ? [1, 1] : [1, 2]);
      expect(right, order.join(", ")).toContainEqual(stands());
    }
    expect(db.asked).not.toContain("function");
  });
});

describe("one event", () => {
  it("changes the row where it stands, in one step, and makes one only for a member who has none", async () => {
    expect(await deliver(event("plus", "INITIAL_PURCHASE", 30))).toBe(200);
    expect(Date.parse(String(db.row?.updated_at))).toBeGreaterThanOrEqual(NOW);
    expect(db.asked).toEqual(["change", "make"]);
    expect(stands()).toEqual({ is_supporter: false, plus_until: at(30), plus_source: "apple", pro_until: null });
    db.asked.length = 0;
    expect(await deliver(event("pro", "INITIAL_PURCHASE", 90))).toBe(200);
    expect(db.asked).toEqual(["read", "change"]);
    expect(stands()).toMatchObject({ plus_until: at(90), pro_until: at(90) });
  });

  it("a new member's row that is refused is not written in another way: the event is sent again, and then it is there", async () => {
    db.trouble = "it is refused";
    expect(await deliver(event("pro", "INITIAL_PURCHASE", 90))).toBe(500);
    expect(db).toMatchObject({ row: null, asked: ["read", "make"] });
    expect(await deliver(event("pro", "INITIAL_PURCHASE", 90))).toBe(200);
    expect(stands()).toEqual({ is_supporter: false, plus_until: at(90), plus_source: "apple", pro_until: at(90) });
  });

  it("that cannot be written is answered 500, so that RevenueCat sends it again, and nothing of theirs is lost", async () => {
    db.row = { user_id: USER, is_supporter: true, plus_until: at(3), plus_source: "google", pro_until: at(200) };
    const before = stands();
    const why = () => vi.mocked(console.error).mock.lastCall?.[1];
    db.down = true;
    expect(await deliver(event("plus", "RENEWAL", 30))).toBe(500);
    expect([db.asked, why()]).toEqual([["change"], "made-up failure"]);
    db.row = null;
    expect(await deliver(event("plus", "RENEWAL", 30))).toBe(500);
    // An event about Pro looks first. What it cannot see it does not guess.
    Object.assign(db, { row: { ...before }, asked: [] });
    expect(await deliver(event("pro", "RENEWAL", 30))).toBe(500);
    expect([db.asked, why()]).toEqual([["read"], "made-up failure"]);
    expect(stands()).toEqual(before);
    Object.assign(db, { down: false, restless: true, asked: [] });
    expect(await deliver(event("pro", "RENEWAL", 30))).toBe(500);
    expect([db.asked, why()]).toEqual([["read", "change", "read", "change", "read", "change"], "the row changed each time it was looked at"]);
    expect(stands()).toEqual(before);
    db.restless = false;
    expect(await deliver(event("plus", "RENEWAL", 30))).toBe(200);
    expect(stands()).toEqual({ ...before, plus_until: at(30), plus_source: "apple" });
  });
});
