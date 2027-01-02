import { beforeEach, describe, expect, it, vi } from "vitest";

import type { Found } from "../year";

// A made-up reader on a made-up phone: who is signed in, what the phone keeps, what the account says when it is asked.
const now = vi.hoisted(() => ({
  user: null as null | { id: string; created_at: string; user_metadata: Record<string, unknown> },
  native: true,
  store: null as null | string,
  onboarded: true,
  since: "2026-06-09" as string | null,
  resume: null as null | string,
  testing: false,
  matches: true,
  seen: "2.1" as string | null,
  test: false,
  found: null as null | Found | "away",
  account: {} as Record<string, unknown>,
  told: [] as unknown[],
  asked: 0,
}));
vi.mock("@/lib/build/testBuild", () => ({ get TEST_BUILD() { return now.test; } }));
vi.mock("@/lib/supabase/localSession", () => ({ readLocalSessionUser: () => now.user }));
vi.mock("@/lib/supabase/client", () => ({ createClient: () => ({ auth: { updateUser: async (what: unknown) => void now.told.push(what) } }) }));
vi.mock("@/lib/supabase/askWho", () => ({ askWho: async () => (now.asked++, { data: { user: now.found === "away" ? null : { ...now.user, user_metadata: now.account } } }) }));
vi.mock("@/lib/accounts/gate", () => ({ deviceMatchesAccount: () => now.matches }));
vi.mock("@/lib/onboarding/state", () => ({ isOnboarded: () => now.onboarded, readOnboardedDay: () => now.since, readResumeStage: () => now.resume }));
vi.mock("@/lib/onboarding/testing", () => ({ isTesting: () => now.testing }));
vi.mock("@/lib/platform/native", () => ({ isNativeClient: () => now.native }));
vi.mock("@/lib/platform/mobileWeb", () => ({ mobileStore: () => now.store }));
vi.mock("@/lib/whatsNew/seenStore", () => ({ getSeenSnapshot: () => now.seen }));
vi.mock("../gather", () => ({ gather: async () => now.found }));

const kept = new Map<string, string>();
const reader = (made = "2026-06-09T15:00:00Z") => ({ id: "u1", created_at: made, user_metadata: {} });
const year = (days: string[], joined: string | null = null) => ({ days, joined }) as unknown as Found;
const on = (day: string) => vi.setSystemTime(new Date(`${day}T12:00:00`));
const KEY = "purify.played.wrapped2026";
const META = "purify_played_wrapped2026";

beforeEach(() => {
  Object.assign(now, { user: reader(), native: true, store: null, onboarded: true, since: "2026-06-09", resume: null, testing: false, matches: true, seen: "2.1", test: false, found: year(["2026-10-04"]), account: {}, told: [], asked: 0 });
  kept.clear();
  vi.stubGlobal("localStorage", { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v) });
  vi.useFakeTimers({ toFake: ["Date"] });
  on("2027-07-01");
  vi.resetModules();
});
const load = () => import("../byItself");
const t = (key: string) => key;

describe("Purify Wrapped by itself", () => {
  it("plays once for an account: kept on this phone and told to the account", async () => {
    const { isDue, markPlayed } = await load();
    expect(isDue("/")).toBe(true);
    expect(markPlayed()).toBe(true);
    expect([...kept]).toEqual([[KEY, "2027-07-01"]]);
    expect(now.told).toEqual([{ data: { [META]: "2027-07-01" } }]);
    on("2027-07-02");
    expect(isDue("/")).toBe(false);
  });

  it("from the day it opens to the end of that year, and over Today alone", async () => {
    const { isDue } = await load();
    for (const [day, due] of [["2027-06-30", false], ["2027-07-01", true], ["2027-12-31", true], ["2028-01-01", false]] as const) {
      on(day);
      expect(isDue("/"), day).toBe(due);
    }
    on("2027-07-01");
    for (const page of ["/prayers", "/prayers/today", "/account/", "/wrapped"]) expect(isDue(page), page).toBe(false);
  });

  it("the account remembers, wherever it played", async () => {
    now.user!.user_metadata[META] = "2027-07-01";
    const { isDue } = await load();
    on("2027-07-03");
    expect(isDue("/")).toBe(false);
  });

  it("what the account did not hear goes to it with the next open, and once", async () => {
    kept.set(KEY, "2027-07-01");
    const { isDue } = await load();
    on("2027-07-05");
    expect(isDue("/")).toBe(false);
    expect(isDue("/")).toBe(false);
    expect(now.told).toEqual([{ data: { [META]: "2027-07-01" } }]);
  });

  it("with nobody signed in it is Purify's own year, and plays again for their own once they are", async () => {
    now.user = null;
    const { isDue, markPlayed } = await load();
    expect(isDue("/")).toBe(true);
    markPlayed();
    expect(kept.get(KEY)).toBe("2027-07-01 ours");
    expect(now.told).toEqual([]);
    expect(isDue("/")).toBe(false);
    now.user = reader();
    expect(isDue("/")).toBe(true);
    markPlayed();
    expect(kept.get(KEY)).toBe("2027-07-01");
    now.user = null;
    expect(isDue("/"), "signed out again").toBe(false);
  });

  it("leaves a newcomer their first week", async () => {
    const { isDue } = await load();
    now.user = reader("2027-06-28T09:00:00Z");
    expect(isDue("/")).toBe(false);
    on("2027-07-05");
    expect(isDue("/")).toBe(true);
    now.user = null;
    now.since = "2027-07-01";
    expect(isDue("/")).toBe(false);
    now.since = null;
    expect(isDue("/"), "a phone from before that day was kept").toBe(true);
    // A new phone of an old reader is no newcomer's.
    now.user = reader();
    now.since = "2027-07-05";
    expect(isDue("/")).toBe(true);
  });

  it("waits for the first steps, for the phone to be theirs, and never comes in a test or a walk", async () => {
    const { isDue } = await load();
    for (const [what, value] of Object.entries({ onboarded: false, resume: "assessment", testing: true, matches: false, seen: "99" })) {
      const was = now[what as "seen"];
      Object.assign(now, { [what]: value });
      expect(isDue("/"), what).toBe(false);
      Object.assign(now, { [what]: was });
    }
    now.seen = null;
    expect(isDue("/")).toBe(true);
  });

  it("on the website: over its own Today, for who is signed in, and not in a phone's browser", async () => {
    now.native = false;
    const { isDue, todayPage } = await load();
    expect(todayPage()).toBe("/prayers/today");
    expect(isDue("/")).toBe(false);
    expect(isDue("/prayers/today")).toBe(true);
    now.store = "appStore";
    expect(isDue("/prayers/today")).toBe(false);
    now.store = null;
    now.user = null;
    expect(isDue("/prayers/today")).toBe(false);
  });

  it("never where nothing can be kept", async () => {
    vi.stubGlobal("localStorage", { getItem: () => { throw new Error("shut"); } });
    const { isDue, markPlayed } = await load();
    expect(isDue("/")).toBe(false);
    expect(markPlayed()).toBe(false);
  });

  it("a build for Ven's own phone plays it now, and leaves July's for July", async () => {
    now.test = true;
    on("2027-01-02");
    const { isDue, markPlayed, PLAYED_KEY, PLAYED_META } = await load();
    expect(isDue("/")).toBe(true);
    markPlayed();
    expect(isDue("/")).toBe(false);
    expect([PLAYED_KEY === KEY, PLAYED_META === META]).toEqual([false, false]);
  });
});

describe("before it plays by itself", () => {
  const atHand = async () => (await import("../atHand")).atHand(t);

  it("their year is put together", async () => {
    expect(await atHand()).toBe(true);
    now.found = "away";
    expect(await atHand(), "without a connection").toBe(false);
    expect([...kept]).toEqual([]);
  });

  it("their account is asked whether it has played elsewhere: then it is kept here, and told nothing new", async () => {
    now.account = { [META]: "2027-07-01" };
    on("2027-07-03");
    expect(await atHand()).toBe(false);
    expect(kept.get(KEY)).toBe("2027-07-03");
    expect(now.told).toEqual([]);
  });

  it("an account with nothing to tell sees Purify's own year, but not twice on one phone", async () => {
    now.found = year([], "2027-03-01");
    expect(await atHand()).toBe(true);
    kept.set(KEY, "2027-07-01 ours");
    expect(await atHand()).toBe(false);
    expect(kept.get(KEY)).toBe("2027-07-01");
    expect(now.told).toHaveLength(1);
    now.found = year(["2026-12-20"]);
    kept.set(KEY, "2027-07-01 ours");
    expect(await atHand(), "their own").toBe(true);
  });

  it("with nobody signed in nobody is asked", async () => {
    now.user = null;
    expect(await atHand()).toBe(true);
    expect(now.asked).toBe(0);
  });
});
