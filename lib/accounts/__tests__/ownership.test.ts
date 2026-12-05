import vm from "node:vm";

import { afterEach, describe, expect, it, vi } from "vitest";

/**
 * Each account's things kept apart on one phone or browser (2.0, the account switcher; his word
 * of 2026-12-05: "allow this account switcher to be smooth and seamless and without any bugs").
 *
 * What a reader keeps lives on the device and syncs to whichever account is signed in, so before
 * this a second account on the same device was handed the first one's journal, notes and places,
 * and with Plus sent them to its own account. lib/accounts/ownership.ts names the account whose
 * things the device holds, puts them away under its id when another account signs in, and brings
 * the other's back. The pre-paint script does it before anything reads them, so no page that has
 * read one account's things ever sees another's.
 *
 * This file holds the move (nothing deleted, nothing crossed, the device's own keys left where
 * they are, a move cut short finished by the next, a full storage undone), the switch the apps
 * leave for the fresh start, and the pre-paint script run on its own, as the browser runs it.
 */

import {
  ACCOUNTS_PREPAINT,
  KEPT_PREFIX,
  OWNER_KEY,
  PENDING_KEY,
  SWITCHED_KEY,
  applyPendingSwitch,
  deviceBelongsTo,
  reconcileOwner,
  releaseOwner,
  restartPending,
  sessionUserId,
} from "@/lib/accounts/ownership";
import { SESSIONS_KEY } from "@/lib/accounts/saved";
import { NATIVE_SESSION_KEY } from "@/lib/supabase/nativeStore";

import { MemoryStorage, cookieFor, nativeStoreFor } from "./memoryStorage";

const A = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const B = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("whose sign-in is stored", () => {
  it("reads the apps' store", () => {
    expect(sessionUserId(JSON.stringify(nativeStoreFor(A)), "")).toBe(A);
  });

  it("reads the website's cookies, base64 and in chunks, with a name in another script", () => {
    expect(sessionUserId(null, cookieFor(B))).toBe(B);
  });

  it("reads keys of that name an older website left in storage", () => {
    const s = new MemoryStorage({ "sb-placeholder-auth-token": JSON.stringify({ user: { id: A } }) });
    expect(sessionUserId(null, "", s.asStorage)).toBe(A);
  });

  it("reads nothing as signed out: no store, a store in another shape, a code verifier, a broken value", () => {
    expect(sessionUserId(null, "")).toBeNull();
    expect(sessionUserId("{not json", "")).toBeNull();
    expect(sessionUserId(JSON.stringify({ name: "x" }), "")).toBeNull();
    expect(sessionUserId(JSON.stringify([{ name: "sb-placeholder-auth-token-code-verifier", value: "v" }]), "")).toBeNull();
    expect(sessionUserId(null, "sb-placeholder-auth-token=base64-%%%")).toBeNull();
    expect(sessionUserId(JSON.stringify([{ name: "sb-placeholder-auth-token", value: JSON.stringify({ user: {} }) }]), "")).toBeNull();
  });
});

/** A device as one account left it: its things, and the device's own. */
function deviceOf(owner: string | null, extra: Record<string, string> = {}): MemoryStorage {
  return new MemoryStorage({
    ...(owner ? { [OWNER_KEY]: owner } : {}),
    "purify:journal": `journal of ${owner}`,
    "purify:bookmarks": `bookmarks of ${owner}`,
    "purify.reader.theme": "candlelight",
    "purify.prayers.morning.dates": '["2026-12-04"]',
    // The device's own: they stay for every account.
    [NATIVE_SESSION_KEY]: JSON.stringify(nativeStoreFor(owner ?? A)),
    "purify:language": "el",
    "purify:push.native-token": "token",
    "purify:bibles.saved": '["kjv"]',
    "purify:chants.saved": '["agni"]',
    "purify.bible.download": "kjv",
    "purify.intro.day": "2026-12-05",
    "purify:onboarded": "1",
    "purify:whatsNewSeen": "2.0",
    "purify.accounts.list": "[]",
    // Not Purify's at all.
    "other-app": "left alone",
    ...extra,
  });
}

const DEVICE_KEYS = [
  NATIVE_SESSION_KEY,
  "purify:language",
  "purify:push.native-token",
  "purify:bibles.saved",
  "purify:chants.saved",
  "purify.bible.download",
  "purify.intro.day",
  "purify:onboarded",
  "purify:whatsNewSeen",
  "purify.accounts.list",
  "other-app",
];

describe("the device's things move with the account signed in", () => {
  it("the first account to sign in keeps what the device holds, and nothing moves", () => {
    const s = deviceOf(null);
    const before = s.dump();
    expect(reconcileOwner(s.asStorage, A, null)).toBe(false);
    expect(s.getItem(OWNER_KEY)).toBe(A);
    const after = s.dump();
    delete after[OWNER_KEY];
    expect(after).toEqual(before);
  });

  it("the account already the owner moves nothing", () => {
    const s = deviceOf(A);
    const before = s.dump();
    expect(reconcileOwner(s.asStorage, A, null)).toBe(false);
    expect(s.dump()).toEqual(before);
  });

  it("another account: the owner's things are put away under its id, the device's stay, nothing is lost", () => {
    const s = deviceOf(A);
    const session = new MemoryStorage({ "purify:tour.place": "3" });
    const mine = { ...s.dump() };
    expect(reconcileOwner(s.asStorage, B, session.asStorage)).toBe(true);
    expect(s.getItem(OWNER_KEY)).toBe(B);
    for (const k of ["purify:journal", "purify:bookmarks", "purify.reader.theme", "purify.prayers.morning.dates"]) {
      expect(s.getItem(k), k).toBeNull();
      expect(s.getItem(`${KEPT_PREFIX}${A}:${k}`), k).toBe(mine[k]);
    }
    for (const k of DEVICE_KEYS) expect(s.getItem(k), k).toBe(mine[k]);
    expect(session.length).toBe(0);
  });

  it("and back: each account finds exactly its own", () => {
    const s = deviceOf(A);
    const mine = s.dump();
    reconcileOwner(s.asStorage, B, null);
    s.setItem("purify:journal", "journal of B");
    reconcileOwner(s.asStorage, A, null);
    expect(s.dump()).toEqual({ ...mine, [`${KEPT_PREFIX}${B}:purify:journal`]: "journal of B" });
    reconcileOwner(s.asStorage, B, null);
    expect(s.getItem("purify:journal")).toBe("journal of B");
    expect(s.getItem("purify:bookmarks")).toBeNull();
    expect(s.getItem(`${KEPT_PREFIX}${A}:purify:bookmarks`)).toBe(mine["purify:bookmarks"]);
  });

  it("a move cut short before the owner changed is finished by the next one", () => {
    // The app closed with the journal put away and removed, the bookmarks put away but not yet removed.
    const s = deviceOf(A);
    const mine = s.dump();
    s.setItem(`${KEPT_PREFIX}${A}:purify:journal`, mine["purify:journal"]);
    s.removeItem("purify:journal");
    s.setItem(`${KEPT_PREFIX}${A}:purify:bookmarks`, mine["purify:bookmarks"]);
    expect(reconcileOwner(s.asStorage, B, null)).toBe(true);
    expect(s.getItem(`${KEPT_PREFIX}${A}:purify:journal`)).toBe(mine["purify:journal"]);
    expect(s.getItem(`${KEPT_PREFIX}${A}:purify:bookmarks`)).toBe(mine["purify:bookmarks"]);
    expect(s.getItem("purify:bookmarks")).toBeNull();
  });

  it("a move cut short after the owner changed brings the rest of the account's things back", () => {
    const s = new MemoryStorage({
      [OWNER_KEY]: B,
      "purify:journal": "journal of B",
      [`${KEPT_PREFIX}${B}:purify:bookmarks`]: "bookmarks of B",
      [`${KEPT_PREFIX}${A}:purify:journal`]: "journal of A",
    });
    expect(reconcileOwner(s.asStorage, B, null)).toBe(true);
    expect(s.getItem("purify:bookmarks")).toBe("bookmarks of B");
    expect(s.getItem(`${KEPT_PREFIX}${B}:purify:bookmarks`)).toBeNull();
    expect(s.getItem(`${KEPT_PREFIX}${A}:purify:journal`)).toBe("journal of A");
  });

  it("what comes back never writes over what the device holds", () => {
    const s = new MemoryStorage({ [OWNER_KEY]: B, "purify:journal": "newer", [`${KEPT_PREFIX}${B}:purify:journal`]: "older" });
    reconcileOwner(s.asStorage, B, null);
    expect(s.getItem("purify:journal")).toBe("newer");
    expect(s.getItem(`${KEPT_PREFIX}${B}:purify:journal`)).toBeNull();
  });

  it("a storage too full to put a thing away undoes the move, stays the owner's, and says so", () => {
    const base = deviceOf(A, { "purify:notes": "x".repeat(400) });
    const full = new MemoryStorage(base.dump(), JSON.stringify(base.dump()).length + 100);
    const before = full.dump();
    expect(() => reconcileOwner(full.asStorage, B, null)).toThrow(/quota/i);
    expect(full.dump()).toEqual(before);
  });

  it("says no account for no id", () => {
    const s = deviceOf(A);
    expect(reconcileOwner(s.asStorage, "", null)).toBe(false);
    expect(s.getItem(OWNER_KEY)).toBe(A);
  });
});

describe("a switch in the apps, left for the fresh start", () => {
  it("puts the other account's sign-in in the store and keeps this one's for it", () => {
    const s = new MemoryStorage({
      [NATIVE_SESSION_KEY]: JSON.stringify(nativeStoreFor(A, "r-newest")),
      [SESSIONS_KEY]: JSON.stringify({ [B]: nativeStoreFor(B) }),
      [PENDING_KEY]: JSON.stringify({ id: B, store: nativeStoreFor(B) }),
    });
    expect(applyPendingSwitch(s.asStorage, sessionUserId)).toBe(true);
    expect(JSON.parse(s.getItem(NATIVE_SESSION_KEY) as string)).toEqual(nativeStoreFor(B));
    // The newest sign-in this account had as the page closed is the one kept.
    expect(JSON.parse(s.getItem(SESSIONS_KEY) as string)).toEqual({ [A]: nativeStoreFor(A, "r-newest") });
    expect(s.getItem(PENDING_KEY)).toBeNull();
  });

  it("from signed out, keeps nothing and signs the other account in", () => {
    const s = new MemoryStorage({ [PENDING_KEY]: JSON.stringify({ id: B, store: nativeStoreFor(B) }) });
    expect(applyPendingSwitch(s.asStorage, sessionUserId)).toBe(true);
    expect(JSON.parse(s.getItem(SESSIONS_KEY) as string)).toEqual({});
    expect(sessionUserId(s.getItem(NATIVE_SESSION_KEY), "")).toBe(B);
  });

  it("drops a switch that is not what it says, or cannot be read, and changes nothing else", () => {
    const store = JSON.stringify(nativeStoreFor(A));
    for (const bad of [JSON.stringify({ id: B, store: nativeStoreFor(A) }), JSON.stringify({ id: B, store: [] }), "{", "null"]) {
      const s = new MemoryStorage({ [NATIVE_SESSION_KEY]: store, [PENDING_KEY]: bad });
      expect(applyPendingSwitch(s.asStorage, sessionUserId), bad).toBe(false);
      expect(s.dump(), bad).toEqual({ [NATIVE_SESSION_KEY]: store });
    }
    const none = new MemoryStorage({ [NATIVE_SESSION_KEY]: store });
    expect(applyPendingSwitch(none.asStorage, sessionUserId)).toBe(false);
  });
});

/** Runs the pre-paint script as the browser does: on its own, with nothing of this module in scope. */
function runPrepaint(local: MemoryStorage, session: MemoryStorage, cookie = "") {
  const attrs: Record<string, string> = {};
  const context = {
    window: { localStorage: local.asStorage, sessionStorage: session.asStorage },
    document: {
      cookie,
      documentElement: { setAttribute: (k: string, v: string) => (attrs[k] = v) },
    },
    atob,
    TextDecoder,
  };
  vm.runInNewContext(ACCOUNTS_PREPAINT, context);
  return attrs;
}

describe("the pre-paint script, run on its own", () => {
  it("finishes a switch in the apps: the other account's sign-in, its things, a soft first paint", () => {
    const local = deviceOf(A, {
      [`${KEPT_PREFIX}${B}:purify:journal`]: "journal of B",
      [SESSIONS_KEY]: JSON.stringify({ [B]: nativeStoreFor(B) }),
      [PENDING_KEY]: JSON.stringify({ id: B, store: nativeStoreFor(B) }),
      [SWITCHED_KEY]: "1",
    });
    const session = new MemoryStorage({ "purify.accounts.restart": B, "purify:tour.place": "2" });
    const mine = local.dump();
    const attrs = runPrepaint(local, session);
    expect(attrs["data-account-switched"]).toBe("");
    expect(local.getItem(SWITCHED_KEY)).toBeNull();
    expect(sessionUserId(local.getItem(NATIVE_SESSION_KEY), "")).toBe(B);
    expect(local.getItem(OWNER_KEY)).toBe(B);
    expect(local.getItem("purify:journal")).toBe("journal of B");
    expect(local.getItem("purify:bookmarks")).toBeNull();
    expect(local.getItem(`${KEPT_PREFIX}${A}:purify:bookmarks`)).toBe(mine["purify:bookmarks"]);
    expect(JSON.parse(local.getItem(SESSIONS_KEY) as string)).toEqual({ [A]: nativeStoreFor(A) });
    expect(session.length).toBe(0);
  });

  it("on the website, moves the device's things to the account the cookies name", () => {
    const local = deviceOf(A);
    local.removeItem(NATIVE_SESSION_KEY);
    const attrs = runPrepaint(local, new MemoryStorage(), cookieFor(B));
    expect(attrs).toEqual({});
    expect(local.getItem(OWNER_KEY)).toBe(B);
    expect(local.getItem(`${KEPT_PREFIX}${A}:purify:journal`)).toBe(`journal of ${A}`);
  });

  it("signed out, or signed in as the owner, changes nothing", () => {
    const out = deviceOf(A);
    out.removeItem(NATIVE_SESSION_KEY);
    const before = out.dump();
    runPrepaint(out, new MemoryStorage());
    expect(out.dump()).toEqual(before);
    const same = deviceOf(A);
    const sameBefore = same.dump();
    runPrepaint(same, new MemoryStorage());
    expect(same.dump()).toEqual(sameBefore);
  });

  it("never throws into the page, whatever the storage does", () => {
    const broken = {
      getItem: () => {
        throw new Error("denied");
      },
    } as unknown as MemoryStorage;
    expect(() =>
      vm.runInNewContext(ACCOUNTS_PREPAINT, {
        window: { localStorage: broken, sessionStorage: broken },
        document: { cookie: "", documentElement: { setAttribute: () => {} } },
        atob,
        TextDecoder,
      }),
    ).not.toThrow();
  });

  it("carries the same keys as the modules that read and write them", () => {
    expect(ACCOUNTS_PREPAINT).toContain(`'${NATIVE_SESSION_KEY}'`);
    expect(reconcileOwner.toString()).toContain(`"${OWNER_KEY}"`);
    expect(reconcileOwner.toString()).toContain(`"${KEPT_PREFIX}"`);
    expect(applyPendingSwitch.toString()).toContain(`"${PENDING_KEY}"`);
    expect(applyPendingSwitch.toString()).toContain(`"${SESSIONS_KEY}"`);
    expect(applyPendingSwitch.toString()).toContain(`"${NATIVE_SESSION_KEY}"`);
    // Every key the switcher keeps for itself is the device's, so a move never carries it away.
    expect(reconcileOwner.toString()).toContain(`"purify.accounts."`);
    expect(SESSIONS_KEY.startsWith("purify.accounts.")).toBe(true);
    expect(PENDING_KEY.startsWith("purify.accounts.")).toBe(true);
  });
});

describe("whose the device's things are, for what sends them", () => {
  function stubOwner(owner: string | null, switched = false) {
    const local = new MemoryStorage({ ...(owner ? { [OWNER_KEY]: owner } : {}), ...(switched ? { [SWITCHED_KEY]: "1" } : {}) });
    vi.stubGlobal("window", { localStorage: local.asStorage });
    return local;
  }

  it("belongs to the owner, or to anyone before an account has signed in here; never to no one", () => {
    stubOwner(A);
    expect(deviceBelongsTo(A)).toBe(true);
    expect(deviceBelongsTo(B)).toBe(false);
    expect(deviceBelongsTo(null)).toBe(false);
    stubOwner(null);
    expect(deviceBelongsTo(B)).toBe(true);
  });

  it("an account deleted lets the device's things go to the next account, as before there were two", () => {
    const local = stubOwner(A);
    releaseOwner(B);
    expect(local.getItem(OWNER_KEY)).toBe(A);
    releaseOwner(A);
    expect(local.getItem(OWNER_KEY)).toBeNull();
  });

  it("knows when the app is about to start again as another account", () => {
    stubOwner(A, true);
    expect(restartPending()).toBe(true);
    stubOwner(A);
    expect(restartPending()).toBe(false);
  });
});
