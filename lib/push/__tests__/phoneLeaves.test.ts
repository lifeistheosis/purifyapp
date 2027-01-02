import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * A phone's leaving is said until it is heard (lib/push/native.ts: unlinkNative, sayLeaving, giveToAccount).
 *
 * The app's half, run against a small website that keeps the phones' rows as /api/push/device does: a registration
 * gives the phone to the account signed in; a leave with an account lets go that account's row of the token, and one
 * without an account lets go the row of exactly that token. None of it can be walked in a browser: it takes a phone.
 */

type Call = { method: string; account: string | null; token: string };

const phone = vi.hoisted(() => ({
  store: new Map<string, string>(),
  platform: "android" as "android" | "ios" | null,
  account: null as string | null,
  /** Whose each token is, as the website has it. */
  rows: new Map<string, string>(),
  /** What reached the website, in the order it was heard. */
  heard: [] as Call[],
  signal: true,
  /** How long a call is on its way, by its method; 0 is at once. */
  way: { DELETE: 0, POST: 0 } as Record<string, number>,
  status: 200,
  listeners: new Map<string, (arg: unknown) => unknown>(),
}));

vi.mock("@/lib/platform/native", () => ({ nativePlatform: () => phone.platform }));
vi.mock("@/lib/supabase/localSession", () => ({
  readLocalSessionUser: () => (phone.account ? { id: phone.account } : null),
}));
vi.mock("@/lib/api/client", () => ({
  apiFetch: async (path: string, init: RequestInit = {}, { alone = false }: { alone?: boolean } = {}) => {
    const method = init.method ?? "GET";
    const account = alone ? null : phone.account;
    if (!phone.signal) throw new TypeError("Failed to fetch");
    if (phone.way[method]) {
      await new Promise<void>((resolve, reject) => {
        const timer = setTimeout(resolve, phone.way[method]);
        init.signal?.addEventListener("abort", () => {
          clearTimeout(timer);
          reject(new DOMException("Aborted", "AbortError"));
        });
      });
    }
    const token =
      method === "POST"
        ? (JSON.parse(String(init.body)) as { token: string }).token
        : new URL(path, "https://purifyapp.net").searchParams.get("token")!;
    phone.heard.push({ method, account, token });
    if (phone.status !== 200) return { ok: false, status: phone.status };
    if (method === "POST") {
      if (!account) return { ok: false, status: 401 };
      phone.rows.set(token, account);
    } else if (!account || phone.rows.get(token) === account) phone.rows.delete(token);
    return { ok: true, status: 200 };
  },
}));
vi.mock("@capacitor/push-notifications", () => ({
  PushNotifications: {
    checkPermissions: async () => ({ receive: "granted" }),
    requestPermissions: async () => ({ receive: "granted" }),
    addListener: async (name: string, fn: (arg: unknown) => unknown) => {
      phone.listeners.set(name, fn);
      return { remove: async () => {} };
    },
    register: async () => void (await phone.listeners.get("registration")?.({ value: "this-phone" })),
  },
}));

import { disableNative, LEAVE_WAIT_MS, refreshNative, relinkNative, sayLeaving, SAVE_WAIT_MS, UNLINK_WAIT_MS, unlinkNative, updateNativeTimes } from "../native";

const LEAVE = "purify:push.native-leave";

/** A phone with its reminders on, its token known, and `account` signed in. */
function signedIn(account: string) {
  phone.account = account;
  phone.store.set("purify:push.native-on", "1");
  phone.store.set("purify:push.native-token", "this-phone");
  phone.store.set("purify:push.native-user", account);
  phone.rows.set("this-phone", account);
}
const signOut = async () => {
  await unlinkNative();
  phone.account = null;
};
const signIn = (account: string) => {
  phone.account = account;
  return relinkNative(account);
};

beforeEach(() => {
  phone.store = new Map();
  phone.platform = "android";
  phone.account = null;
  phone.rows = new Map([["another-phone", "anna"]]);
  phone.heard = [];
  phone.signal = true;
  phone.way = { DELETE: 0, POST: 0 };
  phone.status = 200;
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (k: string) => phone.store.get(k) ?? null,
      setItem: (k: string, v: string) => void phone.store.set(k, v),
      removeItem: (k: string) => void phone.store.delete(k),
    },
  });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("a phone's leaving is said until it is heard", () => {
  it("keeps nothing when the website answers at once", async () => {
    signedIn("anna");
    await signOut();
    expect(phone.rows.has("this-phone")).toBe(false);
    expect(phone.store.has(LEAVE)).toBe(false);
    await sayLeaving();
    expect(phone.heard).toEqual([{ method: "DELETE", account: "anna", token: "this-phone" }]);
  });

  it("says it again, by the token alone, once the signal is back", async () => {
    signedIn("anna");
    phone.signal = false;
    await signOut();
    expect(phone.store.get(LEAVE)).toBe("this-phone");
    // The app opens, still without a signal: the mark stays.
    await sayLeaving();
    expect(phone.store.get(LEAVE)).toBe("this-phone");
    expect(phone.rows.get("this-phone")).toBe("anna");

    phone.signal = true;
    await sayLeaving();
    expect(phone.heard).toEqual([{ method: "DELETE", account: null, token: "this-phone" }]);
    expect(phone.rows).toEqual(new Map([["another-phone", "anna"]]));
    expect(phone.store.has(LEAVE)).toBe(false);
    await sayLeaving();
    expect(phone.heard).toHaveLength(1);
  });

  it("keeps it when the website does not answer in time, or answers anything but yes", async () => {
    vi.useFakeTimers();
    signedIn("anna");
    phone.way.DELETE = 60_000;
    const going = signOut();
    await vi.advanceTimersByTimeAsync(3_000);
    await going;
    expect(phone.store.get(LEAVE)).toBe("this-phone");
    vi.useRealTimers();
    phone.way.DELETE = 0;
    for (const status of [401, 429, 500, 503]) {
      phone.status = status;
      await sayLeaving();
      expect(phone.store.get(LEAVE), String(status)).toBe("this-phone");
    }
  });

  it("has the mark before it asks, so an app closed in the middle still has it", async () => {
    vi.useFakeTimers();
    signedIn("anna");
    phone.way.DELETE = 60_000;
    void unlinkNative();
    expect(phone.store.get(LEAVE)).toBe("this-phone");
  });

  it("is never said while an account with its reminders on here is signed in", async () => {
    signedIn("ben");
    phone.store.set(LEAVE, "this-phone");
    await sayLeaving();
    expect(phone.heard).toEqual([]);
    expect(phone.rows.get("this-phone")).toBe("ben");
  });

  it("is one question at a time", async () => {
    vi.useFakeTimers();
    phone.store.set(LEAVE, "this-phone");
    phone.way.DELETE = 1_000;
    const both = Promise.all([sayLeaving(), sayLeaving()]);
    await vi.advanceTimersByTimeAsync(1_000);
    await both;
    expect(phone.heard).toHaveLength(1);
  });

  it("says nothing in a browser", async () => {
    phone.platform = null;
    phone.store.set(LEAVE, "this-phone");
    await sayLeaving();
    expect(phone.heard).toEqual([]);
  });
});

describe("the account that signs in next keeps this phone", () => {
  for (const next of ["ben", "anna"]) {
    it(`drops the mark once the phone is ${next}'s`, async () => {
      signedIn("anna");
      phone.signal = false;
      await signOut();
      phone.signal = true;
      await signIn(next);
      expect(phone.store.has(LEAVE)).toBe(false);
      await sayLeaving();
      phone.account = null;
      await sayLeaving();
      expect(phone.heard.map((c) => c.method)).not.toContain("DELETE");
      expect(phone.rows.get("this-phone")).toBe(next);
    });
  }

  it("keeps the mark when the registration was not taken, and says nothing beside it", async () => {
    signedIn("anna");
    phone.signal = false;
    await signOut();
    phone.signal = true;
    phone.status = 500;
    await signIn("ben");
    await sayLeaving();
    expect(phone.heard.map((c) => c.method)).toEqual(["POST"]);
    expect(phone.store.get(LEAVE)).toBe("this-phone");
    // The next launch.
    phone.status = 200;
    await refreshNative();
    expect(phone.rows.get("this-phone")).toBe("ben");
    expect(phone.store.has(LEAVE)).toBe(false);
  });

  it("says nothing while a registration is on its way", async () => {
    vi.useFakeTimers();
    phone.account = "ben";
    phone.store.set("purify:push.native-token", "this-phone");
    phone.store.set(LEAVE, "this-phone");
    phone.rows.set("this-phone", "anna");
    phone.way.POST = 1_000;
    const going = updateNativeTimes({ morning: "06:15" });
    await vi.advanceTimersByTimeAsync(100);
    await sayLeaving();
    await vi.advanceTimersByTimeAsync(1_000);
    await going;
    expect(phone.heard.map((c) => c.method)).toEqual(["POST"]);
    expect(phone.rows.get("this-phone")).toBe("ben");
    expect(phone.store.has(LEAVE)).toBe(false);
  });

  it("keeps the mark of an account that signed out while it was being registered", async () => {
    vi.useFakeTimers();
    signedIn("ben");
    phone.way = { POST: 1_000, DELETE: 60_000 };
    void refreshNative();
    await vi.advanceTimersByTimeAsync(100);
    const going = signOut();
    await vi.advanceTimersByTimeAsync(3_000);
    await going;
    expect(phone.rows.get("this-phone")).toBe("ben");
    expect(phone.store.get(LEAVE)).toBe("this-phone");
  });

  it("registers only once a leave already on its way has been answered", async () => {
    vi.useFakeTimers();
    signedIn("anna");
    phone.signal = false;
    await signOut();
    phone.signal = true;
    phone.way.DELETE = 2_000;
    void sayLeaving();
    await vi.advanceTimersByTimeAsync(100);
    const joining = signIn("ben");
    await vi.advanceTimersByTimeAsync(1_000);
    expect(phone.heard).toEqual([]);
    await vi.advanceTimersByTimeAsync(1_000);
    await joining;
    expect(phone.heard.map((c) => c.method)).toEqual(["DELETE", "POST"]);
    expect(phone.rows.get("this-phone")).toBe("ben");
  });

  it("does not wait for ever, and nothing late comes in behind it", async () => {
    vi.useFakeTimers();
    signedIn("anna");
    phone.signal = false;
    await signOut();
    phone.signal = true;
    phone.way.DELETE = 60_000;
    void sayLeaving();
    await vi.advanceTimersByTimeAsync(100);
    const joining = signIn("ben");
    await vi.advanceTimersByTimeAsync(LEAVE_WAIT_MS);
    await joining;
    await vi.advanceTimersByTimeAsync(120_000);
    expect(phone.heard.map((c) => c.method)).toEqual(["POST"]);
    expect(phone.rows.get("this-phone")).toBe("ben");
    // A reader turning reminders on is still answered inside their own wait.
    expect(LEAVE_WAIT_MS).toBeLessThanOrEqual(SAVE_WAIT_MS / 2);
  });

  it("holds for every way a phone is registered: the launch and a change of times", async () => {
    for (const register of [refreshNative, () => updateNativeTimes({ morning: "06:15" })]) {
      vi.useFakeTimers();
      signedIn("ben");
      phone.heard = [];
      phone.account = null;
      phone.store.set(LEAVE, "this-phone");
      phone.way.DELETE = 1_000;
      void sayLeaving();
      await vi.advanceTimersByTimeAsync(10);
      phone.account = "ben";
      const going = register();
      await vi.advanceTimersByTimeAsync(1_000);
      await going;
      expect(phone.heard.map((c) => c.method)).toEqual(["DELETE", "POST"]);
      expect(phone.rows.get("this-phone")).toBe("ben");
      expect(phone.store.has(LEAVE)).toBe(false);
      vi.useRealTimers();
    }
  });
});

// Nobody takes the phone over while its reminders are off, so the row of the account that left would stand, and its
// notifications would come to whoever signed in next.
describe("with this phone's reminders off, the leaving is still owed after a sign-in", () => {
  for (const next of ["ben", "anna"]) {
    it(`lets the old row go when ${next} signs in`, async () => {
      signedIn("anna");
      phone.signal = false;
      await disableNative();
      await signOut();
      expect(phone.rows.get("this-phone")).toBe("anna");
      expect(phone.store.get(LEAVE)).toBe("this-phone");

      phone.signal = true;
      await signIn(next);
      expect(phone.heard).toEqual([{ method: "DELETE", account: null, token: "this-phone" }]);
      expect(phone.rows).toEqual(new Map([["another-phone", "anna"]]));
      expect(phone.store.has(LEAVE)).toBe(false);
      await signIn(next);
      await sayLeaving();
      expect(phone.heard).toHaveLength(1);
    });
  }

  // The checker's find 12 (docs/plans/update-notes/test-builds/check-126.md): said off, and sent to for ever after.
  it("is owed by a reader who turned the last one off with no signal, and is still here", async () => {
    signedIn("anna");
    phone.signal = false;
    await disableNative();
    expect(phone.rows.get("this-phone")).toBe("anna");
    phone.signal = true;
    await sayLeaving();
    expect(phone.rows.has("this-phone")).toBe(false);
    expect(phone.store.has(LEAVE)).toBe(false);
  });

  it("does not hold the switch for a website that is silent, and nothing late comes in behind a new yes", async () => {
    vi.useFakeTimers();
    signedIn("anna");
    phone.way.DELETE = 60_000;
    const off = disableNative();
    await vi.advanceTimersByTimeAsync(UNLINK_WAIT_MS);
    await off;
    phone.store.set("purify:push.native-on", "1");
    await refreshNative();
    await vi.advanceTimersByTimeAsync(120_000);
    expect(phone.heard.map((c) => c.method)).toEqual(["POST"]);
    expect(phone.rows.get("this-phone")).toBe("anna");
    expect(phone.store.has(LEAVE)).toBe(false);
  });

  it("is said again when the signal comes back, with the account signed in", async () => {
    phone.store.set(LEAVE, "this-phone");
    phone.rows.set("this-phone", "anna");
    phone.signal = false;
    await signIn("ben");
    expect(phone.store.get(LEAVE)).toBe("this-phone");
    phone.signal = true;
    await sayLeaving();
    expect(phone.rows.has("this-phone")).toBe(false);
    expect(phone.store.has(LEAVE)).toBe(false);
  });
});

it("asks as the app opens, when the signal comes back and when the app comes to the front", async () => {
  const { readFileSync } = await import("node:fs");
  const bridge = readFileSync("components/native/NativeBridge.tsx", "utf8");
  expect(bridge).toMatch(/setTimeout\(\(\) => \{\s*void sayLeaving\(\);\s*void refreshNative\(\);/);
  // What the reader changed is said again at the same moments: refreshNative says it as the app opens.
  expect(bridge).toMatch(/const again = \(\) => \{\s*if \(document\.visibilityState !== "visible"\) return;\s*void sayLeaving\(\);\s*void sayTimes\(\);\s*\};/);
  expect(bridge).toContain('window.addEventListener("online", again);');
  expect(bridge).toContain('document.addEventListener("visibilitychange", again);');
});
