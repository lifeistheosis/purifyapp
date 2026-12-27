// Opening a gift, on the server. What would go wrong if this broke: a member who pays, or has Plus for life, opens a
// gift in the moment their plan cannot be read, and their own time is written over with the gift's days alone; a plan
// they buy in that same moment is written away (audit F-66); or the apps in the stores, which open gifts through this
// same address, are told no for a gift already opened.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { grantColumns, proColumns, type HeldPlans } from "@/lib/billing/webhookGrant";

type Row = HeldPlans & { is_supporter: boolean; auto_renew: boolean | null };
type Goes = "before" | "after" | "ok";

const db = vi.hoisted(() => ({
  user: { id: "11111111-1111-4111-8111-111111111111" } as { id: string } | null,
  gift: { tier: "plus", days: 90 },
  plan: null as Record<string, unknown> | null,
  planDown: false,
  /** The mark on the gift, written by the tap that opened it. None while it waits. */
  mark: null as string | null,
  get waiting() {
    return this.mark === null;
  },
  set waiting(is: boolean) {
    this.mark = is ? null : "2026-12-26T00:00:00.000000Z";
  },
  /** What was written on the row, as it was asked for. */
  written: [] as Record<string, unknown>[],
  /** What goes wrong, one for each call of that name: "before" it is done, or "after", when only its answer is lost. */
  marks: [] as ("before" | "after" | "ok")[],
  looks: [] as ("before" | "after" | "ok")[],
  writes: [] as ("before" | "after" | "ok")[],
  /** The same for each reading of the plan, where the answer is all there is to lose. */
  reads: [] as ("before" | "ok")[],
  /** How many calls the database has had, and what another hand does to the row just before one of them. */
  calls: 0,
  meanwhile: null as { before: number; does: () => void } | null,
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/security/ratelimit", () => ({ rateLimited: async () => false, ipKey: () => "x" }));
vi.mock("@/lib/supabase/server", () => ({ createClientFromRequest: async () => ({ auth: { getUser: async () => ({ data: { user: db.user } }) } }) }));
vi.mock("@/lib/supabase/admin", () => {
  const GIFT = "00000000-0000-4000-8000-000000000001";
  const lost = { data: null, error: { message: "no answer" } };
  const called = () => {
    if (db.meanwhile?.before === db.calls) db.meanwhile.does();
    db.calls += 1;
  };
  /** The one gift, as the table keeps it: read, or changed where everything that is asked of it holds. */
  const gifts = () => {
    const asked: Record<string, unknown> = {};
    let change: { claimed_at: string | null } | null = null;
    const run = async () => {
      called();
      // Every call names the gift, its reader and the mark it is about: none, or its own.
      expect([asked.id, asked.user_id, "claimed_at" in asked]).toEqual([GIFT, db.user?.id, true]);
      const goes = (change?.claimed_at ? db.marks : change ? [] : db.looks).shift() ?? "ok";
      if (goes === "before") return lost;
      const hit = asked.claimed_at === db.mark;
      if (hit && change) db.mark = change.claimed_at;
      return goes === "after" ? lost : { data: hit ? [{ ...db.gift }] : [], error: null };
    };
    const only = (column: string, is: unknown) => ((asked[column] = is), where);
    const where = {
      eq: only,
      is: only,
      select: () => where,
      update: (row: { claimed_at: string | null }) => ((change = row), where),
      then: (yes: (answer: unknown) => unknown, no: (why: unknown) => unknown) => run().then(yes, no),
    };
    return where;
  };
  /** Their one row, as the table keeps it: read, changed where it stands, or made when there is none. */
  const entitlements = () => {
    const only: ((row: Record<string, unknown>) => boolean)[] = [];
    const at = (day: unknown) => (day === null ? null : Date.parse(String(day)));
    const where = {
      eq: (column: string, is: unknown) => {
        if (column === "user_id") expect(is).toBe(db.user?.id);
        else only.push((row) => is !== null && at(row[column]) === at(is));
        return where;
      },
      is: (column: string, is: null) => (only.push((row) => row[column] === is), where),
      maybeSingle: async () => {
        called();
        return db.planDown || db.reads.shift() === "before" ? { data: null, error: { message: "down" } } : { data: db.plan && { ...db.plan }, error: null };
      },
      select: async () => ({ data: [] as Record<string, unknown>[], error: null as { message: string } | null }),
    };
    return {
      select: () => where,
      update: (values: Record<string, unknown>) => {
        where.select = async () => {
          called();
          const goes = db.writes.shift() ?? "ok";
          if (goes === "before") return { data: [], error: lost.error };
          if (!db.plan || !only.every((holds) => holds(db.plan!))) return { data: [], error: null };
          db.written.push(values);
          Object.assign(db.plan, values);
          return goes === "after" ? { data: [], error: lost.error } : { data: [{ ...db.plan }], error: null };
        };
        return where;
      },
      insert: async (values: Record<string, unknown>) => {
        called();
        const goes = db.writes.shift() ?? "ok";
        if (goes === "before") return lost;
        if (db.plan) return { error: { code: "23505", message: "it is there already" } };
        db.written.push(values);
        db.plan = { is_supporter: false, plus_until: null, plus_source: null, pro_until: null, auto_renew: null, ...values };
        return goes === "after" ? lost : { error: null };
      },
    };
  };
  return {
    createAdminClient: () => ({
      from: (table: string) => (table === "gifts" ? gifts() : entitlements()),
    }),
  };
});

import { POST } from "@/app/api/gifts/claim/route";

const DAY = 86_400_000;
const open = async () => {
  const res = await POST(new Request("https://purifyapp.net/api/gifts/claim", { method: "POST", body: JSON.stringify({ giftId: "00000000-0000-4000-8000-000000000001" }) }));
  return { status: res.status, body: (await res.json()) as Record<string, unknown> };
};
const days = (iso: unknown) => Math.round((Date.parse(String(iso)) - Date.now()) / DAY);
const ahead = (n: number) => new Date(Date.now() + n * DAY).toISOString();
const row = (plan: Partial<Row>): Row => ({ is_supporter: true, plus_until: null, plus_source: null, pro_until: null, auto_renew: null, updated_at: null, ...plan });
/** What they hold, in days from now: Plus, then Pro. */
const held = () => [db.plan?.plus_until, db.plan?.pro_until].map((day) => (day ? Math.max(0, days(day)) : 0));

beforeEach(() => {
  Object.assign(db, { user: { id: "11111111-1111-4111-8111-111111111111" }, gift: { tier: "plus", days: 90 }, plan: null, planDown: false, waiting: true, written: [], marks: [], looks: [], writes: [], reads: [], calls: 0, meanwhile: null });
});

describe("opening a gift", () => {
  it("adds its days to the time a member still has, and leaves Plus for life for life", async () => {
    db.plan = row({ plus_until: ahead(12), plus_source: "google" });
    expect(days((await open()).body.plusUntil)).toBe(102);
    expect(db.plan).toMatchObject({ is_supporter: true, plus_source: "gift" });
    Object.assign(db, { waiting: true, plan: row({ plus_until: "2999-12-31T00:00:00.000Z", plus_source: "lifetime" }) });
    expect(new Date(String((await open()).body.plusUntil)).getUTCFullYear()).toBeGreaterThanOrEqual(2999);
  });

  it("is the first plan they have had: the row is made, with its days", async () => {
    expect((await open()).body).toMatchObject({ ok: true, tier: "plus", proUntil: null });
    expect(held()).toEqual([90, 0]);
    Object.assign(db, { waiting: true, plan: null, gift: { tier: "pro", days: 30 } });
    expect(days((await open()).body.proUntil)).toBe(30);
    expect(held()).toEqual([30, 30]);
  });

  it("writes nothing and opens nothing while their plan cannot be read: the gift still waits, and the next try opens it", async () => {
    Object.assign(db, { planDown: true, plan: row({ plus_until: ahead(300), plus_source: "google" }) });
    expect((await open()).status).toBe(500);
    // One look at their plan, and nothing after it: the gift was never touched.
    expect([db.waiting, db.written, db.calls]).toEqual([true, [], 1]);
    db.planDown = false;
    expect(days((await open()).body.plusUntil)).toBe(390);
  });

  it("answers yes to one opened before, with their true last day, and adds nothing", async () => {
    const first = (await open()).body.plusUntil;
    expect(await open()).toEqual({ status: 200, body: { ok: true, alreadyClaimed: true, plusUntil: first, proUntil: null } });
    expect(db.written).toHaveLength(1);
  });

  describe("when a step of it fails (audit F-54)", () => {
    const twelve = (plus_source = "google") => row({ plus_until: ahead(12), plus_source });
    beforeEach(() => {
      vi.spyOn(console, "error").mockImplementation(() => {});
      vi.spyOn(console, "warn").mockImplementation(() => {});
    });
    afterEach(() => vi.restoreAllMocks());

    it("is tried once more, and one answer lost on the way costs them nothing and adds nothing twice", async () => {
      const ways: { marks?: Goes[]; looks?: Goes[]; writes?: Goes[]; reads?: Goes[] }[] = [
        { marks: ["before"] },
        { marks: ["after"] },
        { writes: ["before"] },
        { writes: ["after"] },
        { writes: ["after", "after"] },
        // Written, with the answer lost, and then the row could not be looked at again: the plan, read last of all, says it is there.
        { writes: ["after"], reads: ["ok", "ok", "before"] },
      ];
      for (const once of ways) for (const source of ["google", "gift"]) for (const tier of ["plus", "pro"]) {
        Object.assign(db, { gift: { tier, days: 90 }, plan: twelve(source), waiting: true, written: [], marks: [], writes: [], reads: [], ...structuredClone(once) });
        const { status, body } = await open();
        const want = tier === "pro" ? [90, 90] : [102, 0];
        expect([JSON.stringify(once), source, status, days(body.plusUntil), body.proUntil ? days(body.proUntil) : 0, held(), db.waiting, db.written.length]).toEqual([JSON.stringify(once), source, 200, ...want, want, false, 1]);
      }
    });

    it("is never answered as a yes when the days are not there: it waits again, and the next tap opens it whole", async () => {
      const never: { marks?: Goes[]; looks?: Goes[]; writes?: Goes[]; reads?: Goes[] }[] = [
        { writes: ["before", "before"] },
        { marks: ["before", "before"] },
        { marks: ["after", "before"] },
        { marks: ["after"], looks: ["before"] },
        // Their row could not be looked at, so nothing was ever sent: it waits again, whatever the last look says.
        { reads: ["ok", "before", "before"] },
        { reads: ["ok", "before", "before", "before"] },
      ];
      for (const down of never) {
        Object.assign(db, { plan: twelve(), waiting: true, marks: [], looks: [], writes: [], reads: [], ...structuredClone(down) });
        expect([(await open()).status, db.waiting, days(db.plan?.plus_until)]).toEqual([500, true, 12]);
        expect([days((await open()).body.plusUntil), days(db.plan?.plus_until)]).toEqual([102, 102]);
      }
    });

    it("is named in the log wherever its days are taken to be there", async () => {
      // On the second try, and when the plan is read last of all.
      for (const reads of [[], ["ok", "ok", "before"]] as Goes[][]) {
        vi.mocked(console.warn).mockClear();
        Object.assign(db, { plan: twelve(), waiting: true, writes: ["after"], reads });
        expect((await open()).status).toBe(200);
        expect(vi.mocked(console.warn).mock.calls.flat().join(" ")).toMatch(/00000000-0000-4000-8000-000000000001 .* not added again/);
      }
      // And nothing is said of a gift that went on at the first try.
      vi.mocked(console.warn).mockClear();
      Object.assign(db, { plan: twelve(), waiting: true, writes: [], reads: [] });
      expect([(await open()).status, vi.mocked(console.warn).mock.calls]).toEqual([200, []]);
    });

    it("is left as it is when nobody can say whether the days are there", async () => {
      db.plan = twelve();
      const plan = vi.spyOn(db.writes, "shift").mockImplementation(() => {
        db.planDown = true;
        return "before";
      });
      expect([(await open()).status, db.waiting]).toEqual([500, false]);
      plan.mockRestore();
    });
  });

  it("is refused to someone signed out, and the gift still waits", async () => {
    db.user = null;
    expect((await open()).status).toBe(401);
    expect(db.waiting).toBe(true);
  });
});

// The webhook writes on the same row, in the same moment (lib/billing/webhookGrant.ts). Each case is played with the
// store's word landing before each call that the opening makes, and after the last of them.
describe("a store's word that lands while a gift is opened (audit F-66)", () => {
  /** The word itself, written as the webhook writes it. */
  const word = (source: string, until: number, pro = false) => (): void => {
    const says = { until: ahead(until), source };
    const now = (db.plan ?? row({ is_supporter: false })) as Row;
    db.plan = { ...now, ...(pro ? proColumns(says, now, new Date()) : grantColumns({ isPro: false, ...says })) };
  };
  /** Played once for each place where the word can land. What they hold is asked right after the opening. */
  const wherever = async (tier: "plus" | "pro", plan: () => Row | null, does: () => void, look: (at: number) => void) => {
    let calls = 1;
    for (let before = 0; before <= calls; before += 1) {
      Object.assign(db, { gift: { tier, days: 90 }, plan: plan(), waiting: true, written: [], marks: [], writes: [], calls: 0, meanwhile: { before, does } });
      expect([before, (await open()).status]).toEqual([before, 200]);
      calls = db.calls;
      if (before === calls) does();
      look(before);
    }
    // Reading the plan, marking the gift, and the row read and written: four at the least.
    expect(calls).toBeGreaterThanOrEqual(4);
  };
  const [none, google] = [() => null, (n: number) => () => row({ plus_until: ahead(n), plus_source: "google" })];
  /** Pro, and Plus to the same day, as a word about Pro writes them: the clock is read once for both. */
  const both = (n: number) => () => {
    const day = ahead(n);
    return row({ plus_until: day, pro_until: day, plus_source: "google" });
  };

  it("Pro just bought, and a gift of Plus: the Pro stands, and the day it writes is never one of Pro", async () => {
    for (const plan of [none, google(12), google(300)]) await wherever("plus", plan, word("stripe", 30, true), (at) => {
      expect([at, held()[1]]).toEqual([at, 30]);
      for (const w of db.written) expect(Object.keys(w).filter((c) => !["user_id", "updated_at"].includes(c)).sort()).toEqual(["plus_source", "plus_until"]);
    });
  });

  it("Plus just bought or renewed: what was paid for stands, with the gift's days on top of it", async () => {
    for (const [plan, until] of [[none, 365], [none, 30], [google(12), 42]] as const) await wherever("plus", plan, word("google", until), (at) => {
      // After the last call the gift is on the row already, and the store writes over it: that is F-53.
      expect([at, until, held()[0]]).toEqual([at, until, at === db.calls ? until : until + 90]);
    });
  });

  it("what was refunded just then does not come back", async () => {
    await wherever("plus", google(300), word("google", 0), (at) => expect([at, held()[0]]).toEqual([at, at === db.calls ? 0 : 90]));
    await wherever("pro", both(300), word("google", 0, true), (at) => expect([at, held()]).toEqual([at, at === db.calls ? [0, 0] : [90, 90]]));
  });

  it("a gift of Pro goes on top of a Pro that was just bought, and cuts no Plus", async () => {
    await wherever("pro", none, word("google", 365, true), (at) => expect([at, held()]).toEqual([at, at === db.calls ? [365, 365] : [455, 455]]));
    await wherever("pro", none, word("google", 365), (at) => expect([at, held()]).toEqual([at, [365, 90]]));
    // A shorter Pro under a longer Plus changes the day of Pro alone, so that day too is looked at as the gift is written.
    // (After the last call the row is named for the gift, and a word about Pro writes both: the year comes back when Pro is over, F-61.)
    await wherever("pro", google(300), word("stripe", 200, true), (at) => expect([at, held()]).toEqual([at, at === db.calls ? [200, 200] : [300, 290]]));
  });

  it("another gift opened just then counts too", async () => {
    const other = () => void (db.plan = { ...((db.plan ?? row({})) as Row), plus_until: ahead(Math.max(0, db.plan?.plus_until ? days(db.plan.plus_until) : 0) + 30), plus_source: "gift" });
    for (const [plan, had] of [[none, 0], [google(12), 12]] as const) await wherever("plus", plan, other, (at) => expect([at, held()[0]]).toEqual([at, had + 120]));
  });

  // What is there may be the gift's own days, or not. Each word is played at every place, with either answer lost.
  it.each([
    { word: "their Plus is renewed", plan: google(12), does: word("google", 42), plus: [132, 0], pro: [90, 90] },
    { word: "their Plus is refunded", plan: google(300), does: word("google", 0), plus: [90, 0], pro: [90, 90] },
    { word: "a year of Plus is bought", plan: none, does: word("google", 365), plus: [455, 0], pro: [365, 90] },
    { word: "a month of Pro is bought", plan: none, does: word("stripe", 30, true), plus: [120, 30], pro: [120, 120] },
    { word: "a month of Pro is bought by one who has Plus for good", plan: () => row({ plus_until: ahead(26_000), plus_source: "legacy" }), does: word("stripe", 30, true), plus: [26_090, 30], pro: [26_000, 120] },
    { word: "their Pro is refunded", plan: both(300), does: word("google", 0, true), plus: [90, 0], pro: [90, 90] },
    { word: "another gift is opened", plan: google(12), does: (): void => void (db.plan = { ...db.plan, plus_until: ahead(days(db.plan?.plus_until) + 30), plus_source: "gift" }), plus: [132, 0], pro: [120, 90], before: { pro: [90, 90] } },
  ])("an answer is lost, and $word just then: the gift counts once, and nothing refunded comes back", async ({ plan, does, before: other, ...want }) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(console, "warn").mockImplementation(() => {});
    for (const lost of [{ writes: ["after"] }, { marks: ["after"] }] as { writes?: Goes[]; marks?: Goes[] }[]) for (const tier of ["plus", "pro"] as const) {
      let calls = 1;
      for (let before = 0; before < calls; before += 1) {
        Object.assign(db, { gift: { tier, days: 90 }, plan: plan(), waiting: true, marks: [], writes: [], ...structuredClone(lost), calls: 0, meanwhile: { before, does } });
        expect([before, (await open()).status]).toEqual([before, 200]);
        calls = db.calls;
        if (before >= calls) break; // It was through before the word could land.
        const ends = [want[tier], ...(tier === "pro" && other ? [other.pro] : [])];
        expect(ends, `${tier}, ${JSON.stringify(lost)}, at ${before}`).toContainEqual(held());
      }
      expect(calls).toBeGreaterThanOrEqual(5);
    }
    vi.restoreAllMocks();
  });

  it("the box is told the days that stand, spelled as before", async () => {
    Object.assign(db, { meanwhile: { before: 3, does: word("google", 365, true) } });
    const { body } = await open();
    expect([days(body.plusUntil), days(body.proUntil)]).toEqual([455, 365]);
    // The day of a year of Plus bought while the gift's own answer was lost, not the ninety days of the gift.
    vi.spyOn(console, "error").mockImplementation(() => {});
    Object.assign(db, { gift: { tier: "pro", days: 90 }, plan: null, waiting: true, writes: ["after"], calls: 0, meanwhile: { before: 4, does: word("google", 365) } });
    expect(days((await open()).body.plusUntil)).toBe(365);
    vi.restoreAllMocks();
    Object.assign(db, { plan: row({ plus_until: "2099-12-31T00:00:00+00:00", plus_source: "legacy" }), waiting: true, meanwhile: null });
    expect((await open()).body.plusUntil).toBe("2099-12-31T00:00:00.000Z");
  });
});

// A double tap, or the box open on two devices. Only one of them marks the gift, and the mark says which: that one
// writes its days, or puts it back, and the other leaves both alone.
describe("two taps on one gift", () => {
  const had = () => row({ plus_until: ahead(12), plus_source: "google" });
  /** The other tap, up to where it has marked the gift, or until its days are written too. */
  const other = (wrote: boolean) => () => void Object.assign(db, { waiting: false, ...(wrote ? { plan: { ...(db.plan ?? row({})), plus_until: ahead((db.plan ? 12 : 0) + 90), plus_source: "gift" } } : {}) });
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });
  afterEach(() => vi.restoreAllMocks());

  it("this one had no answer at first, and the other has marked it since: its days are the other's to write, once", async () => {
    for (const wrote of [true, false]) for (const plan of [null, had()]) {
      Object.assign(db, { plan, waiting: true, written: [], marks: ["before"], calls: 0, meanwhile: { before: 2, does: other(wrote) } });
      const { status, body } = await open();
      expect([wrote, status, body.alreadyClaimed, held()[0], db.written.length]).toEqual([wrote, 200, true, (plan ? 12 : 0) + (wrote ? 90 : 0), 0]);
    }
  });

  it("this one fails for good, between the other's two steps: the other's mark stays, so the gift is not opened again", async () => {
    for (const marks of [["before", "before"], ["before", "after"]] as Goes[][]) {
      Object.assign(db, { plan: had(), waiting: true, written: [], marks, calls: 0, meanwhile: { before: 2, does: other(false) } });
      expect([(await open()).status, db.waiting, db.written.length]).toEqual([500, false, 0]);
    }
  });

  it("the mark is the second it was opened in, and no two are the same", async () => {
    const marks = new Set<string>();
    for (let n = 0; n < 200; n += 1) {
      const at = Date.now();
      Object.assign(db, { plan: null, waiting: true });
      await open();
      expect(db.mark).toMatch(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{6}Z$/);
      expect(Math.abs(Date.parse(db.mark!) - at)).toBeLessThan(2000);
      marks.add(db.mark!);
    }
    expect(marks.size).toBeGreaterThan(198);
  });
});

describe("two gifts of one length", () => {
  it("one opened a second before, by a reader with no plan, is not taken for this one, whose first write was lost", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const before = () => void (db.plan = row({ plus_until: new Date(Date.now() - 1000 + 90 * DAY).toISOString(), plus_source: "gift" }));
    Object.assign(db, { plan: null, writes: ["before"], calls: 0, meanwhile: { before: 4, does: before } });
    expect([(await open()).status, held()]).toEqual([200, [180, 0]]);
    vi.restoreAllMocks();
  });
});
