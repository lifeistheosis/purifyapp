import { readFileSync } from "node:fs";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { NINE_COPY } from "../copy";
import { checkNotificationCopy } from "../doctrine";

/**
 * "Remind me daily" under tonight's prayer (2.1, N46): at nine every evening the phone says it by itself, with no app open
 * and no server behind it. So these hold what the phone is given: one notice and no more, at nine by the phone's own clock,
 * with the reminders a reader sets and never with the silent feasts; and nothing at all for a reader who did not ask for it,
 * asked it to stop, or whose phone lets nothing of Purify through. ./churchDays.test.ts holds the same of the feasts and fasts.
 */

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
  channel: 4,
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
  const call = <G, T>(name: string, answer: (given: G) => T) => async (given: G) => {
    state.calls.push(name);
    if (state.breaks === name) throw new Error("the phone did not answer");
    return answer(given);
  };
  type Given = { notifications: { id: number }[] };
  const api = {
    checkPermissions: call("checkPermissions", () => ({ display: state.says })),
    requestPermissions: call("requestPermissions", () => {
      state.asked += 1;
      state.says = state.answers;
      return { display: state.says };
    }),
    listChannels: call("listChannels", () => ({ channels: [{ id: "purify-notifications", importance: state.channel }, { id: "default", importance: 0 }] })),
    schedule: call("schedule", ({ notifications }: Given) => notifications.forEach((n) => state.laid.set(n.id, n))),
    cancel: call("cancel", ({ notifications }: Given) => notifications.forEach((n) => state.laid.delete(n.id))),
    addListener: async (name: string, heard: (tap: unknown) => void) => {
      expect(name).toBe("localNotificationActionPerformed");
      state.tap = heard;
    },
  };
  return { nativePlugin: async () => (state.has ? { api, platform: state.platform } : null) };
});

const KEPT = "purify:push.nine";
const laid = () => [...state.laid.values()];
const load = () => import("../nine");
/** A return to the app. */
async function back() {
  state.calls = [];
  document.dispatchEvent(new Event("visibilitychange"));
  await vi.advanceTimersByTimeAsync(10);
}

beforeEach(() => {
  Object.assign(state, { store: new Map(), platform: "android", native: true, testBuild: true, has: true, says: "granted", answers: "granted", asked: 0, channel: 4, laid: new Map(), calls: [], breaks: null, tap: null, opened: [], told: 0 });
  vi.resetModules();
  vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout"], now: new Date(2027, 0, 2, 21, 5) });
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
  it("is one notice, at nine every evening, with the reminders a reader sets and not with the silent feasts", async () => {
    const { turnNine } = await load();
    expect(await turnNine(true)).toBe("ok");
    expect(await turnNine(true)).toBe("ok");
    expect(state.store.get(KEPT)).toBe("1");
    const activity = readFileSync(join(process.cwd(), "android/app/src/main/java/net/purifyapp/purify/MainActivity.java"), "utf8");
    const reminders = /String PUSH_CHANNEL = "([^"]+)"/.exec(activity)?.[1];
    expect(reminders).toBeTruthy();
    expect(laid()).toEqual([
      {
        id: 21,
        title: NINE_COPY.title,
        body: NINE_COPY.body,
        largeBody: NINE_COPY.body,
        // An hour with no day to it: both phones say it again each evening, by their own clock.
        schedule: { on: { hour: 21, minute: 0 }, allowWhileIdle: true },
        channelId: reminders,
        sound: "default",
        extra: { url: "/campaigns/nine" },
      },
    ]);
  });

  it("wakes an Android phone that sleeps on every evening, and not on the first alone: our patch to the plugin is for the version that is installed", () => {
    // Laid again after it has spoken, the plugin forgot that it may wake the phone: the second evening's waited until somebody
    // picked it up. Its own version 9 has the same mend, and then the patch goes.
    const { version } = JSON.parse(readFileSync(join(process.cwd(), "node_modules/@capacitor/local-notifications/package.json"), "utf8")) as { version: string };
    const patch = readFileSync(join(process.cwd(), `patches/@capacitor+local-notifications+${version}.patch`), "utf8");
    expect(patch).toContain("+                alarmManager.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, trigger, pendingIntent);");
    expect(patch).toContain("+                    alarmManager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, trigger, pendingIntent);");
    // And yesterday's, still among the phone's notices, does not take tonight's sound away.
    expect(patch).toContain("+        if (intent.getStringExtra(CRON_KEY) != null) notificationManager.cancel(id);");
  });

  it("says what may stand on a lock screen: the hour, and that something is there", () => {
    expect(checkNotificationCopy(NINE_COPY)).toEqual([]);
  });

  it("asks the phone once, and only when it has not been asked", async () => {
    state.says = "prompt";
    const { turnNine } = await load();
    expect(await turnNine(true)).toBe("ok");
    // The same answer is every other notice's too, so the page's other switches read it again.
    expect([state.asked, state.told]).toEqual([1, 1]);
    await turnNine(false);
    await turnNine(true);
    expect(state.asked).toBe(1);
  });

  it("lays nothing and keeps nothing without the phone's permission, or where its reader shut the reminders in its settings", async () => {
    const { nineAllowed, turnNine } = await load();
    for (const [says, channel] of [["denied", 4], ["granted", 0]] as const) {
      Object.assign(state, { says, channel });
      expect(await turnNine(true), says).toBe("shut");
      expect(await nineAllowed(), says).toBe(false);
      expect([laid(), state.store.has(KEPT)], says).toEqual([[], false]);
    }
    // An iPhone has no channels, and is not asked for them.
    Object.assign(state, { platform: "ios", calls: [] });
    expect(await turnNine(true)).toBe("ok");
    expect(await nineAllowed()).toBe(true);
    expect(state.calls).not.toContain("listChannels");
  });

  it("is not on when the phone did not take it", async () => {
    state.breaks = "schedule";
    const { turnNine } = await load();
    expect(await turnNine(true)).toBe("failed");
    expect(state.store.has(KEPT)).toBe(false);
  });
});

describe("turned off", () => {
  it("is taken back, and no other notice with it", async () => {
    state.laid.set(20270106, { id: 20270106 });
    const { turnNine } = await load();
    await turnNine(true);
    expect(await turnNine(false)).toBe("ok");
    expect(laid()).toEqual([{ id: 20270106 }]);
    expect(state.store.has(KEPT)).toBe(false);
  });

  it("is still on when the phone did not give it back, since it will speak", async () => {
    const { turnNine } = await load();
    await turnNine(true);
    state.breaks = "cancel";
    expect(await turnNine(false)).toBe("failed");
    expect(state.store.get(KEPT)).toBe("1");
  });
});

describe("as the app opens", () => {
  it("asks the phone nothing for a reader who never turned it on, then or later", async () => {
    const { startNine } = await load();
    await startNine();
    await vi.advanceTimersByTimeAsync(5000);
    await back();
    expect(state.calls).toEqual([]);
  });

  it("is laid again after the first screen, and at each return: a phone that stopped the app has dropped its alarms, and does not say so", async () => {
    state.store.set(KEPT, "1");
    const { startNine } = await load();
    await startNine();
    await vi.advanceTimersByTimeAsync(2900);
    expect(state.calls).toEqual([]);
    await vi.advanceTimersByTimeAsync(200);
    expect(state.calls).toEqual(["checkPermissions", "schedule"]);
    await back();
    expect(state.calls).toEqual(["checkPermissions", "schedule"]);
    expect(laid()).toHaveLength(1);
  });

  it("is taken back once the phone lets nothing through, and laid when it does again: the wish is kept", async () => {
    state.store.set(KEPT, "1");
    const { startNine } = await load();
    await startNine();
    await vi.advanceTimersByTimeAsync(3100);
    state.says = "denied";
    await back();
    expect([laid(), state.store.get(KEPT)]).toEqual([[], "1"]);
    state.says = "granted";
    await back();
    expect(laid()).toHaveLength(1);
  });

  it("does nothing in a shell from before the plugin, or in a browser", async () => {
    state.store.set(KEPT, "1");
    for (const where of [{ has: false }, { native: false }]) {
      Object.assign(state, { has: true, native: true, calls: [], tap: null }, where);
      vi.resetModules();
      const { layNine, startNine } = await load();
      await startNine();
      await vi.advanceTimersByTimeAsync(3100);
      expect(await layNine()).toBeNull();
      expect([laid(), state.calls, state.tap, state.store.get(KEPT)], JSON.stringify(where)).toEqual([[], [], null, "1"]);
    }
  });

  it("is taken back by a build that has no such prayer, once: put on over a test build, it would speak each evening of a page that is not there", async () => {
    const { turnNine } = await load();
    await turnNine(true);
    state.laid.set(20270106, { id: 20270106 });
    Object.assign(state, { testBuild: false, calls: [], tap: null, breaks: "cancel" });
    vi.resetModules();
    await (await load()).startNine();
    // The phone did not answer: it is asked again the next time the app opens.
    expect([laid().length, state.store.has(KEPT)]).toEqual([2, true]);
    state.breaks = null;
    vi.resetModules();
    const { layNine, startNine } = await load();
    await startNine();
    await vi.advanceTimersByTimeAsync(3100);
    expect(await layNine()).toBeNull();
    expect([laid(), state.store.has(KEPT), state.tap]).toEqual([[{ id: 20270106 }], false, null]);
    state.calls = [];
    vi.resetModules();
    await (await load()).startNine();
    expect(state.calls).toEqual([]);
  });
});

describe("a tap", () => {
  it("opens tonight's prayer once an evening: Android hands the same tap back at every later start", async () => {
    const { startNine } = await load();
    await startNine();
    const tap = (over: object = {}) => state.tap!({ actionId: "tap", notification: { id: 21, extra: { url: "/campaigns/nine" } }, ...over });
    tap();
    tap();
    // After midnight it is the same evening's still, and at the next nine it is another's.
    vi.setSystemTime(new Date(2027, 0, 3, 20, 59));
    tap();
    expect(state.opened).toEqual(["/campaigns/nine"]);
    vi.setSystemTime(new Date(2027, 0, 3, 21, 1));
    tap();
    expect(state.opened).toEqual(["/campaigns/nine", "/campaigns/nine"]);
  });

  it("is not heard when it was wiped away, nor when it was on another notice", async () => {
    const { startNine } = await load();
    await startNine();
    state.tap!({ actionId: "dismiss", notification: { id: 21 } });
    state.tap!({ actionId: "tap", notification: { id: 20270106, extra: { url: "/calendar" } } });
    state.tap!({ actionId: "tap" });
    expect(state.opened).toEqual([]);
  });
});
