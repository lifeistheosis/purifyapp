// A gift of Plus and the email with it, from his tap (his note 6, 2026-12-25). What would go wrong if this broke: a gift
// made by looking at its email, a test that reaches a reader, a member who pays told that nothing is charged, or the
// same letter sent twice.

import { beforeEach, describe, expect, it, vi } from "vitest";

const READER = "11111111-1111-4111-8111-111111111111";
const ADDRESS = "reader@example.com";
const OWNER = "owner@example.com";
const DAY = 86_400_000;
const NOW = new Date("2026-12-26T15:00:00Z");

const db = vi.hoisted(() => ({
  admin: true,
  limited: false,
  plan: null as Record<string, unknown> | null,
  planDown: false,
  spam: false,
  subs: null as unknown[] | null,
  giftsDown: false,
  gifts: [] as Record<string, unknown>[],
  once: [] as { dedupeKey: string; kind: string; userId: string | null; to: string; subject: string; html: string; text: string }[],
  onceAnswer: { status: "sent" } as { status: string },
  logged: [] as { kind: string; to: string; subject: string; html: string }[],
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/security/ratelimit", () => ({ rateLimited: async () => db.limited }));
vi.mock("@/lib/admin/access", () => ({ getAdminUser: async () => (db.admin ? { id: "team", email: "owner@example.com" } : null) }));
vi.mock("@/lib/admin/activityLog", () => ({ logActivity: () => {} }));
vi.mock("@/lib/admin/accountEmails", () => ({
  userIdByEmail: async (email: string) => (email === "reader@example.com" ? "11111111-1111-4111-8111-111111111111" : null),
  emailsByUserId: async () => new Map(),
}));
vi.mock("@/lib/email/ledger", () => ({
  sendEmailOnce: async (_db: unknown, message: (typeof db.once)[number]) => {
    db.once.push(message);
    return db.onceAnswer;
  },
  sendLoggedEmail: async (kind: string, mail: { to: string; subject: string; html: string }) => {
    db.logged.push({ kind, ...mail });
    return { ok: true };
  },
}));
vi.mock("@/lib/billing/revenuecatV2", () => ({ listSubscriptions: async () => db.subs }));
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    from: (table: string) => {
      if (table === "entitlements") {
        return { select: () => ({ eq: () => ({ maybeSingle: async () => (db.planDown ? { data: null, error: { message: "down" } } : { data: db.plan, error: null }) }) }) };
      }
      if (table === "email_suppressions") {
        return { select: () => ({ in: async (_c: string, [email]: string[]) => ({ data: db.spam ? [{ email, hard: false, complained: true, soft_bounces: 0 }] : [], error: null }) }) };
      }
      expect(table).toBe("gifts");
      return {
        insert: (row: Record<string, unknown>) => {
          if (db.giftsDown) return { select: () => ({ single: async () => ({ data: null, error: { code: "57014", message: "canceling statement on relation gifts" } }) }) };
          const taken = row.id !== undefined && db.gifts.some((g) => g.id === row.id);
          if (!taken) db.gifts.push(row);
          const answer = taken ? { data: null, error: { code: "23505", message: "taken" } } : { data: { id: row.id ?? `gift-${db.gifts.length}` }, error: null };
          return { select: () => ({ single: async () => answer }) };
        },
        select: () => ({ eq: (_id: string, id: string) => ({ eq: (_user: string, user: string) => ({ maybeSingle: async () => ({ data: db.gifts.find((g) => g.id === id && g.user_id === user) ?? null }) }) }) }),
      };
    },
  }),
}));

import { POST as LOOK } from "@/app/api/admin/gifts/letter/route";
import { POST as SEND } from "@/app/api/admin/gifts/route";

import { giftLetter, plusAlone, type GiftPlanRow } from "../letter";
import { NO_LETTER } from "../noLetter";

const plan = (over: Partial<NonNullable<GiftPlanRow>>): GiftPlanRow => ({ plus_until: null, pro_until: null, plus_source: null, auto_renew: null, ...over });
const later = (days: number) => new Date(NOW.getTime() + days * DAY).toISOString();
const soon = () => new Date(Date.now() + 12 * DAY).toISOString();
const ask = async (route: (req: Request) => Promise<Response>, body: Record<string, unknown>) => {
  const res = await route(new Request("https://purifyapp.net/api/admin/gifts", { method: "POST", body: JSON.stringify({ email: ADDRESS, tier: "plus", days: 90, ...body }) }));
  return { status: res.status, body: (await res.json()) as Record<string, unknown> };
};

beforeEach(() => {
  Object.assign(db, { admin: true, limited: false, plan: null, planDown: false, spam: false, subs: null, giftsDown: false, gifts: [], once: [], onceAnswer: { status: "sent" }, logged: [] });
});

describe("the day in the letter", () => {
  const says = (row: GiftPlanRow, tier: "plus" | "pro" = "plus") => giftLetter(row, { tier, days: 90 }, NOW).email?.text.replace(/\u00a0/g, " ") ?? "";

  it("is counted from today for a reader with nothing, and from their own last day for one with time left", () => {
    expect(says(null)).toContain("yours until March 26, 2027.");
    expect(says(plan({ plus_until: later(-5), plus_source: "gift" }))).toContain("yours until March 26, 2027.");
    // Twenty days of an earlier gift come first (lib/gifts/grant.ts).
    expect(says(plan({ plus_until: later(20), plus_source: "gift" }))).toContain("yours until April 15, 2027.");
  });

  it("is Pro's own last day for a gift of Pro", () => {
    expect(says(plan({ plus_until: later(300), plus_source: "comp" }), "pro")).toContain("yours until March 26, 2027.");
  });
});

describe("who gets no letter", () => {
  it("is anyone who pays, since it says that nothing is charged", () => {
    for (const source of ["apple", "google", "stripe"]) {
      expect(giftLetter(plan({ plus_until: later(12), plus_source: source }), { tier: "plus", days: 90 }, NOW)).toEqual({ email: null, why: "pays" });
    }
    // Their plan still renews, whatever an earlier gift wrote as its source.
    expect(giftLetter(plan({ plus_until: later(100), plus_source: "gift", auto_renew: true }), { tier: "plus", days: 90 }, NOW).why).toBe("pays");
    // A plan that has ended is no longer paid for.
    expect(giftLetter(plan({ plus_until: later(-1), plus_source: "google", auto_renew: false }), { tier: "plus", days: 90 }, NOW).why).toBeNull();
  });

  const LIFE = { plus_until: "2999-12-31T00:00:00.000Z", plus_source: "lifetime" };

  it("is a gift of Plus to one who has Plus for life, whose gift has no last day; Pro is a gift to them as to anyone", () => {
    expect(giftLetter(plan(LIFE), { tier: "plus", days: 90 }, NOW)).toEqual({ email: null, why: "for-life" });
    expect(giftLetter(plan(LIFE), { tier: "pro", days: 90 }, NOW).email?.text.replace(/\u00a0/g, " ")).toContain("yours until March 26, 2027.");
    // Beside it they pay for Pro in a store, which writes over the days as it does for anyone.
    expect(giftLetter(plan({ ...LIFE, plus_source: "apple", auto_renew: true, pro_until: later(12) }), { tier: "pro", days: 90 }, NOW).why).toBe("pays");
  });

  it("is one who called an email of ours spam, and their gift still waits for them", async () => {
    db.spam = true;
    expect((await ask(LOOK, {})).body).toEqual({ ok: true, subject: null, html: null, why: "turned-away" });
    expect((await ask(SEND, { letter: true })).body).toMatchObject({ ok: true, letter: "none" });
    expect([db.gifts.length, db.once.length]).toEqual([1, 0]);
  });
});

describe("Pro for one who pays", () => {
  const sub = (over: Record<string, unknown> = {}) => ({ id: "s", store: "app_store", status: "active", auto_renewal_status: "will_renew", current_period_ends_at: Date.now() + 12 * DAY, gives_access: true, entitlements: ["plus"], environment: "production", ownership: "purchased", pending_payment: false, ...over });
  const pro = { entitlements: ["pro", "plus"] };

  it("is told that Pro stands beside their Plus only when RevenueCat says that Plus is all they pay for", async () => {
    // Pro on their row was given before: the row alone would pass for a Pro they pay for.
    db.plan = { plus_until: soon(), pro_until: soon(), plus_source: "apple", auto_renew: true };
    const why = async (subs: unknown[] | null, tier = "pro") => {
      db.subs = subs;
      return (await ask(LOOK, { tier })).body.why;
    };
    expect(await why([sub()])).toBe("pays-plus");
    expect(await why([sub({ store: "play_store" }), sub({ store: "promotional", ...pro })])).toBe("pays-plus");
    // They pay for Pro, will at the trial's end, or do from tomorrow: the store writes over the days.
    for (const theirs of [pro, { ...pro, status: "trialing" }, { ...pro, current_period_ends_at: Date.now() + DAY / 2 }]) expect(await why([sub(theirs)])).toBe("pays");
    // Nobody can say: no answer, nothing at all, a plan with no name, a payment not settled.
    for (const unknown of [null, [], [sub({ entitlements: null })], [sub({ ...pro, status: "in_grace_period" })]]) expect(await why(unknown)).toBe("pays");
    // A gift of Plus is written over whichever of the two they pay for.
    expect(await why([sub()], "plus")).toBe("pays");
    expect(plusAlone([], new Date())).toBe(false);
  });

  it("is a gift like any other once their Plus is turned off: nothing charges them, so its letter is true", async () => {
    // Their row still calls it paid until its last day.
    db.plan = { plus_until: soon(), pro_until: null, plus_source: "apple", auto_renew: false };
    const why = async (subs: unknown[], tier = "pro") => {
      db.subs = subs;
      return (await ask(LOOK, { tier })).body.why;
    };
    const off = { auto_renewal_status: "will_not_renew" };
    for (const subs of [[sub(off)], [sub({ ...off, status: "trialing" })], [sub(off), sub({ store: "promotional", ...pro })]]) expect(await why(subs)).toBeNull();
    expect((await ask(SEND, { tier: "pro", letter: true })).body).toMatchObject({ ok: true, letter: "sent" });
    // Another of theirs charges on, the store does not say, or the plan is only paused or about to change.
    expect(await why([sub(off), sub({ store: "play_store" })])).toBe("pays-plus");
    expect(await why([sub(off), sub({ store: "play_store", status: "in_billing_retry", gives_access: false })])).toBe("pays-plus");
    for (const auto_renewal_status of ["unknown", "will_change_product", "will_pause"]) expect(await why([sub({ auto_renewal_status })]), auto_renewal_status).toBe("pays-plus");
    // Pro turned off, or a gift of Plus: the store's last word still takes the days.
    expect(await why([sub({ ...off, ...pro })])).toBe("pays");
    expect(await why([sub(off)], "plus")).toBe("pays");
    // And one who called an email of ours spam gets none, here too.
    db.spam = true;
    expect(await why([sub(off)])).toBe("turned-away");
  });

  it("tells him what to do when nobody has that address, at both doors alike", async () => {
    const says = [await ask(LOOK, { email: "nobody@example.com" }), await ask(SEND, { email: "nobody@example.com" })];
    expect(says.map((s) => s.status)).toEqual([404, 404]);
    expect(says.map((s) => s.body.error)).toEqual(Array(2).fill("No Purify account uses that email yet. Ask them to sign in once, then send the gift."));
  });

  it("says what is true of each, and no line says Plus of one who may pay for Pro", () => {
    expect(NO_LETTER.pays).not.toMatch(/Plus|Pro/);
    expect(NO_LETTER["pays-plus"]).not.toMatch(/lost/);
  });
});

describe("looking at it first", () => {
  it("shows the letter and makes nothing: no gift, and no email", async () => {
    const { status, body } = await ask(LOOK, {});
    expect(status).toBe(200);
    expect(body.subject).toBe("A gift for you: three months of Plus");
    expect(String(body.html)).toContain("Open your gift");
    expect([db.gifts, db.once, db.logged]).toEqual([[], [], []]);
  });

  it("goes to the signed-in admin's own address alone, marked as a test, and still makes no gift", async () => {
    // An address in the request is the reader's, and is never written to.
    expect((await ask(LOOK, { toMe: true, to: "someone@example.com" })).body).toEqual({ ok: true, to: OWNER });
    expect(db.logged.map((m) => [m.kind, m.to, m.subject])).toEqual([["gift_test", OWNER, "[Test] A gift for you: three months of Plus"]]);
    expect([db.gifts, db.once]).toEqual([[], []]);
  });

  it("says why there is none, and is the admin's alone", async () => {
    db.plan = { plus_until: soon(), pro_until: null, plus_source: "google", auto_renew: true };
    expect((await ask(LOOK, {})).body).toEqual({ ok: true, subject: null, html: null, why: "pays" });
    await ask(LOOK, { toMe: true });
    expect(db.logged).toEqual([]);
    db.admin = false;
    expect((await ask(LOOK, {})).status).toBe(403);
    expect((await ask(LOOK, { toMe: true })).status).toBe(403);
  });
});

describe("sending it", () => {
  it("makes the gift and sends the letter he saw, once, to the reader", async () => {
    const seen = (await ask(LOOK, { message: "Thank you." })).body;
    const { body } = await ask(SEND, { message: "Thank you.", letter: true });
    expect(body).toMatchObject({ ok: true, letter: "sent" });
    expect(db.gifts).toEqual([{ user_id: READER, tier: "plus", days: 90, message: "Thank you.", created_by_email: OWNER }]);
    expect(db.once).toHaveLength(1);
    expect(db.once[0]).toMatchObject({ dedupeKey: "gift_given:gift-1", kind: "gift_given", userId: READER, to: ADDRESS, subject: seen.subject, html: seen.html });
  });

  it("is one gift and one letter when the first answer was lost and he taps again", async () => {
    const giftId = "22222222-2222-4222-8222-222222222222";
    await ask(SEND, { letter: true, giftId });
    db.onceAnswer = { status: "duplicate" };
    expect(await ask(SEND, { letter: true, giftId })).toMatchObject({ status: 200, body: { ok: true, letter: "duplicate" } });
    expect(db.gifts).toHaveLength(1);
    expect(new Set(db.once.map((m) => m.dedupeKey))).toEqual(new Set([`gift_given:${giftId}`]));
    // An id that is another reader's gift is refused, and nothing is sent for it.
    db.gifts[0].user_id = "33333333-3333-4333-8333-333333333333";
    db.once = [];
    expect((await ask(SEND, { letter: true, giftId })).status).toBe(500);
    expect([db.gifts.length, db.once.length]).toEqual([1, 0]);
  });

  it("sends none when the door that asks did not show one: a gift beside a reply or a refund", async () => {
    expect((await ask(SEND, {})).body).toMatchObject({ ok: true, letter: "none" });
    expect(db.gifts).toHaveLength(1);
    expect(db.once).toEqual([]);
  });

  it("makes the gift of a member who pays with no letter, whatever the door asks", async () => {
    db.plan = { plus_until: soon(), pro_until: null, plus_source: "apple", auto_renew: true };
    expect((await ask(SEND, { letter: true })).body).toMatchObject({ ok: true, letter: "none" });
    expect(db.gifts).toHaveLength(1);
    expect(db.once).toEqual([]);
  });

  it("is the admin's alone: to anyone else it answers no, and makes and sends nothing", async () => {
    db.admin = false;
    for (const letter of [true, false]) expect(await ask(SEND, { letter })).toEqual({ status: 403, body: { error: "Forbidden" } });
    expect([db.gifts, db.once]).toEqual([[], []]);
  });

  it("says in plain words that a gift was not made, and never in the database's own", async () => {
    db.giftsDown = true;
    const said = vi.spyOn(console, "error").mockImplementation(() => {});
    const { status, body } = await ask(SEND, { letter: true });
    expect([status, body.error, db.once.length]).toEqual([500, "The gift was not made. Nothing was sent. Try again.", 0]);
    expect(String(said.mock.calls)).toContain("57014");
    said.mockRestore();
  });

  it("makes no gift when their plan cannot be read, and says so when the email does not go", async () => {
    db.planDown = true;
    expect((await ask(SEND, { letter: true })).status).toBe(503);
    expect(db.gifts).toEqual([]);
    db.planDown = false;
    db.onceAnswer = { status: "failed" };
    expect((await ask(SEND, { letter: true })).body).toMatchObject({ ok: true, letter: "failed" });
    expect(db.gifts).toHaveLength(1);
  });
});
