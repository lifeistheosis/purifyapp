// Unified prayer-reminders facade. Picks native push (APNs/FCM, inside the
// Capacitor shell) or Web Push (browser/PWA) so callers, the onboarding
// priming step and the account opt-in toggle, don't branch themselves.
//
// A device is here or it is not, and each thing it can be sent has a switch
// of its own: morning prayer, evening prayer, and the three alerts of the
// account (./alerts.ts). Whichever is turned on first brings the device, and
// it is let go with the last. Until now only the two prayers together brought
// one, so Community, Shop and Updates reached nobody whose reminders were
// off, and no screen said so (docs/plans/update-notes/admin/README.md, 3).

import { isNativeClient } from "@/lib/platform/native";
import { readLocalSessionUser } from "@/lib/supabase/localSession";
import {
  bringBrowser,
  getExistingSubscription,
  keepWebTimes,
  markSaved,
  permissionDenied,
  persistSubscription,
  pushSupported,
  removeSubscription,
  requestAndSubscribe,
  stashPending,
  updateWebTimes,
  webChangeWaits,
  webReminderTimes,
  webTimesHere,
} from "./client";
import {
  type EnableWhy,
  bringNative,
  disableNative,
  enableNative,
  nativeReminderTimes,
  nativeStatus,
  timesOwed,
  updateNativeTimes,
} from "./native";
import { saidDevice } from "./onDeviceChange";
import {
  BOTH_OFF,
  EVENING_DEFAULT,
  MORNING_DEFAULT,
  anyReminder,
  isReminderTime,
  type Prayer,
  type ReminderChange,
  type ReminderTimes,
  type SaveResult,
} from "./times";

export { MORNING_DEFAULT, EVENING_DEFAULT, anyReminder };
export type { Prayer, ReminderChange, ReminderTimes, SaveResult };

/** A prayer's time as it was turned off, kept so that it comes back at the hour it had. */
const beforeKey = (which: Prayer) => `purify:push.before-${which}`;

/** The time a prayer had before it was turned off on this device, else its default. */
export function timeBefore(which: Prayer): string {
  let kept: string | null = null;
  try {
    kept = window.localStorage.getItem(beforeKey(which));
  } catch {
    /* blocked storage: its default */
  }
  return isReminderTime(kept) ? kept : which === "morning" ? MORNING_DEFAULT : EVENING_DEFAULT;
}

function keepBefore(which: Prayer, time: string): void {
  try {
    window.localStorage.setItem(beforeKey(which), time);
  } catch {
    /* blocked storage: it comes back at its default */
  }
}

export type ReminderStatus =
  | "unsupported"
  | "denied"
  | "not-subscribed"
  | "subscribed";

/**
 * "signed-out": nobody is signed in, so there is no account to keep the
 * reminders with, and nothing was asked of the device. The caller asks for a
 * sign-in (components/onboarding/OnboardingFlow, the reminders step).
 */
export type EnableResult =
  | { ok: true }
  | { ok: false; reason: "denied" | "unsupported" | "no-vapid" | "failed" | "signed-out"; why?: EnableWhy };

export type { EnableWhy };

/**
 * Whether this device is here to be sent to, whatever it is here for.
 * "subscribed" only with an account signed in: a phone's token and a
 * browser's subscription are kept for an account and nowhere else, so with
 * nobody signed in nothing can come.
 */
export async function deviceStatus(): Promise<ReminderStatus> {
  if (isNativeClient()) return nativeStatus();
  if (!pushSupported()) return "unsupported";
  if (permissionDenied()) return "denied";
  if (!readLocalSessionUser()) return "not-subscribed";
  // A browser that has not been asked has none, and is not waited on: it shows its question only to a tap.
  if (Notification.permission !== "granted") return "not-subscribed";
  return (await getExistingSubscription()) ? "subscribed" : "not-subscribed";
}

/** What this device knows of its two times, without asking the server. */
async function timesHere(): Promise<ReminderTimes> {
  return isNativeClient() ? nativeReminderTimes() : webTimesHere();
}

/**
 * Whether this device has prayer reminders: it is here, and for a prayer. One
 * that is here for an alert alone has none, and is never shown as having
 * them.
 */
export async function remindersStatus(): Promise<ReminderStatus> {
  const device = await deviceStatus();
  if (device !== "subscribed") return device;
  return anyReminder(await timesHere()) ? "subscribed" : "not-subscribed";
}

/**
 * Turn reminders on for this device, null for a prayer that stays off: "ok"
 * only once the server holds it.
 *
 * Until 2026-10-31 a reader with no account was told "on" by both: the
 * browser's subscription and the phone's token were kept on the device for
 * an account that might never come, and nothing was sent in the meantime.
 * Now nobody signed in means "signed-out" before the device is asked
 * anything, and a server that does not take it means "failed" now, though a
 * browser keeps its subscription for the next visit to send (healWebPush).
 */
export async function enableReminders(
  morning: string | null = MORNING_DEFAULT,
  evening: string | null = EVENING_DEFAULT,
): Promise<EnableResult> {
  const result = isNativeClient() ? await enableNative(morning, evening) : await enableWeb(morning, evening);
  if (result.ok || result.reason === "denied") saidDevice();
  return result;
}

async function enableWeb(morning: string | null, evening: string | null): Promise<EnableResult> {
  if (!readLocalSessionUser()) return { ok: false, reason: "signed-out" };

  const result = await requestAndSubscribe({ morning, evening });
  if (!result.ok) return { ok: false, reason: result.reason };
  try {
    const res = await persistSubscription(result.subscription, { morning, evening });
    if (res.ok) {
      markSaved(result.subscription.endpoint);
      keepWebTimes({ morning, evening });
      return { ok: true };
    }
    // The browser is subscribed and the server did not take it: saying "on"
    // would promise reminders that have nowhere to come from. Kept with its
    // times, so a sign-in (flushPending) or the next visit sends it again.
    stashPending(result.subscription, { morning, evening });
    if (res.status === 401) return { ok: false, reason: "signed-out" };
    return { ok: false, reason: "failed", why: "refused" };
  } catch {
    // Offline at that moment: kept for the next visit, and not called "on".
    stashPending(result.subscription, { morning, evening });
    return { ok: false, reason: "failed", why: "offline" };
  }
}

/** Let this device go: no prayer and no alert reaches it until one is turned on again. */
export async function disableReminders(): Promise<void> {
  try {
    if (isNativeClient()) await disableNative();
    else await removeSubscription();
  } finally {
    saidDevice();
  }
}

/**
 * Bring this device for an alert alone: Community, the shop, updates. Its
 * prayers stay as they are, and a device that was not here comes with
 * neither.
 */
export async function bringDevice(): Promise<EnableResult> {
  const result = isNativeClient() ? await bringNative() : await bringWeb();
  if (result.ok || result.reason === "denied") saidDevice();
  return result;
}

async function bringWeb(): Promise<EnableResult> {
  if (!readLocalSessionUser()) return { ok: false, reason: "signed-out" };
  return bringBrowser();
}

export type SetReminderResult = { ok: true; times: ReminderTimes } | Extract<EnableResult, { ok: false }>;

/**
 * Turn one prayer's reminder on or off, the other left as it is. On brings
 * the device when it is not here yet, for this prayer alone, at the time it
 * had before it was turned off. Off leaves the device here: an alert may
 * still need it (./alerts.ts, letGoIfIdle).
 */
export async function setReminder(which: Prayer, on: boolean): Promise<SetReminderResult> {
  if ((await deviceStatus()) !== "subscribed") {
    const times: ReminderTimes = { ...BOTH_OFF, ...(on ? { [which]: timeBefore(which) } : {}) };
    if (!on) return { ok: true, times };
    const result = await enableReminders(times.morning, times.evening);
    return result.ok ? { ok: true, times } : result;
  }
  const was = await timesHere();
  const time = was[which];
  if (!on && time) keepBefore(which, time);
  const change = { [which]: on ? (time ?? timeBefore(which)) : null };
  // "kept" is done too: this device holds it and sends it on by itself.
  if ((await updateReminderTimes(change)) === "failed") return { ok: false, reason: "failed" };
  return { ok: true, times: { ...was, ...change } };
}

/**
 * The times this device's reminders come at, as saved: a phone's own copy,
 * or a browser's saved row with anything still waiting to be sent laid over
 * it. The account screen shows these, and compares a field left against
 * them to tell whether anything changed.
 */
export async function reminderTimes(): Promise<ReminderTimes> {
  if (isNativeClient()) return nativeReminderTimes();
  return webReminderTimes();
}

/**
 * Whether the website has still to hear a change made here, and goes by what
 * was before until it does. Said under the switches for as long as it is so
 * (components/profile/PushOptIn.tsx).
 */
export function changeWaits(): boolean {
  return isNativeClient() ? timesOwed() : webChangeWaits();
}

/**
 * Save the time or times the reader changed, and nothing else. Never
 * throws: a change that could not reach the server yet is kept on the device
 * and sent on by itself ("kept"), when the signal comes back, at the sign-in,
 * and the next time Purify is opened.
 */
export async function updateReminderTimes(change: ReminderChange): Promise<SaveResult> {
  try {
    if (isNativeClient()) return await updateNativeTimes(change);
    return await updateWebTimes(change);
  } catch {
    return "failed";
  }
}
