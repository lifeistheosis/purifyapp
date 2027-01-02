import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Each switch in Settings, Notifications by itself, in the apps (the
 * browser's half, and why, is switches.test.ts). The phone and the website
 * are made up here; what is between them is the app's own code.
 */

const s = vi.hoisted(() => ({
  store: new Map<string, string>(),
  user: { id: "ben" } as null | { id: string },
  permission: "prompt" as "prompt" | "granted" | "denied",
  answers: "granted" as "prompt" | "granted" | "denied",
  listeners: new Map<string, (arg: unknown) => unknown>(),
  /** The phone's row as the website keeps it; null: the website has none. */
  row: null as null | { morning: string | null; evening: string | null },
  website: "ok" as "ok" | "offline",
  /** How long the website takes over each of the next registrations, in ms. */
  takes: [] as number[],
  profile: { pushCommunity: false, pushShop: false, pushUpdates: false } as Record<string, boolean>,
  log: [] as string[],
  /** What was said in the page itself, for the switches that stand on it. */
  said: [] as string[],
}));

vi.mock("@/lib/supabase/localSession", () => ({ readLocalSessionUser: () => s.user }));
vi.mock("@/lib/platform/native", () => ({ nativePlatform: () => "ios", isNativeClient: () => true }));
vi.mock("@/lib/supabase/client", () => ({
  createClient: () => {
    throw new Error("the app asks the phone, never the account's other devices");
  },
}));
vi.mock("@/lib/api/client", () => ({
  apiFetch: async (url: string, init: RequestInit = {}) => {
    if (s.website === "offline") throw new TypeError("Failed to fetch");
    if (url === "/api/profile/me") {
      if (init.method === "PUT") {
        const patch = JSON.parse(String(init.body)) as Record<string, boolean>;
        s.log.push(`profile ${Object.entries(patch).map(([k, v]) => `${k} ${v ? "on" : "off"}`).join()}`);
        Object.assign(s.profile, patch);
      }
      return { ok: true, status: 200, json: async () => ({ profile: { settings: { ...s.profile } } }) };
    }
    if (init.method === "DELETE") {
      s.log.push("phone let go");
      s.row = null;
      return { ok: true, status: 200 };
    }
    // app/api/push/device/route.ts: a time that is null, or left out, is no reminder.
    const body = JSON.parse(String(init.body)) as { morningTime?: string | null; eveningTime?: string | null };
    const ms = s.takes.shift();
    if (ms) await new Promise((done) => setTimeout(done, ms));
    s.log.push("phone saved");
    s.row = { morning: body.morningTime ?? null, evening: body.eveningTime ?? null };
    return { ok: true, status: 200 };
  },
}));
vi.mock("@capacitor/push-notifications", () => ({
  PushNotifications: {
    checkPermissions: async () => ({ receive: s.permission }),
    requestPermissions: async () => {
      s.log.push("the phone's question");
      if (s.permission === "prompt") s.permission = s.answers;
      return { receive: s.permission };
    },
    addListener: async (name: string, fn: (arg: unknown) => unknown) => {
      s.listeners.set(name, fn);
      return { remove: async () => {} };
    },
    register: async () => void s.listeners.get("registration")?.({ value: "the-phones-token" }),
  },
}));

type Alerts = typeof import("../alerts");
type Reminders = typeof import("../reminders");
type Native = typeof import("../native");
let alerts: Alerts;
let reminders: Reminders;
let native: Native;

beforeEach(async () => {
  Object.assign(s, {
    store: new Map(),
    user: { id: "ben" },
    permission: "prompt",
    answers: "granted",
    listeners: new Map(),
    row: null,
    website: "ok",
    takes: [],
    profile: { pushCommunity: false, pushShop: false, pushUpdates: false },
    log: [],
    said: [],
  });
  vi.stubGlobal("window", {
    dispatchEvent: (e: Event) => (s.said.push(e.type), true),
    localStorage: {
      getItem: (k: string) => s.store.get(k) ?? null,
      setItem: (k: string, v: string) => void s.store.set(k, v),
      removeItem: (k: string) => void s.store.delete(k),
    },
  });
  // The phone's listeners are attached once per launch, so each test is a launch of its own.
  vi.resetModules();
  alerts = await import("../alerts");
  reminders = await import("../reminders");
  native = await import("../native");
});

afterEach(() => vi.unstubAllGlobals());

describe("on a phone", () => {
  it("brings it for an alert alone, without either prayer, at every launch after too", async () => {
    expect((await alerts.turnAlert("pushShop", true)).ok).toBe(true);
    expect(s.log).toEqual(["the phone's question", "phone saved", "profile pushShop on"]);
    expect(s.row).toEqual({ morning: null, evening: null });
    expect(await alerts.alertsReach()).toBe(true);
    expect(await reminders.remindersStatus()).toBe("not-subscribed");
    // The next launch sends the phone again, as it does for everybody (refreshNative).
    s.row = { morning: "07:00", evening: "21:00" };
    await native.refreshNative();
    await vi.waitFor(() => expect(s.row).toEqual({ morning: null, evening: null }));
  });

  it("turns one prayer on beside it, and asks nothing again", async () => {
    await alerts.turnAlert("pushShop", true);
    s.log = [];
    expect(await reminders.setReminder("evening", true)).toEqual({ ok: true, times: { morning: null, evening: "21:00" } });
    expect(s.row).toEqual({ morning: null, evening: "21:00" });
    expect(s.log).toEqual(["phone saved"]);
    expect(await reminders.remindersStatus()).toBe("subscribed");
  });

  it("leaves a phone of today's readers as it is: both prayers on, and an alert asks nothing of it", async () => {
    s.permission = "granted";
    s.store.set("purify:push.native-on", "1");
    s.store.set("purify:push.native-token", "the-phones-token");
    s.store.set("purify:push.native-times", JSON.stringify({ morning: "06:30", evening: "22:30" }));
    expect(await reminders.remindersStatus()).toBe("subscribed");
    expect(await reminders.reminderTimes()).toEqual({ morning: "06:30", evening: "22:30" });
    await alerts.turnAlert("pushCommunity", true);
    expect(s.log).toEqual(["profile pushCommunity on"]);
    await reminders.setReminder("morning", false);
    expect(s.row).toEqual({ morning: null, evening: "22:30" });
  });

  it("keeps a prayer turned off while offline, and sends it off with the phone's next word", async () => {
    await reminders.setReminder("morning", true);
    await reminders.setReminder("evening", true);
    s.website = "offline";
    expect((await reminders.setReminder("morning", false)).ok).toBe(true);
    expect(await reminders.reminderTimes()).toEqual({ morning: null, evening: "21:00" });
    s.website = "ok";
    // A registration kept from before the change goes up with what the phone holds now, off included.
    s.store.set("purify:push.pending-native", JSON.stringify({ token: "the-phones-token", platform: "ios", morningTime: "07:00", eveningTime: "21:00", timezone: "UTC" }));
    await native.flushPendingNative();
    expect(s.row).toEqual({ morning: null, evening: "21:00" });
  });

  it("says in the phone's words that it is blocked, and saves nothing", async () => {
    s.answers = "denied";
    expect(await alerts.turnAlert("pushShop", true)).toEqual({ ok: false, line: "onboard.reminders.blockedPhone" });
    expect(s.profile.pushShop).toBe(false);
    expect(await alerts.alertsReach()).toBe(false);
  });

  it("is let go with the last thing that was on", async () => {
    await reminders.setReminder("morning", true);
    await alerts.turnAlert("pushUpdates", true);
    await reminders.setReminder("morning", false);
    await alerts.letGoIfIdle();
    expect(s.row).toEqual({ morning: null, evening: null });
    await alerts.turnAlert("pushUpdates", false);
    expect(s.log.at(-1)).toBe("phone let go");
    expect(s.row).toBeNull();
    expect(await reminders.deviceStatus()).toBe("not-subscribed");
  });
});

// The checker's find 12 (docs/plans/update-notes/test-builds/check-126.md): a reminder turned off with no signal said off,
// and rang on until the app was closed and opened again.
describe("a prayer turned off with no signal", () => {
  beforeEach(async () => {
    await reminders.setReminder("morning", true);
    await reminders.setReminder("evening", true);
    s.website = "offline";
    await reminders.setReminder("evening", false);
  });

  it("is off at the website as soon as there is one, with nothing opened anew", async () => {
    expect(s.row).toEqual({ morning: "07:00", evening: "21:00" });
    expect(reminders.changeWaits()).toBe(true);
    // Back in the app, still without one.
    s.said = [];
    await native.sayTimes();
    expect(reminders.changeWaits()).toBe(true);
    expect(s.said).toEqual([]);
    s.website = "ok";
    await native.sayTimes();
    expect(s.row).toEqual({ morning: "07:00", evening: null });
    // The page says that it waits for a signal until this moment, and is told of it.
    expect(reminders.changeWaits()).toBe(false);
    expect(s.said).toEqual(["purify:push.device"]);
    // Heard once, it is not said again.
    s.log = [];
    await native.sayTimes();
    expect(s.log).toEqual([]);
  });

  it("gives way to the reader's last word, though the website is slow over the one before it", async () => {
    s.website = "ok";
    s.takes = [60, 0];
    const again = native.sayTimes();
    await reminders.setReminder("evening", true);
    await again;
    expect(s.row).toEqual({ morning: "07:00", evening: "21:00" });
    expect(reminders.changeWaits()).toBe(false);
  });

  it("waits with its account: nothing goes up for who is signed out, or for a phone that was let go", async () => {
    s.website = "ok";
    s.log = [];
    s.user = null;
    await native.sayTimes();
    s.user = { id: "ben" };
    await reminders.disableReminders();
    await native.sayTimes();
    expect(s.log).toEqual(["phone let go"]);
    expect(reminders.changeWaits()).toBe(false);
  });
});
