// Six days kept without an account, then a sign-in: "6 days" fell to "1 day" at once and stayed so until the app was
// closed and opened again, since the account was asked for the streak before the phone's days were sent, and nothing
// sent them (found by 2.1's gate, December 27, 2026). No browser here: React's hooks are run by hand, and the server
// is a set of days.
import { beforeEach, describe, expect, it, vi } from "vitest";

const world = vi.hoisted(() => ({
  user: null as { id: string } | null,
  tell: [] as ((event: string, session: { user: { id: string } } | null) => void)[],
  asked: [] as string[],
  kept: new Set<string>(),
  ours: true,
  post: "ok" as "ok" | "fails" | "hangs",
}));

vi.mock("react", async (original) => ({
  ...(await original<typeof import("react")>()),
  useSyncExternalStore: (subscribe: (l: () => void) => void, get: () => unknown) => (subscribe(() => {}), get()),
  useEffect: (run: () => void) => void run(),
  useMemo: (make: () => unknown) => make(),
}));
vi.mock("@/lib/useMounted", () => ({ useMounted: () => true }));
vi.mock("@/lib/ui/softTick", () => ({ softTick: () => {} }));
vi.mock("@/lib/profile/myPicture", () => ({ useMyPicture: () => (world.user ? { state: "in", name: "Maria", picture: null } : { state: "out" }) }));
vi.mock("@/lib/supabase/localSession", () => ({ readLocalSessionUser: () => world.user }));
vi.mock("@/lib/accounts/gate", () => ({ deviceMatchesAccount: () => world.ours }));
vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    auth: {
      getUser: async () => ({ data: { user: world.user } }),
      onAuthStateChange: (tell: (typeof world.tell)[number]) => (world.tell.push(tell), { data: { subscription: { unsubscribe: () => {} } } }),
    },
  }),
}));
vi.mock("@/lib/api/client", () => ({
  apiFetch: async (url: string, init?: { method?: string; body?: string }) => {
    const { computeStreak, weekStrip } = await import("@/lib/streak/compute");
    const { todayKey } = await import("@/lib/rhythm/dayKey");
    world.asked.push(`${init?.method ?? "GET"} ${url.split("?")[0]}`);
    if (init?.method === "POST") {
      if (world.post === "hangs") return new Promise(() => {});
      if (world.post === "fails") throw new Error("offline");
      for (const c of JSON.parse(init.body!).completions) world.kept.add(c.date);
      return { ok: true };
    }
    if (url.startsWith("/api/prayer/sync")) return { ok: true, json: async () => ({ completions: [...world.kept].map((date) => ({ ruleId: "morning", date })), intentions: { living: [], departed: [] } }) };
    const today = todayKey();
    return { ok: true, json: async () => ({ state: "ok", today, ...computeStreak([...world.kept], today), saved: false, strip: weekStrip([...world.kept], today) }) };
  },
}));

const daysAgo = (n: number) => new Date(Date.UTC(2026, 11, 27 - n)).toISOString().slice(0, 10);
const sent = () => world.asked.filter((a) => a === "POST /api/prayer/sync").length;
let streak: () => number;
const SENT_TO = "purify.accounts.daysSentTo";

/** The app opened on a phone with six days kept, with or without somebody signed in. */
async function opened(user: { id: string } | null) {
  world.user = user;
  const { installPrayerSyncBridge } = await import("../sync");
  const { useStreak: read } = await import("@/lib/streak/useStreak");
  streak = () => read().current;
  installPrayerSyncBridge();
  for (const tell of world.tell) tell("INITIAL_SESSION", user && { user });
  streak();
  await vi.advanceTimersByTimeAsync(5_000);
}
function signIn(id = "u1") {
  world.user = { id };
  for (const tell of world.tell) tell("SIGNED_IN", { user: { id } });
  return streak();
}

beforeEach(() => {
  vi.resetModules();
  vi.useFakeTimers({ now: new Date("2026-12-27T15:00:00Z") });
  Object.assign(world, { user: null, tell: [], asked: [], kept: new Set([daysAgo(0)]), ours: true, post: "ok" });
  const store = new Map([["purify.prayers.morning.dates", JSON.stringify([5, 4, 3, 2, 1, 0].map(daysAgo))]]);
  const localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
    key: (i: number) => [...store.keys()][i] ?? null,
    get length() {
      return store.size;
    },
  };
  vi.stubGlobal("window", Object.assign(new EventTarget(), { localStorage }));
  vi.stubGlobal("localStorage", localStorage);
  vi.stubGlobal("document", Object.assign(new EventTarget(), { visibilityState: "visible" }));
});

describe("days kept without an account, then a sign-in", () => {
  it("are sent before the streak is asked for, and the count never falls", async () => {
    await opened(null);
    expect(world.asked).toEqual([]);
    expect(signIn()).toBe(6);
    const seen = new Set<number>();
    for (let ms = 0; ms < 6_000; ms += 100) {
      await vi.advanceTimersByTimeAsync(100);
      seen.add(streak());
    }
    expect([...seen]).toEqual([6]);
    expect(world.asked.indexOf("POST /api/prayer/sync")).toBe(0);
    expect(world.asked).toContain("GET /api/streak");
  });

  it("and what is prayed after it goes up too, with no fresh start", async () => {
    await opened(null);
    signIn();
    await vi.advanceTimersByTimeAsync(6_000);
    const before = sent();
    window.dispatchEvent(new CustomEvent("purify:prayer-completed"));
    await vi.advanceTimersByTimeAsync(1_000);
    expect(sent()).toBe(before + 1);
  });

  it("said again at each return to the app, sends nothing again; after a sign-out nothing goes", async () => {
    await opened(null);
    signIn();
    await vi.advanceTimersByTimeAsync(6_000);
    const before = sent();
    signIn();
    signIn();
    await vi.advanceTimersByTimeAsync(6_000);
    expect(sent()).toBe(before);
    world.user = null;
    for (const tell of world.tell) tell("SIGNED_OUT", null);
    window.dispatchEvent(new CustomEvent("purify:prayer-completed"));
    await vi.advanceTimersByTimeAsync(6_000);
    expect(sent()).toBe(before);
  });

  it("another account's things on the phone are not sent", async () => {
    await opened(null);
    world.ours = false;
    signIn();
    await vi.advanceTimersByTimeAsync(6_000);
    expect(sent()).toBe(0);
    expect(world.asked).toContain("GET /api/streak");
  });

  it.each(["fails", "hangs"] as const)("when the sending %s the server's answer stands, within a few seconds", async (how) => {
    await opened(null);
    world.post = how;
    expect(signIn()).toBe(6);
    await vi.advanceTimersByTimeAsync(4_500);
    expect(world.asked).toContain("GET /api/streak");
    expect(streak()).toBe(1);
  });

  it("a page that opens signed in (Google, Apple, a link in an email) sends them first too, whoever asks first", async () => {
    for (const streakFirst of [false, true]) {
      vi.resetModules();
      Object.assign(world, { tell: [], asked: [], kept: new Set([daysAgo(0)]), user: { id: "u1" } });
      localStorage.removeItem(SENT_TO);
      const { useStreak: read } = await import("@/lib/streak/useStreak");
      const { installPrayerSyncBridge } = await import("../sync");
      streak = () => read().current;
      if (!streakFirst) installPrayerSyncBridge();
      const seen = new Set([streak()]);
      if (streakFirst) installPrayerSyncBridge();
      for (const tell of world.tell) tell("SIGNED_IN", { user: { id: "u1" } });
      for (let ms = 0; ms < 6_000; ms += 100) {
        await vi.advanceTimersByTimeAsync(100);
        seen.add(streak());
      }
      expect([...seen]).toEqual([6]);
      expect(world.asked[0]).toBe("POST /api/prayer/sync");
      expect(world.asked).toContain("GET /api/streak");
      expect(localStorage.getItem(SENT_TO)).toBe("u1");
    }
  });

  it("the next page of a reader whose days are up sends nothing of its own and does not wait", async () => {
    localStorage.setItem(SENT_TO, "u1");
    await opened({ id: "u1" });
    signIn();
    await vi.advanceTimersByTimeAsync(5_000);
    expect(world.asked).toEqual(["GET /api/streak"]);
  });

  it("a sign-out forgets it, told or found on the next page; another account's phone is not noted", async () => {
    localStorage.setItem(SENT_TO, "u1");
    await opened({ id: "u1" });
    for (const tell of world.tell) tell("SIGNED_OUT", null);
    expect(localStorage.getItem(SENT_TO)).toBeNull();
    vi.resetModules();
    localStorage.setItem(SENT_TO, "u1");
    await opened(null);
    expect(localStorage.getItem(SENT_TO)).toBeNull();
    vi.resetModules();
    Object.assign(world, { ours: false, asked: [] });
    await opened({ id: "u2" });
    expect(sent()).toBe(0);
    expect(localStorage.getItem(SENT_TO)).toBeNull();
  });
});
