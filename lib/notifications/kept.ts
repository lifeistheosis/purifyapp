// What Settings, Notifications last read, kept on the device (build 105 note 1, his word of
// 2026-12-05 on two screenshots of the page as it loads: "the notifications section doesn't load
// in optimally").
//
// Each of the page's three cards asks before it can say anything: the phone, or the main web,
// for the prayer reminders (components/profile/PushOptIn.tsx), the reader's profile for
// Community's switch (CommunityPushSwitch.tsx), and the email lists (EmailPreferences.tsx). Each
// said it when its own answer came: "Checking…" in two of them, the Community card not there at
// all until its answer, then each grew to its rows at its own moment, and the page moved under
// the reader three times. So what each card last read is kept here, and the page opens as the
// reader left it. The card asks again at once, and its controls wait, dimmed as a switch is while
// it saves, until the answer is in: a switch is never changed on what was kept. With nothing kept
// (the first visit on this device), each card stands at once in its own shape, its words drawn
// and only its controls waiting, so nothing moves when they come.
//
// The account's own (lib/accounts/ownership.ts: every "purify" key but the device's moves with its
// account), and it names the account it was read for besides, so no other account is shown it.

import { useSyncExternalStore } from "react";

import type { ReminderTimes } from "@/lib/push/reminders";
import { readLocalSessionUser } from "@/lib/supabase/localSession";

export const NOTIFICATIONS_KEPT_KEY = "purify:notificationsKept";

export type KeptReminders =
  | { kind: "subscribed"; times: ReminderTimes }
  | { kind: "not-subscribed" }
  | { kind: "denied" }
  | { kind: "unsupported" };

export type KeptEmail = { shopOffers: boolean; productUpdates: boolean; communityDigest?: boolean; releaseNews?: boolean; monthlyNote?: boolean };

export type KeptNotifications = {
  user: string;
  reminders?: KeptReminders;
  community?: boolean;
  /** 2.1: alerts outside the app for new pieces in the shop, and for new versions and videos. */
  shop?: boolean;
  updates?: boolean;
  email?: KeptEmail;
};

let cache: { raw: string | null; user: string | null; value: KeptNotifications | null } = { raw: null, user: null, value: null };
const listeners = new Set<() => void>();

function rawKept(): string | null {
  try {
    return window.localStorage.getItem(NOTIFICATIONS_KEPT_KEY);
  } catch {
    return null;
  }
}

/** What is kept for the account signed in here, the same object while nothing changes (React's store contract). */
export function readKeptNotifications(): KeptNotifications | null {
  if (typeof window === "undefined") return null;
  const raw = rawKept();
  const user = readLocalSessionUser()?.id ?? null;
  if (raw === cache.raw && user === cache.user) return cache.value;
  let value: KeptNotifications | null = null;
  try {
    const parsed = raw ? (JSON.parse(raw) as KeptNotifications) : null;
    value = parsed && user && parsed.user === user ? parsed : null;
  } catch {
    value = null;
  }
  cache = { raw, user, value };
  return value;
}

/** Keep what a card has just read (or just saved), for the account signed in here. */
export function keepNotifications(part: Partial<Omit<KeptNotifications, "user">>): void {
  if (typeof window === "undefined") return;
  const user = readLocalSessionUser()?.id;
  if (!user) return;
  const kept = readKeptNotifications();
  const next: KeptNotifications = { ...(kept ?? {}), ...part, user };
  try {
    window.localStorage.setItem(NOTIFICATIONS_KEPT_KEY, JSON.stringify(next));
  } catch {
    return;
  }
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The kept reads, on the device; nothing on the server or in a first draw that hydrates its page. */
export function useKeptNotifications(): KeptNotifications | null {
  return useSyncExternalStore(subscribe, readKeptNotifications, () => null);
}
