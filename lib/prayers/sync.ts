"use client";

// Opt-in server sync for prayer state. Mirrors the existing
// `lib/sync/bookmarks.ts` / `lib/sync/annotations.ts` posture:
//
//   - Local stays the source of truth on the device.
//   - Sign-in pulls server state down and merges into local.
//   - Every local mutation dispatches an event; this module listens to
//     the prayer and intentions events and debounces a push.
//   - All network errors are swallowed silently so the UI never
//     blocks on connectivity.

import { apiFetch } from "@/lib/api/client";
import { askWho } from "@/lib/supabase/askWho";
import { createClient } from "@/lib/supabase/client";
import { readLocalSessionUser } from "@/lib/supabase/localSession";
import {
  readIntentions,
  readPrayedDates,
  readRopeSessions,
  writeIntentions,
  type Intention,
  type RopeSession,
} from "./storage";
import { readWallNames, writeWallNames } from "./useWallNames";
import { WALL_EVENT, cleanWallNames, mergeWallNames, type WallName } from "./wallNames";
import { deviceMatchesAccount } from "@/lib/accounts/gate";

const SYNC_DEBOUNCE_MS = 800;

// Every rule that has ever been prayed on this device leaves a
// `purify.prayers.<id>.dates` key behind. Scanning for them is deliberate:
// the previous hardcoded ["morning","evening"] pair silently dropped the
// other 25 rules in lib/prayers/rules.ts, so completing Compline was written
// locally and never left the phone. It also means the `day:*` rhythm strands
// sync with no further work here.
const DATES_KEY = /^purify\.prayers\.(.+)\.dates$/;

function syncedRuleIds(): string[] {
  if (typeof window === "undefined") return [];
  const ids: string[] = [];
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      const m = key ? DATES_KEY.exec(key) : null;
      // The schema caps ruleId at 80 chars; a longer one would fail
      // validation for the whole batch, so drop it here instead.
      if (m && m[1].length <= 80) ids.push(m[1]);
    }
  } catch {
    /* ignore */
  }
  return ids;
}

type SyncPayload = {
  completions: { ruleId: string; date: string }[];
  intentions: { living: Intention[]; departed: Intention[] };
  // The prayer rope came down in 1.6, and since it came back in 2.1 it keeps
  // no record of a rope prayed (readRopeSessions, ./storage.ts). The field
  // stays for two reasons: /api/prayer/sync refuses a body without it, which
  // would stop the completions and the diptychs syncing too, and the sessions
  // a reader recorded before are their own, so a device that still holds some
  // goes on handing them to that reader's account. Nothing is pulled back
  // down: no screen shows them.
  rope: { sessions: RopeSession[] };
  // The names carried from the prayer wall (1.7.1, lib/prayers/wallNames.ts),
  // those that have left included until their days are out, so another device
  // learns they were prayed for. Optional on the route: older apps send none.
  wall: WallName[];
};

function gatherLocal(): SyncPayload {
  // Completions: every (ruleId, date) tuple across every rule this device
  // has a record for.
  const completions: { ruleId: string; date: string }[] = [];
  for (const ruleId of syncedRuleIds()) {
    for (const date of readPrayedDates(ruleId)) {
      completions.push({ ruleId, date });
    }
  }
  return {
    completions,
    intentions: {
      living: readIntentions("living"),
      departed: readIntentions("departed"),
    },
    rope: { sessions: readRopeSessions() },
    wall: readWallNames(),
  };
}

/**
 * Push every local item to /api/prayer/sync. Idempotent on the server
 * (primary key / unique-locator constraints absorb duplicates).
 */
export async function pushAllLocalPrayerState(): Promise<void> {
  // Only to the account the device's things belong to (lib/accounts/gate.ts).
  if (!deviceMatchesAccount()) return;
  try {
    const payload = gatherLocal();
    // apiFetch, not fetch: inside the native shell a relative path resolves to
    // https://localhost, where app/api has been stashed out of the export and
    // nothing answers. apiFetch rewrites to SITE_URL and attaches the Bearer
    // token, because cookies do not travel cross-origin.
    const r = await apiFetch("/api/prayer/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!r.ok) return;
  } catch {
    /* ignore */
  }
}

/**
 * Pull server state and merge into local. Called once on sign-in (via
 * PostSignInBridge) and again on any forceSyncPrayers() invocation.
 */
export async function syncPrayersFromServer(): Promise<void> {
  // Never another account's prayers into this device's (lib/accounts/gate.ts).
  if (!deviceMatchesAccount()) return;
  try {
    const r = await apiFetch("/api/prayer/sync", { cache: "no-store" });
    if (!r.ok) return;
    const j = (await r.json()) as {
      completions: { ruleId: string; date: string }[];
      intentions: { living: Intention[]; departed: Intention[] };
      wall?: unknown[];
    };

    // The names from the prayer wall, the later change winning, so a name
    // prayed for on one device leaves on the others. Written only when
    // something changed.
    if (Array.isArray(j.wall)) {
      const local = readWallNames();
      const merged = mergeWallNames(local, cleanWallNames(j.wall));
      if (JSON.stringify(merged) !== JSON.stringify(local)) writeWallNames(merged);
    }

    // Merge completions back into the local dates arrays (de-duped, capped 30).
    if (Array.isArray(j.completions)) {
      const byRule = new Map<string, Set<string>>();
      for (const c of j.completions) {
        const set = byRule.get(c.ruleId) ?? new Set<string>();
        set.add(c.date);
        byRule.set(c.ruleId, set);
      }
      for (const [ruleId, dates] of byRule) {
        const merged = new Set([...readPrayedDates(ruleId), ...dates]);
        const sorted = [...merged].sort();
        const next = sorted.slice(-30);
        if (typeof window !== "undefined") {
          try {
            window.localStorage.setItem(
              `purify.prayers.${ruleId}.dates`,
              JSON.stringify(next),
            );
            window.dispatchEvent(new CustomEvent("purify:prayer-completed"));
          } catch {
            /* ignore */
          }
        }
      }
    }

    // Merge intentions by id.
    if (j.intentions) {
      for (const kind of ["living", "departed"] as const) {
        const local = readIntentions(kind);
        const byId = new Map<string, Intention>(local.map((x) => [x.id, x]));
        for (const e of (j.intentions[kind] as Intention[]) ?? []) {
          // Server wins for updated_at; here we just take the server row if it's
          // not in local. Real conflict resolution is rare and not worth the
          // complexity until users complain.
          if (!byId.has(e.id)) byId.set(e.id, e);
        }
        writeIntentions(kind, [...byId.values()]);
      }
    }
  } catch {
    /* ignore */
  }
}

/**
 * After a fresh sign-in (the bridge below): sends whatever the reader has on
 * the device, says so, then takes in what their other devices sent.
 */
export async function pushOnFirstSignIn(sent?: () => void): Promise<void> {
  await pushAllLocalPrayerState();
  sent?.();
  await syncPrayersFromServer();
}

/** The device's days on their way to the account that has just signed in. */
let onTheirWay: Promise<void> | null = null;
/** The account the device's days have gone to since it signed in; none once it signs out. The device's own (ownership.ts). */
const SENT_TO_KEY = "purify.accounts.daysSentTo";

/** Send the days to `account`, on a timer: this may be called inside the auth lock (lib/profile/myPicture.ts). */
function sendTo(account: string): void {
  onTheirWay = new Promise((sent) =>
    setTimeout(() => {
      void pushOnFirstSignIn(() => {
        noteSentTo(deviceMatchesAccount() ? account : null);
        sent();
      });
    }, 0),
  );
}

function noteSentTo(account: string | null): void {
  try {
    if (account) window.localStorage.setItem(SENT_TO_KEY, account);
    else window.localStorage.removeItem(SENT_TO_KEY);
  } catch {
    /* no storage: sent once more on the next page */
  }
}

let looked = false;
/**
 * A sign-in that comes back as a new page (Google, Apple, a link in an email)
 * is never told as one: the page opens signed in. So the first to ask, the
 * streak or the bridge, looks whether this account has had the days yet.
 */
function lookOnce(): void {
  if (looked || typeof window === "undefined") return;
  looked = true;
  const account = readLocalSessionUser()?.id ?? null;
  let had: string | null = null;
  try {
    had = window.localStorage.getItem(SENT_TO_KEY);
  } catch {
    /* read as not sent */
  }
  if (!account) noteSentTo(null);
  else if (had !== account) sendTo(account);
}
/** No longer than this is their sending waited for. */
const SENT_WAIT_MS = 4_000;

/**
 * Settles once the device's days are with the account that has just signed in,
 * or could not be sent; at any other time, at once. The streak waits for it
 * (lib/streak/useStreak.ts): asked first, the server knew none of the days
 * kept without an account, and "6 days" fell to "1 day" at the sign-in.
 */
export async function deviceDaysSent(): Promise<void> {
  lookOnce();
  if (!onTheirWay) return;
  await Promise.race([onTheirWay, new Promise((late) => setTimeout(late, SENT_WAIT_MS))]);
  onTheirWay = null;
}

// ── Background bridge (mounted once in the (app) layout) ────────────────────

let started = false;

/**
 * Idempotent installer: listens for prayer-completion and intention
 * events and debounces a push to the server when the user is
 * signed in. Called from a mount-once component, same pattern as the
 * SyncBridge for bookmarks/annotations.
 */
export function installPrayerSyncBridge(): () => void {
  if (started || typeof window === "undefined") return () => {};
  started = true;
  let signedIn: boolean | null = null;
  let timer: ReturnType<typeof setTimeout> | null = null;

  async function checkAuth() {
    try {
      const {
        data: { user },
      } = await askWho();
      signedIn = !!user;
    } catch {
      signedIn = false;
    }
  }
  checkAuth();

  // An account that signs in while the app is open: the days go up at once, and what is prayed after it follows.
  // Said again at each return to the app, so only an account that was not in before sends.
  let account = readLocalSessionUser()?.id ?? null;
  lookOnce();
  const { data } = createClient().auth.onAuthStateChange((event, session) => {
    const now = session?.user?.id ?? null;
    const came = event === "SIGNED_IN" && now !== null && now !== account;
    account = now;
    signedIn = now !== null;
    if (came) sendTo(now);
    if (event === "SIGNED_OUT") noteSentTo(null);
  });

  function maybePush() {
    if (signedIn !== true) return;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      void pushAllLocalPrayerState();
    }, SYNC_DEBOUNCE_MS);
  }

  window.addEventListener("purify:prayer-completed", maybePush);
  window.addEventListener("purify:intentions", maybePush);
  window.addEventListener(WALL_EVENT, maybePush);

  return () => {
    data.subscription.unsubscribe();
    window.removeEventListener("purify:prayer-completed", maybePush);
    window.removeEventListener("purify:intentions", maybePush);
    window.removeEventListener(WALL_EVENT, maybePush);
    started = false;
  };
}
