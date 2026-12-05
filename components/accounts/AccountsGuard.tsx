"use client";

// The moment an account signs in without a fresh page (2.0, the account switcher): Add account in
// the apps, a sign-in with Google or Apple there, a sign-in on the website before its next page.
// If another account's things are on the device, the app starts again at once, and the pre-paint
// script makes the device's things this account's before anything reads them
// (lib/accounts/ownership.ts, ACCOUNTS_PREPAINT). They are never moved here, under a page that has
// already read the other account's things and could write them back. Until the fresh start,
// nothing of them is sent (lib/sync/gate.ts and ProfilePrefsBridge ask whose they are first).
//
// The first account to sign in on a device keeps what the device holds, as it always has: here it
// is only named the owner, and nothing moves.
//
// Its listener is the first one made (RootFrame mounts this before every bridge), so it runs first
// when Supabase says SIGNED_IN. It also keeps the device's list of accounts current
// (lib/accounts/saved.ts): each account that signs in here, with its name and email as they are now.

import { useEffect } from "react";

import { RESTART_KEY, SWITCHED_KEY, deviceOwner, reconcileOwner } from "@/lib/accounts/ownership";
import { accountLabel, rememberAccount } from "@/lib/accounts/saved";
import { nextPath } from "@/lib/auth/nextPath";
import { isNativeClient } from "@/lib/platform/native";
import { createClient } from "@/lib/supabase/client";

/**
 * Where the fresh start lands: in the apps Today, as every fresh start does; on the website the
 * page the reader was on, or, from the sign-in page, where it was sending them.
 */
export function landingAfterMove(): string {
  if (isNativeClient()) return "/";
  const { pathname, search, hash } = window.location;
  if (pathname.startsWith("/signin")) return nextPath(undefined, search);
  return `${pathname}${search}${hash}`;
}

/**
 * What the guard does for an account that is signed in: "adopt" (no account has signed in here
 * yet: it keeps what the device holds), "restart" (another account's things are here: start again
 * so they are moved before anything reads them), or nothing. A restart is asked once per account
 * in a tab, so a move that cannot be made (storage full) is never a loop.
 */
export function guardStep(owner: string | null, account: string, restartedFor: string | null): "adopt" | "restart" | null {
  if (!owner) return "adopt";
  if (owner === account) return null;
  return restartedFor === account ? null : "restart";
}

export function AccountsGuard() {
  useEffect(() => {
    const { data } = createClient().auth.onAuthStateChange((event, session) => {
      const user = session?.user;
      if (!user || (event !== "SIGNED_IN" && event !== "INITIAL_SESSION")) return;
      rememberAccount(accountLabel(user));
      let restartedFor: string | null = null;
      try {
        restartedFor = window.sessionStorage.getItem(RESTART_KEY);
      } catch {
        /* no record: asked once more at most */
      }
      const step = guardStep(deviceOwner(), user.id, restartedFor);
      if (step === "adopt") {
        try {
          // Nothing is moved away: there is no other account's to move. Only what was kept under
          // this account's own name, if anything, comes back.
          reconcileOwner(window.localStorage, user.id, null);
        } catch {
          /* named the owner on the next fresh page */
        }
        return;
      }
      if (step !== "restart") return;
      try {
        window.sessionStorage.setItem(RESTART_KEY, user.id);
        window.localStorage.setItem(SWITCHED_KEY, "1");
      } catch {
        /* it starts again all the same */
      }
      window.location.replace(landingAfterMove());
    });
    return () => data.subscription.unsubscribe();
  }, []);
  return null;
}
