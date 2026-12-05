// Each account's things kept apart on one phone or browser (2.0, his word of 2026-12-05: "add a
// account switcher ... allow this account switcher to be smooth and seamless and without any
// bugs", and the plan he said yes to: "What a reader keeps stays with its account").
//
// What a reader keeps lives on the device (notes, highlights, bookmarks, the journal, their place
// in every book, their prayers kept, their palette) and syncs, with Plus, to whichever account is
// signed in. So a second account signing in on the same device would have been handed the first
// one's things, and with Plus would have sent them to its own account. Now the device remembers
// whose things it holds (OWNER_KEY). When another account signs in, the first one's things are put
// away under its own name (KEPT_PREFIX) and the second one's, if it has been here before, come
// back. Nothing is deleted, and nothing crosses.
//
// What belongs to the device stays where it is for every account: the sign-in in use, this
// module's own records, the phone's notifications, the language, the motion, what was downloaded
// (Bibles, chants, readings aloud, and the Bible chosen from them), that the app was set up and
// this release seen here, the intro's pace, the tips and nudges for the device, Testers mode and
// the counts. Everything else that starts with "purify" is the account's. The rule is that way round on purpose: a device key
// missed here moves with the account and costs a prompt seen again, while an account key missed
// would show one person's journal to another.
//
// Both functions below are also the pre-paint script (ACCOUNTS_PREPAINT), which runs before the
// palette, the streak or anything else reads the device, so they use nothing from outside
// themselves: no imports and no names from this module. lib/accounts/__tests__/ownership.test.ts
// runs the script on its own.

/** Whose things the device holds now. */
export const OWNER_KEY = "purify.accounts.owner";
/** The things of an account not in use, each kept as KEPT_PREFIX + its id + ":" + its own key. */
export const KEPT_PREFIX = "purify.accounts.kept:";
/** Set just before the app starts again as another account, so its first paint can come in softly. */
export const SWITCHED_KEY = "purify.accounts.switched";

/**
 * The account a stored sign-in belongs to, read with no network and no Supabase client, where
 * lib/supabase/localSession.ts reads it and in its order: the website's cookies, keys of that name
 * in `storage` (an older website), then the apps' own store (the raw value of
 * lib/supabase/nativeStore.ts's key, a `{name, value}[]`). The session is `sb-<ref>-auth-token`,
 * perhaps in `.0`, `.1` chunks, perhaps `base64-` and base64url.
 */
export function sessionUserId(nativeRaw: string | null, cookies: string, storage?: Storage | null): string | null {
  const buckets: Record<string, { base: string; chunks: string[] }> = {};
  const consider = (name: string, value: string) => {
    const m = /^(sb-.+-auth-token)(?:\.(\d+))?$/.exec(name);
    if (!m) return;
    const b = buckets[m[1]] || (buckets[m[1]] = { base: "", chunks: [] });
    if (m[2] === undefined) b.base = value;
    else b.chunks[Number(m[2])] = value;
  };
  const parts = cookies ? cookies.split("; ") : [];
  for (let i = 0; i < parts.length; i++) {
    const eq = parts[i].indexOf("=");
    if (eq < 1) continue;
    let value = parts[i].slice(eq + 1);
    try {
      value = decodeURIComponent(value);
    } catch {
      /* kept as it is */
    }
    consider(parts[i].slice(0, eq), value);
  }
  if (storage) {
    try {
      for (let i = 0; i < storage.length; i++) {
        const k = storage.key(i);
        if (k !== null && k.indexOf("sb-") === 0) consider(k, storage.getItem(k) || "");
      }
    } catch {
      /* storage that cannot be read holds no sign-in */
    }
  }
  if (nativeRaw) {
    try {
      const list = JSON.parse(nativeRaw);
      if (Array.isArray(list)) {
        for (let i = 0; i < list.length; i++) {
          const c = list[i];
          if (c && typeof c.name === "string" && typeof c.value === "string") consider(c.name, c.value);
        }
      }
    } catch {
      /* a store some older build left in another shape reads as signed out */
    }
  }
  for (const key in buckets) {
    const b = buckets[key];
    let raw = b.chunks.length ? b.chunks.join("") : b.base;
    if (!raw) continue;
    try {
      if (raw.indexOf("base64-") === 0) {
        const b64 = raw.slice(7).replace(/-/g, "+").replace(/_/g, "/");
        const binary = atob(b64 + "===".slice((b64.length + 3) % 4));
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        raw = new TextDecoder().decode(bytes);
      }
      const session = JSON.parse(raw);
      const id = session && session.user && session.user.id;
      if (typeof id === "string" && id) return id;
    } catch {
      /* not a session */
    }
  }
  return null;
}

/**
 * Make the device's things those of `account`, and say whether anything moved.
 *
 * - No owner yet: the first account to sign in here keeps what the device holds, as it always has
 *   (a reader who used Purify signed out and then made an account keeps their notes).
 * - The owner already: nothing moves, unless a move was cut short (the app closed in the middle),
 *   when what was put away under its name comes back.
 * - Another account: each of the owner's things is put away under the owner's id
 *   (KEPT_PREFIX + id + ":" + its key) and only then removed, then `account` is the owner, then its
 *   own things come back. One key at a time, so a move never needs more room than one thing takes,
 *   and a move cut short at any point is finished, or undone, by the next one: what comes back
 *   never writes over a key the device holds, and what is put away again is the same. If storage
 *   is too full to put one thing away, what was put away comes back, the device stays the owner's,
 *   and it throws.
 *
 * `session` (sessionStorage) is emptied after a move: what a page kept for this run was the other
 * account's.
 */
export function reconcileOwner(storage: Storage, account: string, session: Storage | null): boolean {
  const OWNER = "purify.accounts.owner";
  const KEPT = "purify.accounts.kept:";
  const DEVICE = [
    "purify.supabase.",
    "purify.accounts.",
    "purify:push.",
    "purify:language",
    "purify.motion",
    "purify:force-native",
    "purify:onboard",
    "purify:whatsNewSeen",
    "purify:tour",
    "purify:testers",
    "purify:dev:",
    "purify:ab.",
    "purify:sid",
    "purify:visits.",
    "purify:count.",
    "purify:downloads",
    "purify:dlmarks:",
    "purify:bibles.",
    "purify.bible.download",
    "purify:chants.saved",
    "purify:readAloud.saved",
    "purify:readAloud.saving",
    "purify:psalms113.moved",
    "purify:shortcut.",
    "purify:widget-tip",
    "purify.widgetTip",
    "purify:desktop.",
    "purify.packs",
    "purify:entry.",
    "purify.intro.",
    "purify:stale-reload:",
    "purify:human",
    "purify.sweep",
    "purify.appNudge.",
    "purify.exitIntent.",
  ];
  const accountKey = (k: string) => {
    if (k.indexOf("purify") !== 0) return false;
    for (let i = 0; i < DEVICE.length; i++) if (k.indexOf(DEVICE[i]) === 0) return false;
    return true;
  };
  const keysWith = (test: (k: string) => boolean) => {
    const out: string[] = [];
    for (let i = 0; i < storage.length; i++) {
      const k = storage.key(i);
      if (k !== null && test(k)) out.push(k);
    }
    return out;
  };
  const bringBack = (id: string) => {
    const prefix = KEPT + id + ":";
    const kept = keysWith((k) => k.indexOf(prefix) === 0);
    for (let i = 0; i < kept.length; i++) {
      const original = kept[i].slice(prefix.length);
      const v = storage.getItem(kept[i]);
      if (v !== null && storage.getItem(original) === null) storage.setItem(original, v);
      storage.removeItem(kept[i]);
    }
    return kept.length > 0;
  };

  if (!account) return false;
  const owner = storage.getItem(OWNER);
  if (!owner) {
    storage.setItem(OWNER, account);
    return bringBack(account);
  }
  if (owner === account) return bringBack(account);

  const theirs = keysWith(accountKey);
  try {
    for (let i = 0; i < theirs.length; i++) {
      const v = storage.getItem(theirs[i]);
      if (v !== null) storage.setItem(KEPT + owner + ":" + theirs[i], v);
      storage.removeItem(theirs[i]);
    }
  } catch (e) {
    bringBack(owner);
    throw e;
  }
  storage.setItem(OWNER, account);
  bringBack(account);
  if (session) {
    try {
      session.clear();
    } catch {
      /* nothing kept for the run to lose */
    }
  }
  return true;
}

/** A switch in the apps, waiting for the fresh start to apply it: `{ id, store }` (applyPendingSwitch). */
export const PENDING_KEY = "purify.accounts.pending";

/**
 * The first step of a fresh start after a switch in the apps (lib/accounts/switch.ts): the other
 * account's sign-in, left here by the tap, goes into the apps' store, and the sign-in that was
 * there is kept for the account it belongs to (lib/accounts/saved.ts's SESSIONS_KEY). The page the
 * tap was made on never saw the other account at all: what it sent as it closed, it sent as the
 * account it was, with that account's things, and a refresh of that account's sign-in that landed
 * as it closed is the one kept. Says whether a switch was applied.
 *
 * Self-contained, as reconcileOwner is: `readUser` is sessionUserId, handed in.
 */
export function applyPendingSwitch(
  storage: Storage,
  readUser: (nativeRaw: string | null, cookies: string, storage?: Storage | null) => string | null,
): boolean {
  const PENDING = "purify.accounts.pending";
  const SESSIONS = "purify.accounts.sessions";
  const STORE = "purify.supabase.auth";
  const raw = storage.getItem(PENDING);
  if (raw === null) return false;
  storage.removeItem(PENDING);
  let next: { id?: unknown; store?: unknown } | null = null;
  try {
    next = JSON.parse(raw);
  } catch {
    return false;
  }
  if (!next || typeof next.id !== "string" || !next.id || !Array.isArray(next.store) || next.store.length === 0) return false;
  if (readUser(JSON.stringify(next.store), "") !== next.id) return false;
  let kept: Record<string, unknown> = {};
  try {
    const parsed = JSON.parse(storage.getItem(SESSIONS) || "{}");
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) kept = parsed;
  } catch {
    kept = {};
  }
  const live = storage.getItem(STORE);
  const was = readUser(live, "");
  if (live && was && was !== next.id) {
    try {
      kept[was] = JSON.parse(live);
    } catch {
      /* a store that cannot be read is not kept */
    }
  }
  delete kept[next.id];
  storage.setItem(SESSIONS, JSON.stringify(kept));
  storage.setItem(STORE, JSON.stringify(next.store));
  return true;
}

/**
 * Before anything paints: a switch the apps left waiting is applied (applyPendingSwitch), and then,
 * if the account signed in is not the one whose things the device holds, the device's things are
 * made its own (reconcileOwner). It is the one place that moves them, so
 * that no page that has read one account's things ever sees another's: a switch in the apps, a
 * sign-in on the website, a sign-in in the apps that does not load a fresh page (Add account,
 * Google, Apple: AccountsGuard starts the app again for it), a switch the app was closed in the
 * middle of, and a reader who signed out and in as someone else all come through here. After a
 * switch the first paint comes in softly (`data-account-switched`, app/globals.css), and with
 * reduced motion at once. Placed before every other pre-paint script, which read what moves.
 */
export const ACCOUNTS_PREPAINT = [
  "(function(){try{",
  "var s=window.localStorage,h=document.documentElement;",
  `if(s.getItem('${SWITCHED_KEY}')!==null){s.removeItem('${SWITCHED_KEY}');h.setAttribute('data-account-switched','');}`,
  `var su=(${sessionUserId.toString()});`,
  `(${applyPendingSwitch.toString()})(s,su);`,
  "var u=su(s.getItem('purify.supabase.auth'),document.cookie||'',s);",
  `if(u)(${reconcileOwner.toString()})(s,u,window.sessionStorage);`,
  "}catch(e){}})();",
].join("");

/** In this tab, the account the app last started again for (sessionStorage): once, never a loop. */
export const RESTART_KEY = "purify.accounts.restart";

/** Whose things the device holds, or null when no account has signed in here yet. */
export function deviceOwner(): string | null {
  try {
    return window.localStorage.getItem(OWNER_KEY);
  } catch {
    return null;
  }
}

/**
 * Whether the device's things belong to `account`: true when they do, or when no account has
 * signed in here yet. What sends the device's things to an account asks this first
 * (lib/sync/gate.ts, components/profile/ProfilePrefsBridge.tsx), so that in the moment between a
 * sign-in and the fresh start that moves the device's things, and if a move could not be made,
 * nothing of one account reaches another.
 */
export function deviceBelongsTo(account: string | null | undefined): boolean {
  if (!account) return false;
  try {
    const owner = window.localStorage.getItem(OWNER_KEY);
    return !owner || owner === account;
  } catch {
    return false;
  }
}

/** Whether the app is about to start again as another account (set just before it does). */
export function restartPending(): boolean {
  try {
    return window.localStorage.getItem(SWITCHED_KEY) !== null;
  } catch {
    return false;
  }
}

/**
 * An account deleted (components/profile/ProfileDanger.tsx): if the device's things were its own,
 * they are no one's again, and the next account to sign in here keeps them, as before there were
 * accounts to switch between. Nothing is deleted from the device.
 */
export function releaseOwner(account: string): void {
  try {
    if (window.localStorage.getItem(OWNER_KEY) === account) window.localStorage.removeItem(OWNER_KEY);
  } catch {
    /* nothing named */
  }
}
