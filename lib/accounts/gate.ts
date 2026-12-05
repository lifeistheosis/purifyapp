"use client";

// Whether the device's things may go to the account signed in, or take from it (2.0, the account
// switcher): only when they are that account's own (lib/accounts/ownership.ts). The device's
// things are moved to the account signed in by the fresh start that follows a sign-in of another
// account; in the moment before it, and if a move could not be made, this says no, so nothing of
// one account is sent to another and nothing of another is merged into one. Each sync asks it:
// the Purify Plus layer (lib/entitlements/client.ts, canSync), the prayers (lib/prayers/sync.ts),
// and what goes at a sign-in (components/profile/ProfilePrefsBridge.tsx,
// lib/catechism/progressSync.ts).

import { readLocalSessionUser } from "@/lib/supabase/localSession";

import { deviceBelongsTo } from "./ownership";

/** True when an account is signed in and the device's things are its own. */
export function deviceMatchesAccount(): boolean {
  return deviceBelongsTo(readLocalSessionUser()?.id);
}
