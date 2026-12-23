"use client";
// What the reader swiped out of the bell (2.1, his word of 2026-12-18: "you could swipe left, remove it"), kept by
// each row's FeedItem key. His answer the same day: removed "On all their devices". The device keeps the list, so a
// removal holds at once and offline; a signed-in reader's removals also go to their account
// (app/api/notifications/removed), and what they removed on another device comes down once an open. Until the
// table is there (20261218103555_notifications_revamp.sql, SQL for his yes) the device's list is all there is.

import { useEffect, useMemo, useSyncExternalStore } from "react";

import { apiFetch } from "@/lib/api/client";
import { readLocalSessionUser } from "@/lib/supabase/localSession";

export const BELL_REMOVED_KEY = "purify:bellRemoved";

type Removed = Record<string, string>;

const EMPTY: Removed = {};
let cache: { raw: string | null; value: Removed } = { raw: null, value: EMPTY };
const listeners = new Set<() => void>();

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(BELL_REMOVED_KEY);
  } catch {
    return null;
  }
}

function read(): Removed {
  if (typeof window === "undefined") return EMPTY;
  const raw = readRaw();
  if (raw === cache.raw) return cache.value;
  let value: Removed = EMPTY;
  try {
    const parsed = raw ? (JSON.parse(raw) as unknown) : null;
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) value = parsed as Removed;
  } catch {
    value = EMPTY;
  }
  cache = { raw, value };
  return value;
}

function write(next: Removed): void {
  try {
    window.localStorage.setItem(BELL_REMOVED_KEY, JSON.stringify(next));
  } catch {
    // A full or closed store: the row comes back on the next open, which is the safe direction.
  }
  for (const f of listeners) f();
}

/** The account's copy, best effort: the device's list already holds it. */
function tell(method: "POST" | "DELETE", key: string): void {
  if (!readLocalSessionUser()) return;
  void apiFetch("/api/notifications/removed", {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ key }),
  }).catch(() => {});
}

/** Whether this device's list holds the key, for code that is not rendering (lib/community/inbox.ts, a priest's welcome). */
export function removedHere(key: string): boolean {
  return key in read();
}

/** Take a row out of the bell. */
export function removeFromBell(key: string): void {
  write({ ...read(), [key]: new Date().toISOString() });
  tell("POST", key);
}

/** Undo: put it back. */
export function restoreToBell(key: string): void {
  const next = { ...read() };
  delete next[key];
  write(next);
  tell("DELETE", key);
}

/** Read once an open for each account: what was removed on the reader's other devices joins this one's list. */
let synced: string | null = null;
async function syncFromAccount(): Promise<void> {
  const user = readLocalSessionUser()?.id ?? null;
  if (!user || synced === user) return;
  synced = user;
  try {
    const res = await apiFetch("/api/notifications/removed");
    if (!res.ok) return;
    const json = (await res.json()) as { keys?: unknown; kept?: boolean };
    if (!json.kept || !Array.isArray(json.keys)) return;
    const here = read();
    const missing = json.keys.filter((k): k is string => typeof k === "string" && !(k in here));
    if (missing.length === 0) return;
    const at = new Date().toISOString();
    write({ ...here, ...Object.fromEntries(missing.map((k) => [k, at])) });
  } catch {
    // Offline or signed out: the device's own list stands.
  }
}

function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === BELL_REMOVED_KEY) cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

/** The keys the reader removed, here and on their other devices. */
export function useRemovedKeys(): ReadonlySet<string> {
  const removed = useSyncExternalStore(subscribe, read, () => EMPTY);
  useEffect(() => {
    void syncFromAccount();
  }, []);
  return useMemo(() => new Set(Object.keys(removed)), [removed]);
}
