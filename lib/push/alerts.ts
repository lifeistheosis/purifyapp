// The account's three alerts, Community, the shop and updates, and the device they need.
//
// Each is a switch on the reader's profile, the one place every sender reads (profiles.push_community, push_shop,
// push_updates), and it reaches only the devices that are here. So an alert takes two things, and its switch shows
// both: on means that it is asked for and that it arrives. Turning one on brings this device first (./reminders.ts,
// bringDevice), and the device is let go with the last thing that was on.
//
// What a switch shows when another one brings the device: what is so. An account from before November 1 has Community
// on without having asked (20261101043955_push_community_asked_for.sql), so a reader there who turns on the shop sees
// Community come on beside it, and can turn it off. It is never turned off for them here: the same switch may be
// right on another of their devices.

import { isNativeClient } from "@/lib/platform/native";
import { fetchMyProfile, saveMyProfile } from "@/lib/profile/client";
import type { MyProfile } from "@/lib/profile/publicProfile";

import { accountHasDevice } from "./client";
import { bringDevice, deviceStatus, disableReminders, remindersStatus, type EnableResult } from "./reminders";

/**
 * Whether an alert that is on reaches this reader. In the apps, whether it
 * reaches this phone. On the website, whether it reaches anything of the
 * account: this browser, another one, or a phone with the app.
 */
export async function alertsReach(): Promise<boolean> {
  if ((await deviceStatus()) === "subscribed") return true;
  return !isNativeClient() && (await accountHasDevice()) === true;
}

type NotBrought = Extract<EnableResult, { ok: false }>["reason"];

/** "We couldn't save that. Please try again." */
const NOT_SAVED = "profile.followFailed";

/**
 * The catalog line that says why this device could not be brought, for the
 * row that was tapped. Null when there is nothing to say: the reader closed
 * the question without answering it, and the same tap asks again.
 */
export async function whyNotBrought(reason: NotBrought, failed: string): Promise<string | null> {
  const native = isNativeClient();
  if (reason === "unsupported" || reason === "no-vapid") return native ? "onboard.reminders.unsupported" : "ui.yourBrowserDoesNotSupport";
  if (reason !== "denied") return failed;
  if ((await deviceStatus()) !== "denied") return null;
  return native ? "onboard.reminders.blockedPhone" : "ui.notificationsAreBlockedAtThe";
}

/**
 * Bring this device for an alert that is being turned on, before the alert is
 * saved. On the website a browser that cannot be brought does not stop it
 * where another device of the account is here: it reaches that one.
 */
export async function bringForAlert(): Promise<{ ok: true } | { ok: false; line: string | null }> {
  const came = await bringDevice();
  if (came.ok || (!isNativeClient() && (await accountHasDevice()) === true)) return { ok: true };
  return { ok: false, line: await whyNotBrought(came.reason, NOT_SAVED) };
}

/**
 * Let this device go once nothing it is here for is on: neither prayer, and
 * none of the account's alerts. Asked after any of them is turned off. An
 * account that cannot be read keeps it: a device here for nothing is sent
 * nothing, and one let go by mistake goes silent.
 */
export async function letGoIfIdle(profile?: Pick<MyProfile, "settings">): Promise<void> {
  if ((await deviceStatus()) !== "subscribed" || (await remindersStatus()) === "subscribed") return;
  let settings = profile?.settings;
  if (!settings) {
    const read = await fetchMyProfile();
    if (!read.ok) return;
    settings = read.profile.settings;
  }
  if (settings.pushCommunity || settings.pushShop || settings.pushUpdates) return;
  await disableReminders();
}

/** The three, as the reader's profile keeps them. */
export type Alert = "pushCommunity" | "pushShop" | "pushUpdates";

export type TurnAlertResult = { ok: true; profile: MyProfile } | { ok: false; line: string | null };

/**
 * One tap on an alert's switch, wherever the switch stands. On: this device
 * first, then the reader's profile, so it never says on where nothing can
 * come. Off: the profile, for every device of the account, and then this one
 * is let go if nothing else here needs it. `line` is the catalog line for
 * the row, null when there is nothing to say.
 */
export async function turnAlert(alert: Alert, on: boolean): Promise<TurnAlertResult> {
  if (on) {
    const came = await bringForAlert();
    if (!came.ok) return came;
  }
  const saved = await saveMyProfile({ [alert]: on });
  if (!saved.ok) return { ok: false, line: NOT_SAVED };
  if (!on) await letGoIfIdle(saved.profile);
  return { ok: true, profile: saved.profile };
}
