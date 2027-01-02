"use client";

import type { User } from "@supabase/supabase-js";

import { readNativeStore } from "./nativeStore";

/**
 * Read the signed-in user straight from the persisted Supabase session —
 * synchronously, with NO network request, NO token refresh, and NO auth lock.
 *
 * Why this exists (F-13): supabase-js's getUser() network-validates the token
 * and getSession() refreshes an expired one; both go through the cross-tab
 * auth lock. In the field those calls hang on a re-navigation / refresh and
 * strand pages on their loading state forever ("infinite loading on Profile /
 * Security after refresh"). But the session we need is already sitting in the
 * cookie: the server proxy (proxy.ts -> updateSession) validates and REFRESHES
 * that cookie on every request, so by the time a page renders the cookie holds
 * a current session. Reading it directly can never hang.
 *
 * Storage format (@supabase/ssr): the session lives under a cookie named
 * `sb-<ref>-auth-token`, possibly split into `…-auth-token.0`, `.1`, … chunks,
 * each value optionally prefixed `base64-` then base64url-encoded JSON. We scan
 * cookies and localStorage, so we don't depend on the exact project ref.
 *
 * The native shells are a third place. They keep the whole set under ONE
 * localStorage key holding a `{name, value}[]` array, because WKWebView will
 * not back document.cookie on the shell's origin (lib/supabase/nativeStore.ts).
 * That key does not look like `sb-<ref>-auth-token`, so scanning key names
 * alone misses it entirely: this read returned null for every signed-in native
 * user until the store was added below, and Profile and Security silently fell
 * back to the async getSession() path this function exists to avoid.
 *
 * Best-effort: any parse failure returns null and the caller falls back to the
 * SDK. It is a fast, hang-proof PATH, not a replacement for auth security —
 * every data read stays RLS-enforced server-side.
 */
export function readLocalSessionUser(): User | null {
  return readStored()?.user ?? null;
}

/**
 * The sign-in this device holds, by a name of its own: whose it is, which session, and how that account last stood.
 * Another account, the same account signed in again, and a change to the account each give another name; a token
 * renewed does not. Null when nobody is signed in here.
 *
 * For who may share an answer about the reader (lib/supabase/askWho.ts).
 */
export function readLocalSignIn(): { user: string; name: string } | null {
  const stored = readStored();
  if (!stored) return null;
  const { user, token } = stored;
  return { user: user.id, name: [user.id, sessionIdOf(token) ?? token, user.updated_at ?? ""].join("|") };
}

/**
 * The last session read here, by the very text it was read from. Many parts of a page ask who is signed in, and some of
 * them each time they are drawn: the text is looked at each time, and taken apart only when it is another one. (Opening
 * one page of Settings used to take it apart 71 times.)
 */
let last: { raw: string; session: StoredSession } | null = null;

/** sb-<ref>-auth-token, with an optional .<n> for a part of it. */
const SESSION_NAME = /^(sb-.+-auth-token)(?:\.(\d+))?$/;

function readStored(): { user: User; token: string } | null {
  if (typeof document === "undefined") return null;
  const raw = readRawSessionValue();
  if (!raw) return null;
  if (last?.raw !== raw) last = { raw, session: parseSession(raw) };
  const { session } = last;
  const user = session?.user as { id?: unknown } | undefined;
  // A shape check: a real session carries a user with an id.
  if (!user || typeof user.id !== "string") return null;
  return { user: user as unknown as User, token: typeof session?.access_token === "string" ? session.access_token : "" };
}

/** The session a token belongs to, as the account server wrote it there. It stays when the token is renewed. */
function sessionIdOf(token: string): string | null {
  const body = base64UrlDecode(token.split(".")[1] ?? "");
  if (!body) return null;
  try {
    const id = (JSON.parse(body) as { session_id?: unknown }).session_id;
    return typeof id === "string" ? id : null;
  } catch {
    return null;
  }
}

/** Collect the (possibly chunked) auth-token value from cookies or localStorage. */
function readRawSessionValue(): string | null {
  // key -> { base: string | undefined, chunks: Map<index, value> }
  type Bucket = { base?: string; chunks: Map<number, string> };
  const buckets = new Map<string, Bucket>();

  const consider = (name: string, value: string) => {
    const m = name.match(SESSION_NAME);
    if (!m) return;
    const key = m[1];
    const bucket = buckets.get(key) ?? { chunks: new Map<number, string>() };
    if (m[2] === undefined) bucket.base = value;
    else bucket.chunks.set(Number(m[2]), value);
    buckets.set(key, bucket);
  };

  // Cookies (web).
  for (const part of document.cookie ? document.cookie.split("; ") : []) {
    const eq = part.indexOf("=");
    if (eq === -1) continue;
    const name = part.slice(0, eq);
    // Its own alone: another cookie may hold anything, and one that is not well written would throw here.
    if (SESSION_NAME.test(name)) consider(name, decodeURIComponent(part.slice(eq + 1)));
  }
  // localStorage (older web, and anything that wrote the cookie names as keys).
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const name = localStorage.key(i);
      // By its name first: everything else the app keeps on the device lies here too.
      if (!name || !SESSION_NAME.test(name)) continue;
      const value = localStorage.getItem(name);
      if (value != null) consider(name, value);
    }
  } catch {
    /* storage may be unavailable */
  }
  // The native shells' single-key store. The names inside it are the ordinary
  // sb-<ref>-auth-token[.n] ones, so they feed the same collector and the
  // chunk-joining below needs no special case.
  for (const c of readNativeStore()) consider(c.name, c.value);

  if (buckets.size === 0) return null;
  // Prefer the first bucket that yields a value; join chunks in index order.
  for (const bucket of buckets.values()) {
    if (bucket.chunks.size > 0) {
      const joined = [...bucket.chunks.entries()]
        .sort((a, b) => a[0] - b[0])
        .map(([, v]) => v)
        .join("");
      if (joined) return joined;
    }
    if (bucket.base) return bucket.base;
  }
  return null;
}

type StoredSession = { user?: unknown; access_token?: unknown } | null;

function parseSession(raw: string): StoredSession {
  let json = raw;
  if (json.startsWith("base64-")) {
    const decoded = base64UrlDecode(json.slice("base64-".length));
    if (decoded == null) return null;
    json = decoded;
  }
  try {
    return JSON.parse(json) as StoredSession;
  } catch {
    return null;
  }
}

function base64UrlDecode(input: string): string | null {
  try {
    const b64 = input.replace(/-/g, "+").replace(/_/g, "/");
    const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
    const binary = atob(padded);
    // The JSON is UTF-8; decode bytes properly (session data is ASCII-safe in
    // practice, but display names can be multibyte).
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}
