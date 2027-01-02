// "Remind me daily" under tonight's prayer (2.1, N46): at nine in the evening, by its own clock, the phone says it by itself.
// Nobody is told who asked for it: nothing is sent, and no account is needed (@capacitor/local-notifications, as the feasts
// and fasts of ./churchDays.ts are).
//
// It comes with the reminders a reader sets ("Reminders and news" in an Android phone's settings), with their sound, and not
// with the feasts and fasts, which are silent for those who stand at Vespers.
//
// In a test build alone for now, with the prayer itself (lib/campaigns/nine.ts). In the apps alone for good: a browser cannot
// remind by itself.

import { NINE_HERE, NINE_HOUR, NINE_HREF, NINE_KEPT, nineKept } from "@/lib/campaigns/nine";
import { isNativeClient } from "@/lib/platform/native";
import { nativePlugin } from "@/lib/platform/nativePlugin";

import { NINE_COPY } from "./copy";
import { firstTap } from "./native";
import { onDeviceChange, saidDevice } from "./onDeviceChange";
import { openFromPush } from "./open";

/** One notice, the same every evening, and its number on the phone: far from the days' eight figures. */
export const NINE_ID = 21;

/** MainActivity.java, PUSH_CHANNEL. */
const CHANNEL = "purify-notifications";

export const NINE_NOTICE = {
  id: NINE_ID,
  ...NINE_COPY,
  largeBody: NINE_COPY.body,
  // An hour and no day: the phone says it again each evening. `allowWhileIdle` wakes an Android phone that sleeps, and since our
  // patch to the plugin (patches/@capacitor+local-notifications+8.2.1.patch) on every evening, where it was on the first alone.
  schedule: { on: { hour: NINE_HOUR, minute: 0 }, allowWhileIdle: true },
  channelId: CHANNEL,
  // An iPhone is silent unless it is given a sound, and plays its own for a name it does not have.
  sound: "default",
  extra: { url: NINE_HREF },
} as const;

type Display = "granted" | "denied" | "prompt" | "prompt-with-rationale";

/** What we use of the plugin (its package's dist/esm/definitions.d.ts). */
type Phone = {
  checkPermissions(): Promise<{ display: Display }>;
  requestPermissions(): Promise<{ display: Display }>;
  schedule(options: { notifications: (typeof NINE_NOTICE)[] }): Promise<unknown>;
  cancel(options: { notifications: { id: number }[] }): Promise<unknown>;
  /** Android alone: an iPhone has no channels, and answers that it cannot. */
  listChannels(): Promise<{ channels: { id: string; importance?: number }[] }>;
  addListener(name: "localNotificationActionPerformed", heard: (tap: { actionId?: string; notification?: { id?: number } }) => void): Promise<unknown>;
};
type Box = NonNullable<Awaited<ReturnType<typeof phone>>>;

/** Null on the website and in a shell from before the plugin. */
const phone = () => nativePlugin<Phone>("LocalNotifications");

function keep(on: boolean): void {
  try {
    if (on) localStorage.setItem(NINE_KEPT, "1");
    else localStorage.removeItem(NINE_KEPT);
  } catch {
    /* kept for this visit alone */
  }
}

/** Changes that arrive together are laid one after another. */
let queue: Promise<unknown> = Promise.resolve();

/**
 * Lay it with the phone as the reader wants it now, or take it back. Laid again whether or not the phone says it has it: one
 * that stopped the app has dropped its alarms and does not say so. True while the phone holds it, null where it could not be
 * told.
 */
export function layNine(): Promise<boolean | null> {
  const run = queue.then(async () => {
    if (!NINE_HERE || !isNativeClient()) return null;
    const box = await phone();
    if (!box) return null;
    const wanted = nineKept() && (await box.api.checkPermissions()).display === "granted";
    if (wanted) await box.api.schedule({ notifications: [NINE_NOTICE] });
    else await box.api.cancel({ notifications: [{ id: NINE_ID }] });
    return wanted;
  });
  const said = run.catch(() => null);
  queue = said;
  return said;
}

/** The reader can shut a channel in an Android phone's own settings. */
async function shut({ api, platform }: Box): Promise<boolean> {
  return platform === "android" && (await api.listChannels()).channels.some((c) => c.id === CHANNEL && c.importance === 0);
}

/** "shut": the phone lets nothing of Purify through, or none of its reminders. */
export type NineTurned = "ok" | "shut" | "failed";

/** Turn it on or off. On asks the phone first, if it has not been asked: one answer for every notice of Purify. */
export async function turnNine(on: boolean): Promise<NineTurned> {
  const box = await phone();
  if (!box) return "failed";
  try {
    if (!on) {
      keep(false);
      if ((await layNine()) === false) return "ok";
      // It was not given back, so it will speak: it is still on.
      keep(true);
      return "failed";
    }
    let { display } = await box.api.checkPermissions();
    if (display !== "granted" && display !== "denied") ({ display } = await box.api.requestPermissions());
    saidDevice();
    if (display !== "granted" || (await shut(box))) return "shut";
    keep(true);
    if (await layNine()) return "ok";
    keep(false);
    return "failed";
  } catch {
    return "failed";
  }
}

/** Whether the phone lets it through. Null when it cannot be asked. */
export async function nineAllowed(): Promise<boolean | null> {
  try {
    const box = await phone();
    return box ? (await box.api.checkPermissions()).display === "granted" && !(await shut(box)) : null;
  } catch {
    return null;
  }
}

/** The evening a tap belongs to: that of the last nine o'clock. */
function evening(now = new Date()): string {
  const day = new Date(now);
  if (day.getHours() < NINE_HOUR) day.setDate(day.getDate() - 1);
  return day.toDateString();
}

/** After the first screen is up, so it never competes with it. */
const AFTER_START_MS = 3000;

let started = false;

/**
 * Once, as the app opens (components/native/NativeBridge.tsx). A tap is listened for at once, since a tap can be what started
 * the app, and opens the prayer once an evening: Android hands the same tap back at every later start (./native.ts, firstTap).
 * It is laid again a moment later, and at every return to the app: the clock may be another zone's now, and the phone may let
 * Purify through again (./onDeviceChange.ts, as the feasts and fasts are). A build that has no such prayer takes back what a
 * test build laid on the same phone, or it would go on speaking each evening of a page that is not there.
 */
export async function startNine(): Promise<void> {
  if (started || !isNativeClient()) return;
  started = true;
  if (!NINE_HERE) {
    try {
      const box = await phone();
      if (!box || !nineKept()) return;
      await box.api.cancel({ notifications: [{ id: NINE_ID }] });
      keep(false);
    } catch {
      /* asked again at the next start */
    }
    return;
  }
  const lay = () => {
    if (nineKept()) void layNine();
  };
  window.setTimeout(() => {
    lay();
    onDeviceChange(lay);
  }, AFTER_START_MS);
  try {
    await (await phone())?.api.addListener("localNotificationActionPerformed", (tap) => {
      if (tap.notification?.id === NINE_ID && tap.actionId !== "dismiss" && firstTap(`nine-${evening()}`)) openFromPush(NINE_HREF);
    });
  } catch {
    /* a shell from before the plugin has none, and never speaks */
  }
}
