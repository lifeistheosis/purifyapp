"use client";

// A switch between the accounts signed in on this device (2.0, his word of 2026-12-05, and his
// yes the same day: "E with the website asking for the password at a switch, the apps one tap").
//
// In the apps, one tap: the page dims to the night and the app starts again as the other account,
// on Today, coming in softly. Its pre-paint puts the other account's kept sign-in in the store,
// keeps this one's (lib/accounts/saved.ts) and makes the device's things the other account's,
// before anything reads them (lib/accounts/ownership.ts). A fresh start is the one way that leaves
// nothing of the first account in what the app holds in memory, and in the apps a fresh start
// always opens on Today (scripts/native-build.mjs says why).
//
// On the website, which keeps no one's sign-in but the one in use: the account in use signs out,
// staying on the list, and the sign-in page opens with the other account's email filled in. Once
// it is in, the app starts again as it (components/accounts/AccountsGuard.tsx), and the pre-paint
// makes the device's things its own.

import { isSitePath } from "@/lib/auth/nextPath";
import { isNativeClient } from "@/lib/platform/native";
import { unlinkNative } from "@/lib/push/native";
import { createClient } from "@/lib/supabase/client";
import { readLocalSessionUser } from "@/lib/supabase/localSession";

import { PENDING_KEY, RESTART_KEY, SWITCHED_KEY } from "./ownership";
import { keptSession, type SavedAccount } from "./saved";

/** Where a switch on the website comes back to: Settings, where it was asked for. */
export const SWITCH_RETURNS = "/settings";

/** The attribute on <html> while the page dims before the app starts again (app/globals.css). */
export const LEAVING_ATTR = "data-account-leaving";

/** The sign-in page for an account, its email filled in, back to Settings once it is in. */
export function signInHref(email: string | null): string {
  const q = new URLSearchParams();
  if (email) q.set("email", email);
  q.set("next", SWITCH_RETURNS);
  return `/signin?${q.toString()}`;
}

/** The website's way to another account, or to a new one: sign out, kept on the list, then sign in. */
export function webSwitchHref(email: string | null): string {
  const q = new URLSearchParams({ switch: "1", next: signInHref(email) });
  return `/signout?${q.toString()}`;
}

/**
 * Add account. In the apps the account in use stays signed in until the new one is in, and is
 * kept then. On the website, signed in, it signs out first: the sign-in page is not shown to an
 * account that is in.
 */
export function addAccountHref(): string {
  return isNativeClient() || !readLocalSessionUser() ? signInHref(null) : webSwitchHref(null);
}

/**
 * How a tap on another account's row reaches it: in the apps at once when its sign-in is kept,
 * else through the sign-in page (on the website, signed in, by way of signing out).
 */
export function switchWay(target: SavedAccount): { tap: true } | { tap: false; href: string } {
  if (isNativeClient()) return keptSession(target.id) ? { tap: true } : { tap: false, href: signInHref(target.email) };
  return { tap: false, href: readLocalSessionUser() ? webSwitchHref(target.email) : signInHref(target.email) };
}

/**
 * What the address asks of a sign-out (app/(auth)/signout/page.tsx): whether it is a switch on
 * the website (the account stays on the list) and where to go after it. The apps always land on
 * Today: their one document opens nowhere else on a fresh load.
 */
export function signOutWay(search: string, native: boolean): { switching: boolean; landing: string } {
  let q: URLSearchParams;
  try {
    q = new URLSearchParams(search);
  } catch {
    return { switching: false, landing: "/" };
  }
  const next = q.get("next");
  return { switching: q.get("switch") === "1", landing: !native && isSitePath(next) ? next : "/" };
}

function dim(): void {
  try {
    document.documentElement.setAttribute(LEAVING_ATTR, "");
  } catch {
    /* no page to dim */
  }
}

/**
 * The apps' one tap. Returns false, having changed nothing, when there is no kept sign-in or it
 * cannot be left for the fresh start (storage full); the caller then sends the reader to sign in.
 *
 * The tap changes nothing this page can see: the other account's sign-in is left waiting
 * (PENDING_KEY), and the fresh start puts it in the store, keeps this one's and moves the device's
 * things, before anything reads them (ACCOUNTS_PREPAINT). So what this page still does as it
 * closes, it does as the account it is.
 */
export async function switchTo(target: SavedAccount): Promise<boolean> {
  const kept = keptSession(target.id);
  if (!kept) return false;
  try {
    window.localStorage.setItem(PENDING_KEY, JSON.stringify({ id: target.id, store: kept }));
  } catch {
    return false;
  }
  dim();
  const auth = createClient().auth;
  // No refresh of this account's token should be under way as the page closes: the one kept
  // would be refused as used. One that lands first is in the store, and the fresh start keeps it.
  try {
    await auth.stopAutoRefresh();
  } catch {
    /* nothing was running */
  }
  // The phone stops hearing this account's notifications; the fresh start gives it to the other
  // (lib/push/native.ts, refreshNative).
  await unlinkNative().catch(() => undefined);
  try {
    window.sessionStorage.setItem(RESTART_KEY, target.id);
    window.localStorage.setItem(SWITCHED_KEY, "1");
  } catch {
    /* it comes in at once */
  }
  window.location.replace("/");
  return true;
}
