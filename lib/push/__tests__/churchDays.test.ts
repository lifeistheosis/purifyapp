import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Feasts and fasts (N55), which a phone says by itself. What it was given is what it says months later, with no app open and
 * no server behind it. So these hold what the phone is given: the right days, on the reader's own calendar, each once; the
 * old ones taken back when the calendar changes; and nothing at all for a reader who did not ask, or asked it to stop.
 */

type Laid = { id: number; title: string; body: string; largeBody: string; schedule: { at: Date; allowWhileIdle: boolean }; extra: { url: string } };

const state = vi.hoisted(() => ({
  store: new Map<string, string>(),
  platform: "android" as "android" | "ios",
  native: true,
  testBuild: true,
  /** The shell has the plugin. A build from before it does not. */
  has: true,
  says: "granted" as string,
  answers: "granted" as string,
  asked: 0,
  channel: 3,
  laid: new Map<number, unknown>(),
  calls: [] as string[],
  breaks: null as string | null,
  tap: null as ((tap: unknown) => void) | null,
  opened: [] as unknown[],
  told: 0,
}));

vi.mock("@/lib/build/testBuild", () => ({
  get TEST_BUILD() {
    return state.testBuild;
  },
}));
vi.mock("@/lib/platform/native", () => ({ isNativeClient: () => state.native, nativePlatform: () => (state.native ? state.platform : null) }));
vi.mock("../open", async (actual) => ({ ...(await actual<typeof import("../open")>()), openFromPush: (url: unknown) => state.opened.push(url) }));
vi.mock("@/lib/platform/nativePlugin", () => {
  const call = <T,>(name: string, answer: () => T) => async (given?: unknown) => {
    state.calls.push(name);
    if (state.breaks === name) throw new Error("the phone did not answer");
    void given;
    return answer();
  };
  const api = {
    checkPermissions: call("checkPermissions", () => ({ display: state.says })),
    requestPermissions: call("requestPermissions", () => {
      state.asked += 1;
      state.says = state.answers;
      return { display: state.says };
    }),
    getPending: call("getPending", () => ({ notifications: [...state.laid.values()] })),
    listChannels: call("listChannels", () => ({ channels: [{ id: "purify-notifications", importance: 4 }, { id: "default", importance: state.channel }] })),
    schedule: async ({ notifications }: { notifications: Laid[] }) => {
      state.calls.push("schedule");
      if (state.breaks === "schedule") throw new Error("the phone did not answer");
      for (const n of notifications) state.laid.set(n.id, n);
    },
    cancel: async ({ notifications }: { notifications: { id: number }[] }) => {
      state.calls.push("cancel");
      if (state.breaks === "cancel") throw new Error("the phone did not answer");
      for (const { id } of notifications) state.laid.delete(id);
    },
    addListener: async (name: string, heard: (tap: unknown) => void) => {
      expect(name).toBe("localNotificationActionPerformed");
      state.tap = heard;
    },
  };
  return { nativePlugin: async () => (state.has ? { api, platform: state.platform } : null) };
});

const KEPT = "purify:push.church-days";
const now = () => new Date(2027, 0, 2, 3, 30);
const laid = () => [...state.laid.values()] as Laid[];
const days = () => laid().map((n) => String(n.id)).sort();
const load = () => import("../churchDays");

beforeEach(() => {
  Object.assign(state, { store: new Map(), platform: "android", native: true, testBuild: true, has: true, says: "granted", answers: "granted", asked: 0, channel: 3, laid: new Map(), calls: [], breaks: null, tap: null, opened: [], told: 0 });
  vi.resetModules();
  vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout"], now: now() });
  const localStorage = {
    getItem: (k: string) => state.store.get(k) ?? null,
    setItem: (k: string, v: string) => void state.store.set(k, v),
    removeItem: (k: string) => void state.store.delete(k),
  };
  const window = Object.assign(new EventTarget(), { localStorage, setTimeout, clearTimeout });
  window.addEventListener("purify:push.device", () => void (state.told += 1));
  vi.stubGlobal("window", window);
  vi.stubGlobal("localStorage", localStorage);
  vi.stubGlobal("document", Object.assign(new EventTarget(), { visibilityState: "visible", cookie: "" }));
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("turned on", () => {
  it("lays the year, each day once, at six on the evening before, with the day in the calendar behind it", async () => {
    const { turnChurchDays } = await load();
    expect(await turnChurchDays(true)).toBe("ok");
    expect(state.store.get(KEPT)).toBe("1");
    expect(days()).toEqual(["20270106", "20270202", "20270315", "20270325", "20270425", "20270502", "20270610", "20270620", "20270628", "20270801", "20270806", "20270815", "20270908", "20270914", "20271115", "20271121", "20271225", "20280106"]);
    const theophany = laid().find((n) => n.id === 20270106)!;
    expect(theophany).toEqual({
      id: 20270106,
      title: "The Theophany of our Lord",
      body: "The Church keeps it on Wednesday.",
      largeBody: "The Church keeps it on Wednesday.",
      schedule: { at: new Date(2027, 0, 5, 18), allowWhileIdle: true },
      extra: { url: "/calendar?m=2027-01&d=2027-01-06" },
    });
    for (const n of laid()) {
      // A date and never a text: an iPhone takes nothing else (LocalNotificationsPlugin.swift, handleScheduledNotification).
      expect(n.schedule.at).toBeInstanceOf(Date);
      expect(n.schedule.at.getHours()).toBe(18);
      expect(n.schedule.at.getTime()).toBeGreaterThan(now().getTime());
    }
    // An iPhone holds sixty-four of an app's own notices and drops the rest.
    expect(laid().length).toBeLessThan(64);
  });

  it("goes by the reader's own calendar and Church", async () => {
    state.store.set("purify:calendar.style", "old");
    const { turnChurchDays } = await load();
    await turnChurchDays(true);
    expect(days().slice(0, 3)).toEqual(["20270107", "20270119", "20270215"]);
    expect(laid().find((n) => n.id === 20270107)).toMatchObject({ title: "The Nativity of our Lord Jesus Christ", body: "The Church keeps it on Thursday." });
  });

  it("asks the phone once, and only when it has not been asked", async () => {
    state.says = "prompt";
    const { turnChurchDays } = await load();
    expect(await turnChurchDays(true)).toBe("ok");
    expect(state.asked).toBe(1);
    // The same answer is every other notice's too, so the page's other switches read it again.
    expect(state.told).toBe(1);
    await turnChurchDays(false);
    await turnChurchDays(true);
    expect(state.asked).toBe(1);
  });

  it("stays off when the phone says no, and keeps nothing", async () => {
    state.says = "prompt";
    state.answers = "denied";
    const { turnChurchDays, phoneAllows, phoneRefuses } = await load();
    // Not asked yet: the tap itself asks, and nobody is sent to the phone's settings.
    expect(await phoneRefuses()).toBe(false);
    expect(await turnChurchDays(true)).toBe("denied");
    expect(state.store.has(KEPT)).toBe(false);
    expect(state.laid.size).toBe(0);
    expect(await phoneAllows()).toBe(false);
    expect(await phoneRefuses()).toBe(true);
  });

  it("says so when these alone are shut in an Android phone's settings", async () => {
    state.channel = 0;
    const { turnChurchDays, phoneAllows } = await load();
    expect(await turnChurchDays(true)).toBe("shut");
    expect(state.store.has(KEPT)).toBe(false);
    expect(await phoneAllows()).toBe(false);
    // An iPhone has no channels, and is not asked for them.
    vi.resetModules();
    state.platform = "ios";
    state.calls = [];
    const onIphone = await load();
    expect(await onIphone.turnChurchDays(true)).toBe("ok");
    expect(await onIphone.phoneAllows()).toBe(true);
    expect(state.calls).not.toContain("listChannels");
  });

  it("is not on when the phone did not take it", async () => {
    state.breaks = "schedule";
    const { turnChurchDays } = await load();
    expect(await turnChurchDays(true)).toBe("failed");
    expect(state.store.has(KEPT)).toBe(false);
  });
});

describe("turned off", () => {
  it("takes all of it back", async () => {
    const { turnChurchDays } = await load();
    await turnChurchDays(true);
    expect(await turnChurchDays(false)).toBe("ok");
    expect(state.laid.size).toBe(0);
    expect(state.store.has(KEPT)).toBe(false);
  });

  it("never takes back the prayer at nine (./nine.test.ts): only what bears a day's own number is theirs", async () => {
    const nine = { id: 21 };
    state.laid.set(nine.id, nine);
    const { layChurchDays, turnChurchDays } = await load();
    await turnChurchDays(true);
    await turnChurchDays(false);
    state.store.set(KEPT, "1");
    state.says = "denied";
    await layChurchDays();
    expect(laid()).toEqual([nine]);
  });

  it("is still on when the phone did not give it back, since it will speak", async () => {
    const { turnChurchDays } = await load();
    await turnChurchDays(true);
    state.breaks = "cancel";
    expect(await turnChurchDays(false)).toBe("failed");
    expect(state.store.get(KEPT)).toBe("1");
  });
});

describe("as the app opens", () => {
  it("asks the phone nothing for a reader who never turned it on", async () => {
    const { startChurchDays } = await load();
    await startChurchDays();
    await vi.advanceTimersByTimeAsync(5000);
    expect(state.calls).toEqual([]);
  });

  it("lays the year again, after the first screen: a phone that stopped the app has dropped its alarms, and does not say so", async () => {
    state.store.set(KEPT, "1");
    const { startChurchDays } = await load();
    await startChurchDays();
    await vi.advanceTimersByTimeAsync(2900);
    expect(state.calls).toEqual([]);
    await vi.advanceTimersByTimeAsync(200);
    expect(state.calls).toEqual(["checkPermissions", "getPending", "schedule"]);
    expect(state.laid.size).toBe(18);
  });

  it("takes the old days back when the reader changes calendars", async () => {
    state.store.set(KEPT, "1");
    const { startChurchDays } = await load();
    await startChurchDays();
    await vi.advanceTimersByTimeAsync(3100);
    expect(days()).toContain("20271225");
    state.store.set("purify:calendar.style", "old");
    window.dispatchEvent(new Event("purify:calendar.style"));
    await vi.advanceTimersByTimeAsync(10);
    expect(days()).toContain("20270107");
    expect(days()).not.toContain("20271225");
    // What is counted from Pascha is the same on both, and stands.
    expect(days()).toContain("20270502");
  });

  it("lays it again on a return to the app on another day, and not on every return", async () => {
    state.store.set(KEPT, "1");
    const { startChurchDays } = await load();
    await startChurchDays();
    await vi.advanceTimersByTimeAsync(3100);
    const back = async () => {
      state.calls = [];
      document.dispatchEvent(new Event("visibilitychange"));
      await vi.advanceTimersByTimeAsync(10);
      return state.calls.length;
    };
    expect(await back()).toBe(0);
    vi.setSystemTime(new Date(2027, 0, 6, 9));
    expect(await back()).toBeGreaterThan(0);
    expect(await back()).toBe(0);
  });

  it("takes them back once the phone lets nothing through, and lays them when it does again", async () => {
    state.store.set(KEPT, "1");
    const { layChurchDays } = await load();
    expect(await layChurchDays()).toBe(18);
    state.says = "denied";
    expect(await layChurchDays()).toBe(0);
    expect(state.laid.size).toBe(0);
    // The reader's wish is kept: the day they allow Purify again, it speaks.
    expect(state.store.get(KEPT)).toBe("1");
    state.says = "granted";
    expect(await layChurchDays()).toBe(18);
  });

  it("is taken back by a build that has none, once: put on over a test build, it would speak for the rest of the year", async () => {
    const nine = { id: 21 };
    state.laid.set(nine.id, nine);
    await (await load()).turnChurchDays(true);
    expect([laid().length, state.store.has(KEPT)]).toEqual([19, true]);
    state.testBuild = false;
    /** The app opens, as the build without them. */
    const open = async () => {
      vi.resetModules();
      state.calls = [];
      await (await load()).startChurchDays();
      await vi.advanceTimersByTimeAsync(5000);
    };
    // A phone that does not give them back is asked again at the next start.
    state.breaks = "cancel";
    await open();
    expect([laid().length, state.store.has(KEPT)]).toEqual([19, true]);
    state.breaks = null;
    await open();
    expect([laid(), state.store.has(KEPT), state.tap]).toEqual([[nine], false, null]);
    await open();
    expect(state.calls).toEqual([]);
  });

  it("does nothing in a shell from before the plugin, nor in a browser", async () => {
    state.has = false;
    state.store.set(KEPT, "1");
    const { layChurchDays, startChurchDays, turnChurchDays, phoneAllows, phoneRefuses } = await load();
    await startChurchDays();
    expect(await layChurchDays()).toBeNull();
    expect(await phoneAllows()).toBeNull();
    expect(await phoneRefuses()).toBe(false);
    expect(await turnChurchDays(true)).toBe("failed");
    state.native = false;
    state.has = true;
    expect(await layChurchDays()).toBeNull();
    expect(state.calls).toEqual([]);
  });
});

describe("a tap", () => {
  it("opens that day in the calendar, once: Android hands the same tap back at every later start", async () => {
    const { startChurchDays } = await load();
    await startChurchDays();
    const tap = { actionId: "tap", notification: { id: 20270106, extra: { url: "/calendar?m=2027-01&d=2027-01-06" } } };
    state.tap!(tap);
    state.tap!(tap);
    state.tap!({ ...tap, actionId: "dismiss", notification: { id: 20270202, extra: tap.notification.extra } });
    expect(state.opened).toEqual(["/calendar?m=2027-01&d=2027-01-06"]);
  });

  it("on the prayer at nine is not theirs to open", async () => {
    const { startChurchDays } = await load();
    await startChurchDays();
    state.tap!({ actionId: "tap", notification: { id: 21, extra: { url: "/campaigns/nine" } } });
    expect(state.opened).toEqual([]);
  });
});
