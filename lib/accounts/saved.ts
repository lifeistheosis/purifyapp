"use client";

// The accounts signed in on this device, for the switcher in Settings (2.0, his word of
// 2026-12-05, and his yes the same day: "E with the website asking for the password at a switch,
// the apps one tap").
//
// Two records, both the device's (lib/accounts/ownership.ts leaves them where they are):
//
// - The list (LIST_KEY): each account's id, name and email, to draw its row. Never a token.
// - In the apps only, the sign-in of each account not in use (SESSIONS_KEY), so a switch is one
//   tap. It is kept where the sign-in in use is kept (lib/supabase/nativeStore.ts), in the app's
//   own storage, which no website can read. The website keeps no one's sign-in but the one in use:
//   a switch there asks for the password.
//
// A sign-in is put away the moment another account's takes its place in the apps' store
// (noteStoreChange, called from lib/supabase/client.ts), so what is kept is always that account's
// newest: a token refreshed a minute before the switch is the one kept, never an older one that
// Supabase would refuse as used.

import { useSyncExternalStore } from "react";
import type { User } from "@supabase/supabase-js";

import { isNativeClient } from "@/lib/platform/native";
import type { StoredCookie } from "@/lib/supabase/nativeStore";

import { sessionUserId } from "./ownership";

export const LIST_KEY = "purify.accounts.list";
export const SESSIONS_KEY = "purify.accounts.sessions";
const EVENT = "purify:accounts";

export type SavedAccount = { id: string; name: string; email: string };

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* a list that cannot be kept is a switcher with one row */
  }
  try {
    window.dispatchEvent(new Event(EVENT));
  } catch {
    /* no window: nothing listens */
  }
}

/** An account's row: its display name, else its email before the @, and its email. */
export function accountLabel(user: Pick<User, "id" | "email" | "user_metadata">): SavedAccount {
  const email = user.email ?? "";
  const meta = (user.user_metadata ?? {}) as { display_name?: unknown };
  const named = typeof meta.display_name === "string" ? meta.display_name.trim() : "";
  return { id: user.id, name: named || email.split("@")[0] || email, email };
}

const isAccount = (a: unknown): a is SavedAccount =>
  !!a &&
  typeof (a as SavedAccount).id === "string" &&
  typeof (a as SavedAccount).name === "string" &&
  typeof (a as SavedAccount).email === "string";

/** The accounts signed in on this device, in the order they first signed in. */
export function savedAccounts(): SavedAccount[] {
  const list = readJson<unknown>(LIST_KEY, []);
  return Array.isArray(list) ? list.filter(isAccount) : [];
}

/** Add an account to the list, or bring its name and email up to date. */
export function rememberAccount(account: SavedAccount): void {
  if (!account.id) return;
  const list = savedAccounts();
  const at = list.findIndex((a) => a.id === account.id);
  if (at >= 0) {
    const was = list[at];
    if (was.name === account.name && was.email === account.email) return;
    list[at] = account;
  } else {
    list.push(account);
  }
  writeJson(LIST_KEY, list);
}

/** Take an account off this device's list, with its kept sign-in. Its things stay put away. */
export function forgetAccount(id: string): void {
  const list = savedAccounts();
  const left = list.filter((a) => a.id !== id);
  if (left.length !== list.length) writeJson(LIST_KEY, left);
  dropKeptSession(id);
}

function readSessions(): Record<string, StoredCookie[]> {
  const all = readJson<unknown>(SESSIONS_KEY, {});
  return all && typeof all === "object" && !Array.isArray(all) ? (all as Record<string, StoredCookie[]>) : {};
}

/** The kept sign-in of an account not in use, in the apps' store's own shape, or null. */
export function keptSession(id: string): StoredCookie[] | null {
  if (!isNativeClient()) return null;
  const kept = readSessions()[id];
  return Array.isArray(kept) && kept.length > 0 ? kept : null;
}

/** Keep the sign-in of an account that is leaving the store. The apps only: never on the website. */
export function keepSession(id: string, cookies: StoredCookie[]): void {
  if (!isNativeClient() || !id || cookies.length === 0) return;
  const all = readSessions();
  all[id] = cookies;
  writeJson(SESSIONS_KEY, all);
}

/** Forget a kept sign-in: the account is in use now, or it has been taken off the device. */
export function dropKeptSession(id: string): void {
  const all = readSessions();
  if (!(id in all)) return;
  delete all[id];
  writeJson(SESSIONS_KEY, all);
}

const userOf = (cookies: StoredCookie[]): string | null =>
  cookies.length > 0 ? sessionUserId(JSON.stringify(cookies), "") : null;

/**
 * The apps' store is about to change from `before` to `after` (lib/supabase/client.ts). When
 * another account's sign-in takes the place of the one there, the one there is kept first. The
 * account whose sign-in is in the store is never also kept: the store is its truth. A sign-out
 * (the store emptied) keeps nothing.
 */
export function noteStoreChange(before: StoredCookie[], after: StoredCookie[]): void {
  const now = userOf(after);
  if (!now) return;
  const was = userOf(before);
  if (was && was !== now) keepSession(was, before);
  dropKeptSession(now);
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

let snapRaw: string | null | undefined;
let snapList: SavedAccount[] = [];
const NONE: SavedAccount[] = [];

function snapshot(): SavedAccount[] {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(LIST_KEY);
  } catch {
    raw = null;
  }
  if (raw !== snapRaw) {
    snapRaw = raw;
    snapList = savedAccounts();
  }
  return snapList;
}

/** The list, kept current as accounts sign in and are taken off. Empty on the server. */
export function useSavedAccounts(): SavedAccount[] {
  return useSyncExternalStore(subscribe, snapshot, () => NONE);
}
