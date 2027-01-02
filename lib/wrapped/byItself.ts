"use client";

// It plays once by itself, for each account (N85). Ven: "it sticks to the user's account, so it doesn't just replay every
// time they open the app." That it has played is kept on this phone and in the account's own record (user_metadata), as the
// news a reader has seen is (lib/library/seenSync.ts): no time and no device, no table of ours, and no other phone of theirs
// plays it again. From then on it is in Settings.
//
// From the day it opens to the end of that year, over Today alone (components/wrapped/WrappedByItself.tsx). In the apps for
// every reader; on the website for who is signed in, and not in a phone's browser, where the website is there to bring
// people to the app. A newcomer's first week is their own: it waits until that is over.

import type { User } from "@supabase/supabase-js";

import { deviceMatchesAccount } from "@/lib/accounts/gate";
import { TEST_BUILD } from "@/lib/build/testBuild";
import { isOnboarded, readOnboardedDay, readResumeStage } from "@/lib/onboarding/state";
import { isTesting } from "@/lib/onboarding/testing";
import { mobileStore } from "@/lib/platform/mobileWeb";
import { isNativeClient } from "@/lib/platform/native";
import { todayKey } from "@/lib/rhythm/dayKey";
import { createClient } from "@/lib/supabase/client";
import { readLocalSessionUser } from "@/lib/supabase/localSession";
import { getSeenSnapshot } from "@/lib/whatsNew/seenStore";
import { compareVersions, CURRENT_VERSION } from "@/lib/whatsNew/version";

import { isOpen, LAST_BY_ITSELF } from "./dates";

/** A build for Ven's own phone keeps it under a name of its own: for him too, July's is still to come. */
const NAME = TEST_BUILD ? "wrapped2026try" : "wrapped2026";
/** On the phone: "theirs", or "ours" when nobody was signed in and it was Purify's own year that played. Another account
 *  that signs in here has its own (lib/accounts/ownership.ts). */
export const PLAYED_KEY = `purify.played.${NAME}`;
/** With the account: true. */
export const PLAYED_META = `purify_played_${NAME}`;

const WEEK_MS = 7 * 86_400_000;

const playedHere = (): string | null => localStorage.getItem(PLAYED_KEY);

export const playedThere = (user: User | null): boolean => (user?.user_metadata as Record<string, unknown> | undefined)?.[PLAYED_META] === true;

/** Purify's own year has played here, before anybody signed in: for their own it plays again. */
export const playedOurs = (): boolean => playedHere() === "ours";

/** What the account did not hear goes with the next visit to Today, once an open. */
let told = false;
function tell(user: User): void {
  if (told || playedThere(user)) return;
  told = true;
  void createClient()
    .auth.updateUser({ data: { [PLAYED_META]: true } })
    .catch(() => {});
}

/** It plays now, or has on another phone of theirs. False where this one keeps nothing: there it never plays by itself, sooner
 *  than at every visit. */
export function markPlayed(user: User | null = readLocalSessionUser()): boolean {
  try {
    if (user || !playedHere()) localStorage.setItem(PLAYED_KEY, user ? "theirs" : "ours");
  } catch {
    return false;
  }
  if (user) tell(user);
  return true;
}

/** Where Today is: the app's first page, and the website's own. */
export const todayPage = (): string => (isNativeClient() ? "/" : "/prayers/today");

/** Whether it is to play by itself here, as far as this phone knows. */
export function isDue(pathname: string): boolean {
  if (pathname.replace(/(.)\/$/, "$1") !== todayPage()) return false;
  const today = todayKey();
  if (!isOpen(today) || today > LAST_BY_ITSELF) return false;
  const user = readLocalSessionUser();
  if (!isNativeClient() && (!user || mobileStore() !== null)) return false;
  if (!isOnboarded() || readResumeStage() !== null || isTesting()) return false;
  if (user && (playedThere(user) || !deviceMatchesAccount())) return false;
  // A phone that says it has seen the news of every version to come is a walk's (scripts/gate): nothing opens by itself there.
  if ((compareVersions(getSeenSnapshot() ?? "0", CURRENT_VERSION) ?? 0) > 0) return false;
  const since = user ? user.created_at && todayKey(new Date(user.created_at)) : readOnboardedDay();
  if (since && Date.parse(today) - Date.parse(since) < WEEK_MS) return false;
  try {
    const here = playedHere();
    if (here === "theirs" && user) tell(user);
    return !here || (here === "ours" && !!user);
  } catch {
    return false;
  }
}

/** It is on the screen by itself, or on its way there: the page plays their own at once, and goes back to Today. */
let coming = false;
export const cameByItself = (): boolean => coming;
export function comesByItself(now: boolean): void {
  coming = now;
}
