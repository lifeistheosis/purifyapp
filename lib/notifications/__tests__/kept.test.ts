// Settings, Notifications opens whole (build 105 note 1, his word of 2026-12-05 on two
// screenshots of the page as it loaded: "the notifications section doesn't load in optimally").
// Each of its three cards waited on its own answer and then stood up at its own moment: "Checking…"
// in two of them, Community's card not there at all until its answer, and the page moved under
// the reader three times. Now what each card last read is kept on the device for its account, the
// page opens as the reader left it, and with nothing kept each card stands at once in its own
// shape, only its controls waiting. Every test here fails on build 105's code.

import fs from "node:fs";
import path from "node:path";

import { beforeAll, beforeEach, describe, expect, it } from "vitest";

const read = (f: string) => fs.readFileSync(path.join(process.cwd(), f), "utf8");

/** A phone's storage, and the account signed in on it (lib/supabase/localSession.ts reads the cookie jar). */
const kept = new Map<string, string>();
const storage = {
  getItem: (k: string) => kept.get(k) ?? null,
  setItem: (k: string, v: string) => void kept.set(k, String(v)),
  removeItem: (k: string) => void kept.delete(k),
};
function signIn(id: string) {
  const session = { access_token: "t", refresh_token: "t", user: { id } };
  (globalThis as { document: { cookie: string } }).document.cookie = `sb-abcdefghijklmnopqrst-auth-token=${encodeURIComponent(JSON.stringify(session))}`;
}

type Kept = typeof import("@/lib/notifications/kept");
let mod: Kept;

beforeAll(async () => {
  Object.assign(globalThis, { localStorage: storage, window: { localStorage: storage }, document: { cookie: "" } });
  mod = await import("@/lib/notifications/kept");
});
beforeEach(() => {
  kept.clear();
  signIn("reader-a");
});

describe("what the page last read, kept on the device", () => {
  it("is kept for the account it was read for, and given back to it", () => {
    expect(mod.readKeptNotifications()).toBeNull();
    mod.keepNotifications({ community: true });
    mod.keepNotifications({ email: { productUpdates: true, shopOffers: false } });
    mod.keepNotifications({ reminders: { kind: "subscribed", times: { morning: "07:10", evening: "21:30" } } });
    const now = mod.readKeptNotifications();
    expect(now).toEqual({
      user: "reader-a",
      community: true,
      email: { productUpdates: true, shopOffers: false },
      reminders: { kind: "subscribed", times: { morning: "07:10", evening: "21:30" } },
    });
    // The same object while nothing changes, as React's store asks.
    expect(mod.readKeptNotifications()).toBe(now);
  });

  it("is never shown to another account", () => {
    mod.keepNotifications({ community: true });
    signIn("reader-b");
    expect(mod.readKeptNotifications()).toBeNull();
    // Nor kept with nobody signed in.
    (globalThis as { document: { cookie: string } }).document.cookie = "";
    mod.keepNotifications({ community: false });
    signIn("reader-a");
    expect(mod.readKeptNotifications()?.community).toBe(true);
  });
});

describe("the page stands whole from its first frame", () => {
  const push = read("components/profile/PushOptIn.tsx");
  const alerts = read("components/profile/AlertSwitches.tsx");
  const community = read("components/profile/CommunityPushSwitch.tsx");
  const email = read("components/profile/EmailPreferences.tsx");

  it("says no \"Checking…\" anywhere: what was kept, or a switch that says neither", () => {
    for (const [name, src] of [["PushOptIn", push], ["AlertSwitches", alerts], ["CommunityPushSwitch", community], ["EmailPreferences", email]] as const) {
      expect(src, name).not.toContain('t("ui.checking")');
      expect(src, name).toContain("useKeptNotifications()");
    }
    // What was kept is known, and so is an answer. Before either, the switch has its room and says neither
    // (components/notifications/: `known`).
    expect(push).toContain('const view: State = state.kind === "loading" && kept ? kept : state;');
    expect(push).toContain('known={view.kind !== "loading"}');
    expect(community).toContain("known={!waiting || kept !== undefined}");
    expect(email).toContain("const known = !waiting || kept !== null;");
  });

  it("draws every email list's words at once, only its switch waiting", () => {
    expect(email).toContain('const shown: Prefs | null = state.kind === "ready" ? state.prefs : waiting ? (kept ?? EVERY_LIST) : null;');
    expect(email).toContain("waiting={waiting || saving}");
    expect(email).toContain("keepNotifications({ email: prefs });");
  });

  it("stands Community's row at once in Settings, where it used to come a beat late", () => {
    expect(community).not.toContain('if (state.kind !== "ready") return null;');
    expect(community).toContain("keepNotifications({ community: on });");
  });

  it("keeps each answer, and each change the reader makes", () => {
    // What is said anywhere of the prayers is said through settle, which keeps it: the page's answers too.
    expect(push).toMatch(/const settle = useCallback\(\(next: KeptReminders\) => \{\s*setState\(next\);\s*setWaits\(changeWaits\(\)\);\s*keepNotifications\(\{ reminders: next \}\);/);
    expect(push.match(/\bsetState\(/g)).toHaveLength(1);
    // What is kept is what the switch shows once both answers are in: asked for, and arriving.
    expect(community).toMatch(/if \(read\) keepNotifications\(\{ community: on \}\);\s*\}, \[read, on\]\);/);
    expect(email).toContain("keepNotifications({ email: saved });");
  });
});
