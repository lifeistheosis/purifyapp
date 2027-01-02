import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// A made-up account behind made-up answers: what is asked of it, and what is made of what it says.
const asked: string[][] = [];
const state = vi.hoisted(() => ({
  user: null as null | { id: string; created_at: string; user_metadata: { display_name: string } },
  rows: { days: ["2026-10-04", "2026-10-04", "2026-10-05"], prayed: 7, plans: [] as [string, string][], fails: false, late: 0 },
  profile: {} as Record<string, unknown>,
  api: {} as Record<string, unknown>,
}));

vi.mock("@/lib/supabase/localSession", () => ({ readLocalSessionUser: () => state.user }));
vi.mock("@/lib/accounts/gate", () => ({ deviceMatchesAccount: () => true }));
vi.mock("@/lib/profile/client", () => ({ fetchMyProfile: async () => ({ ok: true, profile: state.profile }) }));
vi.mock("@/lib/api/client", () => ({
  apiFetch: async (path: string) => {
    const found = Object.entries(state.api).find(([at]) => path.startsWith(at));
    return { ok: !!found, json: async () => found?.[1] };
  },
}));
vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    from: (table: string) => {
      const said = [table];
      asked.push(said);
      const q: Record<string, unknown> = {};
      for (const name of ["select", "retry", "eq", "gte", "lte", "not", "neq", "like", "order", "range", "returns"])
        q[name] = (...args: unknown[]) => {
          if (name !== "returns") said.push(`${name} ${args.map((a) => (typeof a === "object" ? "counted" : String(a))).join(" ")}`);
          return q;
        };
      q.then = (done: (v: unknown) => unknown) => {
        const { days, prayed, plans, fails, late } = state.rows;
        if (fails) return Promise.resolve({ data: null, count: null, error: { message: "no connection" } }).then(done);
        const data = said.some((s) => s.includes("counted")) ? null : said.some((s) => s.startsWith("like")) ? plans.map(([rule_id, prayed_on]) => ({ rule_id, prayed_on })) : days.map((prayed_on) => ({ prayed_on }));
        return new Promise((go) => (late ? setTimeout(go, late) : go(null))).then(() => ({ data, count: prayed, error: null })).then(done);
      };
      return q;
    },
  }),
}));

const words: Record<string, string> = { "plans.psalter.name": "The Psalter by kathisma", "bible.books.john": "John" };
const t = (key: string) => words[key] ?? key;
const store = new Map<string, string>();

describe("finding a reader's 2026", () => {
  beforeEach(() => {
    asked.length = 0;
    store.clear();
    const local = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k), key: (i: number) => [...store.keys()][i] ?? null, get length() { return store.size; } };
    vi.stubGlobal("window", { localStorage: local, dispatchEvent: () => true, addEventListener: () => {}, setTimeout, clearTimeout });
    vi.stubGlobal("localStorage", local);
    state.user = { id: "u1", created_at: "2026-06-09T15:00:00Z", user_metadata: { display_name: "Catherine Of Somewhere" } };
    state.rows = { days: ["2026-10-04", "2026-10-04", "2026-10-05"], prayed: 7, plans: [["plan:psalter", "2026-11-02"], ["plan:psalter", "2026-12-02"], ["plan:gone", "2026-11-03"]], fails: false, late: 0 };
    state.profile = { patronSaint: { slug: "catherine-of-alexandria" }, hiddenBadges: ["lent"], allBadges: [{ id: "plus", since: null }, { id: "psalter", since: "2026-11-02T12:00:00Z" }, { id: "lent", since: "2026-06-10T12:00:00Z" }, { id: "gospels", since: "2027-02-01T12:00:00Z" }, { id: "not-yet-made", since: "2026-11-02T12:00:00Z" }] };
    state.api = { "/api/wrapped": { given: { amens: 4, words: 1, greetings: -2 } } };
    vi.stubGlobal("navigator", { onLine: true });
    vi.resetModules();
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] });
  });
  afterEach(() => void vi.useRealTimers());
  /** What was found, and after how long. */
  const timed = async () => {
    const { gather } = await import("../gather");
    const from = Date.now();
    const found = gather(t).then((what) => ({ what, ms: Date.now() - from }));
    await vi.runAllTimersAsync();
    return found;
  };
  const gather = async () => (await timed()).what;

  it("is nobody's without an account, and asks for nothing", async () => {
    state.user = null;
    expect(await gather()).toBeNull();
    expect(asked).toEqual([]);
  });

  it("puts the year together", async () => {
    store.set("purify:bookmarks", JSON.stringify([{ id: "v", kind: "bible-verse", book: "john", bookName: "John", chapter: 1, verse: 5, label: "John 1:5", addedAt: Date.parse("2026-11-02T12:00:00Z") }]));
    state.api["/api/bible/verse"] = { verses: [{ n: 5, text: " And the light shineth in darkness. " }] };
    expect(await gather()).toEqual({
      name: "Catherine",
      joined: "2026-06-09",
      days: ["2026-10-04", "2026-10-05"],
      prayed: 7,
      // Once, on the day it was first read through; a plan the app no longer has is not named.
      finished: [{ plan: "psalter", day: "2026-11-02" }],
      kept: { verses: 1, marks: 0, notes: 0, saints: 0, verse: { text: "And the light shineth in darkness.", label: "John 1:5" } },
      patron: "catherine-of-alexandria",
      given: { amens: 4, words: 1, greetings: 0 },
      // Not the subscription, not the one they keep hidden, not another year's.
      badges: ["psalter"],
    });
  });

  it("never asks which prayer it was", async () => {
    await gather();
    expect(asked).toHaveLength(3);
    for (const said of asked) {
      expect(said).toContain("eq user_id u1");
      expect(said).toContain("gte prayed_on 2026-01-01");
      expect(said).toContain("lte prayed_on 2026-12-31");
      if (said.some((s) => /^select .*rule_id/.test(s))) expect(said).toContain("like rule_id plan:%");
    }
    // The marks of a day and of a plan are no prayers, and neither is the day's reading.
    expect(asked.find((said) => said.some((s) => s.includes("counted")))).toEqual(expect.arrayContaining(["not rule_id like day:%", "not rule_id like plan:%", "neq rule_id readings"]));
  });

  it("goes without what the website does not answer yet", async () => {
    state.api = {};
    expect(await gather()).toMatchObject({ prayed: 7, given: { amens: 0, words: 0, greetings: 0 } });
  });

  it("without a connection shows the year as it was last found, and says so when it never was", async () => {
    state.rows.fails = true;
    expect(await gather()).toBe("away");
    state.rows.fails = false;
    const found = await gather();
    state.rows.fails = true;
    expect(await gather()).toEqual(found);
    // Another account on this phone is not shown it.
    state.user = { ...state.user!, id: "u2" };
    expect(await gather()).toBe("away");
  });

  it("asks a network that fails twice, and waits no longer than that", async () => {
    state.rows.fails = true;
    const { what, ms } = await timed();
    expect(what).toBe("away");
    expect(ms).toBeLessThan(1000);
    expect(asked).toHaveLength(6);
    // And the client does not try by itself, behind it.
    for (const said of asked) expect(said).toContain("retry false");
  });

  it("asks nothing of a phone that knows it has no connection", async () => {
    vi.stubGlobal("navigator", { onLine: false });
    expect(await timed()).toEqual({ what: "away", ms: 0 });
    expect(asked).toEqual([]);
  });

  it("plays what it found before when the newer one is slow, and keeps that for the next time", async () => {
    state.rows.late = 8000;
    // The first time there is nothing else to show: it is waited for.
    const first = await timed();
    expect(first.what).toMatchObject({ prayed: 7 });
    expect(first.ms).toBe(8000);
    state.rows.prayed = 9;
    const second = await timed();
    expect(second.what).toMatchObject({ prayed: 7 });
    expect(second.ms).toBe(3000);
    state.rows.fails = true;
    expect(await gather()).toMatchObject({ prayed: 9 });
  });
});
