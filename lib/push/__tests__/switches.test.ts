import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Each switch in Settings, Notifications by itself, in a browser: morning,
 * evening, and the account's alerts. The phone's half is
 * switchesPhone.test.ts.
 *
 * The prayers were one switch, and it alone brought a device. So Community,
 * the shop and updates could say "on" and reach nothing, and a reader who
 * wanted the evening had to take the morning with it. Found by the count of
 * what Purify can send (docs/plans/update-notes/admin/README.md, 3).
 *
 * The browser, the route that saves it and the reader's profile are made up
 * here, each keeping the real one's rules; everything between them is the
 * app's own code.
 */

type Row = { user_id: string; morning_time: string | null; evening_time: string | null };

const s = vi.hoisted(() => ({
  store: new Map<string, string>(),
  user: { id: "anna" } as null | { id: string },
  permission: "default" as NotificationPermission,
  /** What the reader answers when the browser asks; "default" is closing the question. */
  answers: "granted" as NotificationPermission,
  subscription: null as null | { endpoint: string },
  made: 0,
  rows: new Map<string, Row>(),
  phones: [] as { user_id: string; platform: string }[],
  route: "ok" as "ok" | "offline" | 500,
  profile: { pushCommunity: false, pushShop: false, pushUpdates: false } as Record<string, boolean>,
  profileAnswers: true,
  /** A build for Ven's own phone, where a browser may be here for an alert alone (lib/push/alerts.ts, forAlertsAlone). */
  testBuild: true,
  /** Everything asked, in order. */
  log: [] as string[],
}));

vi.mock("@/lib/supabase/localSession", () => ({ readLocalSessionUser: () => s.user }));
vi.mock("@/lib/platform/native", () => ({ isNativeClient: () => false, nativePlatform: () => null }));
vi.mock("@/lib/build/testBuild", () => ({
  get TEST_BUILD() {
    return s.testBuild;
  },
}));
vi.mock("../vapid", () => ({ browserVapidKey: () => ({ ok: true, value: "BAAA" }) }));
vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    from: (table: string) => {
      const mine = () =>
        table === "push_subscriptions"
          ? [...s.rows].filter(([, r]) => r.user_id === s.user?.id).map(([endpoint, r]) => ({ endpoint, ...r }))
          : s.phones.filter((p) => p.user_id === s.user?.id);
      const chain = {
        select: () => chain,
        eq: () => chain,
        limit: () => chain,
        then: (resolve: (v: unknown) => unknown, reject?: (e: unknown) => unknown) => Promise.resolve({ data: mine(), error: null }).then(resolve, reject),
      };
      return chain;
    },
  }),
}));
vi.mock("@/lib/api/client", () => ({
  apiFetch: async (url: string, init: RequestInit = {}) => {
    expect(url).toBe("/api/profile/me");
    if (!s.profileAnswers) throw new TypeError("Failed to fetch");
    if (init.method === "PUT") {
      const patch = JSON.parse(String(init.body)) as Record<string, boolean>;
      s.log.push(`profile ${Object.entries(patch).map(([k, v]) => `${k} ${v ? "on" : "off"}`).join()}`);
      Object.assign(s.profile, patch);
    }
    return { ok: true, status: 200, json: async () => ({ profile: { settings: { ...s.profile } } }) };
  },
}));

import { bringForAlert, alertsReach, letGoIfIdle, turnAlert } from "../alerts";
import { healWebPush } from "../client";
import { changeWaits, deviceStatus, disableReminders, enableReminders, reminderTimes, remindersStatus, setReminder, updateReminderTimes } from "../reminders";

const here = () => s.subscription?.endpoint ?? "";
const row = () => {
  const r = s.rows.get(here());
  return r ? { morning: r.morning_time, evening: r.evening_time } : null;
};

beforeEach(() => {
  Object.assign(s, {
    store: new Map(),
    user: { id: "anna" },
    permission: "default",
    answers: "granted",
    subscription: null,
    made: 0,
    rows: new Map(),
    phones: [],
    route: "ok",
    profile: { pushCommunity: false, pushShop: false, pushUpdates: false },
    profileAnswers: true,
    testBuild: true,
    log: [],
  });
  const push = {
    getSubscription: async () => s.subscription,
    subscribe: async () => {
      s.made += 1;
      const endpoint = `https://push.example/${s.made}`;
      s.subscription = Object.assign({ endpoint }, { options: { applicationServerKey: new Uint8Array([4, 0, 0]).buffer }, getKey: () => new Uint8Array([1]).buffer, unsubscribe: async () => ((s.subscription = null), true) });
      return s.subscription;
    },
  };
  const notification = {
    get permission() {
      return s.permission;
    },
    requestPermission: async () => {
      s.log.push("the browser's question");
      if (s.permission === "default") s.permission = s.answers;
      return s.permission;
    },
  };
  vi.stubGlobal("Notification", notification);
  vi.stubGlobal("window", {
    PushManager: class {},
    Notification: notification,
    dispatchEvent: (e: Event) => (s.log.push(e.type), true),
    localStorage: {
      getItem: (k: string) => s.store.get(k) ?? null,
      setItem: (k: string, v: string) => void s.store.set(k, v),
      removeItem: (k: string) => void s.store.delete(k),
    },
  });
  vi.stubGlobal("navigator", {
    serviceWorker: {
      get ready() {
        s.log.push("worker");
        return Promise.resolve({ pushManager: push });
      },
    },
  });
  // The route's own rules (app/api/push/subscribe/route.ts): a time left out is the row's own, or the default for a new row; null is off.
  vi.stubGlobal("fetch", async (url: string, init: RequestInit = {}) => {
    if (s.route === "offline") throw new TypeError("Failed to fetch");
    if (s.route === 500) return { ok: false, status: 500 } as Response;
    if (init.method === "DELETE") {
      s.log.push("browser let go");
      s.rows.delete(decodeURIComponent(url.split("endpoint=")[1]));
      return { ok: true, status: 200 } as Response;
    }
    const body = JSON.parse(String(init.body)) as { endpoint: string; morningTime?: string | null; eveningTime?: string | null };
    s.log.push("browser saved");
    const was = s.rows.get(body.endpoint) ?? { morning_time: "07:00", evening_time: "21:00" };
    s.rows.set(body.endpoint, {
      user_id: s.user!.id,
      morning_time: body.morningTime === undefined ? was.morning_time : body.morningTime,
      evening_time: body.eveningTime === undefined ? was.evening_time : body.eveningTime,
    });
    return { ok: true, status: 200 } as Response;
  });
});

afterEach(() => vi.unstubAllGlobals());

describe("morning and evening, each by itself", () => {
  it("turns on the one that was asked for, and not the other", async () => {
    expect(await setReminder("evening", true)).toEqual({ ok: true, times: { morning: null, evening: "21:00" } });
    expect(row()).toEqual({ morning: null, evening: "21:00" });
    expect(await remindersStatus()).toBe("subscribed");
    expect(await reminderTimes()).toEqual({ morning: null, evening: "21:00" });
    // And the other beside it, without asking the browser again.
    s.log = [];
    await setReminder("morning", true);
    expect(row()).toEqual({ morning: "07:00", evening: "21:00" });
    expect(s.log).not.toContain("the browser's question");
  });

  it("turns one off and leaves the other at its time", async () => {
    await enableReminders("06:30", "22:30");
    expect(await setReminder("morning", false)).toEqual({ ok: true, times: { morning: null, evening: "22:30" } });
    expect(row()).toEqual({ morning: null, evening: "22:30" });
  });

  it("brings one back at the hour it had", async () => {
    await enableReminders();
    await updateReminderTimes({ evening: "22:30" });
    await setReminder("evening", false);
    expect(row()).toEqual({ morning: "07:00", evening: null });
    await setReminder("evening", true);
    expect(row()).toEqual({ morning: "07:00", evening: "22:30" });
    // Also when it was the last one here, and the browser was let go.
    await setReminder("morning", false);
    await setReminder("evening", false);
    await letGoIfIdle();
    expect(s.subscription).toBeNull();
    await setReminder("evening", true);
    expect(row()).toEqual({ morning: null, evening: "22:30" });
  });

  it("keeps a browser that had both before there were two switches as it was", async () => {
    // A browser saved by the last version: its row, and no copy of its times here.
    await enableReminders("06:10", "22:00");
    s.store.delete("purify:push.web-times");
    expect(await remindersStatus()).toBe("subscribed");
    expect(await reminderTimes()).toEqual({ morning: "06:10", evening: "22:00" });
    await setReminder("evening", false);
    expect(row()).toEqual({ morning: "06:10", evening: null });
  });
});

describe("an alert by itself", () => {
  it("brings this browser first, without either prayer, and then says on", async () => {
    expect(await alertsReach()).toBe(false);
    s.log = [];
    expect(await turnAlert("pushShop", true)).toMatchObject({ ok: true, profile: { settings: { pushShop: true } } });
    expect(s.log.filter((l) => l !== "worker")).toEqual(["the browser's question", "browser saved", "purify:push.device", "profile pushShop on"]);
    expect(row()).toEqual({ morning: null, evening: null });
    expect(await alertsReach()).toBe(true);
    // It is here, and it has no prayer reminders: neither switch says it does.
    expect(await deviceStatus()).toBe("subscribed");
    expect(await remindersStatus()).toBe("not-subscribed");
  });

  it("leaves the prayers of a browser that has them as they are", async () => {
    await enableReminders("06:30", "22:30");
    await turnAlert("pushCommunity", true);
    expect(row()).toEqual({ morning: "06:30", evening: "22:30" });
  });

  it("asks the browser's question before it waits on anything: it is shown only to a tap", async () => {
    await bringForAlert();
    expect(s.log[0]).toBe("the browser's question");
    s.log = [];
    Object.assign(s, { permission: "default", subscription: null });
    await setReminder("morning", true);
    expect(s.log[0]).toBe("the browser's question");
  });

  it("never turns a prayer on behind the reader when the browser is made again", async () => {
    await turnAlert("pushUpdates", true);
    // The browser dropped it, and the next visit makes another (healWebPush): the route would give a new row 07:00 and 21:00.
    s.subscription = null;
    expect(await healWebPush()).toBe("healed");
    expect(here()).toBe("https://push.example/2");
    expect(row()).toEqual({ morning: null, evening: null });
    expect(await remindersStatus()).toBe("not-subscribed");
  });

  it("nor when it could not be saved at the time", async () => {
    s.route = 500;
    expect(await turnAlert("pushShop", true)).toEqual({ ok: false, line: "profile.followFailed" });
    expect(s.profile.pushShop).toBe(false);
    s.route = "ok";
    expect(await healWebPush()).toBe("healed");
    expect(row()).toEqual({ morning: null, evening: null });
  });
});

describe("what a switch says when it cannot be turned on", () => {
  it("says that the browser blocks them, and saves nothing", async () => {
    s.answers = "denied";
    expect(await turnAlert("pushShop", true)).toEqual({ ok: false, line: "ui.notificationsAreBlockedAtThe" });
    expect(s.log).not.toContain("profile pushShop on");
    expect(s.profile.pushShop).toBe(false);
  });

  it("says nothing to a reader who closed the question: the same tap asks again", async () => {
    s.answers = "default";
    expect(await turnAlert("pushShop", true)).toEqual({ ok: false, line: null });
    expect(s.profile.pushShop).toBe(false);
    s.answers = "granted";
    expect((await turnAlert("pushShop", true)).ok).toBe(true);
  });

  it("turns it on all the same for a reader whose phone has the app", async () => {
    s.phones = [{ user_id: "anna", platform: "ios" }];
    s.answers = "denied";
    expect(await alertsReach()).toBe(true);
    expect((await turnAlert("pushShop", true)).ok).toBe(true);
    expect(s.profile.pushShop).toBe(true);
    // Another reader's phone is nothing to this one.
    s.phones = [{ user_id: "ben", platform: "ios" }];
    expect(await alertsReach()).toBe(false);
  });
});

describe("letting this browser go", () => {
  it("goes with the last thing that was on, and not before", async () => {
    await setReminder("morning", true);
    await turnAlert("pushShop", true);
    await turnAlert("pushUpdates", true);
    await setReminder("morning", false);
    await letGoIfIdle();
    expect(row()).toEqual({ morning: null, evening: null });
    await turnAlert("pushShop", false);
    expect(row()).not.toBeNull();
    await turnAlert("pushUpdates", false);
    expect(s.log).toContain("browser let go");
    expect(s.rows.size).toBe(0);
    expect(await deviceStatus()).toBe("not-subscribed");
  });

  it("goes with no signal too: the browser itself stops, and the next visit does not show it on", async () => {
    await setReminder("evening", true);
    s.route = "offline";
    await disableReminders();
    expect(s.subscription).toBeNull();
    expect(await remindersStatus()).toBe("not-subscribed");
  });

  it("says that one turned off with no signal waits, and sends it when there is one", async () => {
    await setReminder("morning", true);
    await setReminder("evening", true);
    s.route = "offline";
    await setReminder("evening", false);
    expect(row()).toEqual({ morning: "07:00", evening: "21:00" });
    expect(changeWaits()).toBe(true);
    s.route = "ok";
    await healWebPush();
    expect(row()).toEqual({ morning: "07:00", evening: null });
    expect(changeWaits()).toBe(false);
    // Asked when the signal comes back, and not at the next visit alone.
    const { readFileSync } = await import("node:fs");
    expect(readFileSync("components/push/PushHealBridge.tsx", "utf8")).toContain('window.addEventListener("online", heal);');
  });

  it("stays for a prayer when the last alert goes off", async () => {
    await setReminder("evening", true);
    await turnAlert("pushShop", true);
    await turnAlert("pushShop", false);
    expect(row()).toEqual({ morning: null, evening: "21:00" });
  });

  it("stays when the account cannot be read: one let go by mistake goes silent", async () => {
    await setReminder("evening", true);
    s.profile.pushCommunity = true;
    await setReminder("evening", false);
    s.profileAnswers = false;
    await letGoIfIdle();
    expect(row()).toEqual({ morning: null, evening: null });
  });
});

describe("until the privacy page says that a browser is kept for the alerts too", () => {
  beforeEach(() => {
    s.testBuild = false;
  });

  it("is not brought for an alert alone: the row says how it comes, and the browser asks nothing", async () => {
    expect(await turnAlert("pushShop", true)).toEqual({ ok: false, line: "notices.withPrayer" });
    expect(s.log).not.toContain("the browser's question");
    expect(s.rows.size).toBe(0);
    expect(s.profile.pushShop).toBe(false);
  });

  it("says that the browser blocks them where it does, since no prayer would bring it either", async () => {
    s.permission = "denied";
    expect(await turnAlert("pushShop", true)).toEqual({ ok: false, line: "ui.notificationsAreBlockedAtThe" });
  });

  it("takes an alert beside a prayer, or where the reader's phone has the app", async () => {
    await setReminder("evening", true);
    expect((await turnAlert("pushShop", true)).ok).toBe(true);
    expect(row()).toEqual({ morning: null, evening: "21:00" });
    await setReminder("evening", false);
    await letGoIfIdle();
    s.phones = [{ user_id: "anna", platform: "android" }];
    expect((await turnAlert("pushUpdates", true)).ok).toBe(true);
    expect(s.rows.size).toBe(0);
  });

  it("is let go with the last prayer, whatever alert is on", async () => {
    await setReminder("morning", true);
    await turnAlert("pushShop", true);
    await setReminder("morning", false);
    await letGoIfIdle();
    expect(s.log).toContain("browser let go");
    expect(s.subscription).toBeNull();
  });
});
