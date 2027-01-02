"use client";

// Settings, Notifications for a reader with no account, in the apps (N55). The prayers, the alerts and the emails are sent
// by Purify, to an account. Feasts and fasts are said by the phone itself (lib/push/churchDays.ts), so whoever holds the
// phone has to reach their switch: turned on and then signed out, the phone went on saying them and nothing was left to stop
// it (docs/plans/update-notes/test-builds/check-130.md, 11).
//
// One answer for the three that ask: the row in Settings, the gate of the account's screens, and the page itself.

import { useSyncExternalStore } from "react";

import { isNativeClient } from "@/lib/platform/native";
import { readLocalSessionUser } from "@/lib/supabase/localSession";

import { CHURCH_DAYS_HERE } from "./churchDaysKept";

/** Whether the page holds the phone's own days alone: nobody is signed in on this phone, and this build has them. */
export function daysAlone(): boolean {
  return CHURCH_DAYS_HERE && isNativeClient() && readLocalSessionUser() === null;
}

const noSubscribe = () => () => {};

/** The same as a page is drawn. False for the page as the server drew it, which knows neither the phone nor its reader. */
export function useDaysAlone(): boolean {
  return useSyncExternalStore(noSubscribe, daysAlone, () => false);
}
