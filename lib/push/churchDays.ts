// Feasts and fasts (N55): the phone says it by itself. Which day it is hangs on the reader's calendar, and the privacy page
// promises that this stays on the device, so nothing is sent to anyone and no account is needed: the year's days are laid
// with the phone's own clock (@capacitor/local-notifications), and it speaks at six in the evening before each. Without a
// sound, since at six on the eve of a feast many stand at Vespers (MainActivity.java; an iPhone is given none to play).
//
// In a test build alone for now: the words wait for the owner's priest (./copy.ts, CHURCH_DAY_NAMES). In the apps alone
// for good: a browser cannot remind by itself. So the day the words are settled, CHURCH_DAYS_HERE becomes "in the app",
// which a page knows only after its first frame (lib/platform/native.ts, useIsNative).
//
// The plugin is reached by its name and never imported, as every bridge of ours is (lib/platform/nativePlugin.ts).

import { CHURCH_EVENT, readPaschaReckoning } from "@/lib/calendar/churchChoice";
import { CALENDAR_STYLE_EVENT, readCalendarStyleDefault } from "@/lib/calendar/styleDefault";
import { churchDays, saidAt, type ChurchDay } from "@/lib/notifications/churchDays";
import { CHURCH_DAYS_HERE, CHURCH_DAYS_KEPT, churchDaysKept } from "@/lib/notifications/churchDaysKept";
import { isNativeClient } from "@/lib/platform/native";
import { nativePlugin } from "@/lib/platform/nativePlugin";
import { calendarDayHref } from "@/lib/search/day";

import { churchDayCopy } from "./copy";
import { firstTap } from "./native";
import { saidDevice } from "./onDeviceChange";
import { openFromPush } from "./open";

export type Notice = {
  id: number;
  title: string;
  body: string;
  /** The same again, for an Android phone: it shows one line, and opens to the rest only where it is given this. */
  largeBody: string;
  schedule: { at: Date; allowWhileIdle: true };
  extra: { url: string };
};
type Display = "granted" | "denied" | "prompt" | "prompt-with-rationale";

/** What we use of the plugin (its package's dist/esm/definitions.d.ts). */
type Phone = {
  checkPermissions(): Promise<{ display: Display }>;
  requestPermissions(): Promise<{ display: Display }>;
  getPending(): Promise<{ notifications: { id: number }[] }>;
  schedule(options: { notifications: Notice[] }): Promise<unknown>;
  cancel(options: { notifications: { id: number }[] }): Promise<unknown>;
  /** Android alone: an iPhone has no channels, and answers that it cannot. */
  listChannels(): Promise<{ channels: { id: string; importance?: number }[] }>;
  addListener(name: "localNotificationActionPerformed", heard: (tap: { actionId?: string; notification?: { id?: number; extra?: { url?: unknown } } }) => void): Promise<unknown>;
};

/** Null on the website and in a shell from before the plugin. */
const phone = () => nativePlugin<Phone>("LocalNotifications");

function keep(on: boolean): void {
  try {
    if (on) localStorage.setItem(CHURCH_DAYS_KEPT, "1");
    else localStorage.removeItem(CHURCH_DAYS_KEPT);
  } catch {
    /* kept for this visit alone */
  }
}

/** The days ahead on the reader's own calendar. `now` is the device's own clock: its day is the reader's. */
export function daysAhead(now = new Date()): ChurchDay[] {
  return churchDays(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), 12)), readCalendarStyleDefault(), readPaschaReckoning());
}

/** The day the phone speaks of next: the first whose evening before is still to come. */
export function nextSaid(now = new Date()): ChurchDay | null {
  return daysAhead(now).find((day) => saidAt(day.date) > now) ?? null;
}

const weekday = new Intl.DateTimeFormat("en", { weekday: "long", timeZone: "UTC" });

/** A day's number on the phone, 20270106: the prayer at nine has one of its own (./nine.ts), and is not for this file to touch. */
const isDay = (id: number | undefined): boolean => id !== undefined && id >= 10_000_000;

/** The notices of the year ahead, as the phone is given them. One whose evening has passed is not among them. */
export function notices(now = new Date()): Notice[] {
  return daysAhead(now).flatMap((day) => {
    const at = saidAt(day.date);
    if (at <= now) return [];
    const { title, body } = churchDayCopy(day.ids, weekday.format(day.date));
    // A number of its own for each day, so laying it twice is laying it once: 20270106.
    const id = day.date.getUTCFullYear() * 10_000 + (day.date.getUTCMonth() + 1) * 100 + day.date.getUTCDate();
    return [{ id, title, body, largeBody: body, schedule: { at, allowWhileIdle: true as const }, extra: { url: calendarDayHref(day.date) } }];
  });
}

/** Changes that arrive together are laid one after another. */
let queue: Promise<unknown> = Promise.resolve();

/**
 * Lay the year with the phone as the reader wants it now: what no longer belongs is taken back, and the rest is laid again,
 * each in its own place. All of it, every time: an Android phone that stopped the app has dropped its alarms, and still
 * answers that they are pending. Nothing at all for a reader who does not want it. Says how many the phone holds now, or
 * null where it could not be told.
 */
export function layChurchDays(now?: Date): Promise<number | null> {
  const run = queue.then(async () => {
    if (!CHURCH_DAYS_HERE || !isNativeClient()) return null;
    const box = await phone();
    if (!box) return null;
    const wanted = churchDaysKept() && (await box.api.checkPermissions()).display === "granted" ? notices(now) : [];
    const stays = new Set(wanted.map((n) => n.id));
    const gone = (await box.api.getPending()).notifications.filter((n) => isDay(n.id) && !stays.has(n.id)).map(({ id }) => ({ id }));
    if (gone.length > 0) await box.api.cancel({ notifications: gone });
    if (wanted.length > 0) await box.api.schedule({ notifications: wanted });
    return wanted.length;
  });
  const said = run.catch(() => null);
  queue = said;
  return said;
}

/** An Android phone keeps a channel for these alone, and its reader can shut it in the phone's own settings (MainActivity.java). */
async function shut(box: NonNullable<Awaited<ReturnType<typeof phone>>>): Promise<boolean> {
  if (box.platform !== "android") return false;
  return (await box.api.listChannels()).channels.some((c) => c.id === "default" && c.importance === 0);
}

/**
 * "denied": the phone lets nothing of Purify through, which the card over the page's switches tells whole. "shut": these
 * alone are off in the phone's settings, which nothing else on the page knows.
 */
export type Turned = "ok" | "denied" | "shut" | "failed";

/** Turn it on or off. On asks the phone first, if it has not been asked: the same question the prayers' reminders ask, once for both. */
export async function turnChurchDays(on: boolean): Promise<Turned> {
  const box = await phone();
  if (!box) return "failed";
  try {
    if (!on) {
      keep(false);
      if ((await layChurchDays()) === 0) return "ok";
      keep(true);
      return "failed";
    }
    let { display } = await box.api.checkPermissions();
    if (display !== "granted" && display !== "denied") ({ display } = await box.api.requestPermissions());
    // A yes or a no here is the phone's word for every notice of Purify, so the page's other parts read it again.
    saidDevice();
    if (display !== "granted") return "denied";
    if (await shut(box)) return "shut";
    keep(true);
    if (await layChurchDays()) return "ok";
    keep(false);
    return "failed";
  } catch {
    return "failed";
  }
}

/** Whether the phone lets them through, all of Purify's or these alone. Null when it cannot be asked. */
export async function phoneAllows(): Promise<boolean | null> {
  try {
    const box = await phone();
    if (!box) return null;
    return (await box.api.checkPermissions()).display === "granted" && !(await shut(box));
  } catch {
    return null;
  }
}

/** Whether its reader was asked and said no. The phone asks nobody twice, so then its own settings are the only way. */
export async function phoneRefuses(): Promise<boolean> {
  try {
    return (await (await phone())?.api.checkPermissions())?.display === "denied";
  } catch {
    return false;
  }
}

/**
 * A build that has no such notices takes back the year a test build laid on the same phone: put on over it, it would go on
 * speaking on the eve of every feast, and no page of its own could stop it. Once: the reader's wish goes with them.
 */
async function takeBack(): Promise<void> {
  try {
    const box = await phone();
    if (!box || !churchDaysKept()) return;
    const laid = (await box.api.getPending()).notifications.filter((n) => isDay(n.id)).map(({ id }) => ({ id }));
    if (laid.length > 0) await box.api.cancel({ notifications: laid });
    keep(false);
  } catch {
    /* asked again at the next start */
  }
}

/** After the first screen is up, so it never competes with it (components/native/NativeBridge.tsx says the same of the tokens). */
const AFTER_START_MS = 3000;

let started = false;

/**
 * Once, as the app opens. A tap opens the day in the calendar, and is listened for at once, since a tap can be what started
 * the app (./native.ts, listenForTaps). The year is laid again a moment later, and whenever it may have changed: the
 * reader's calendar or Church, and a return to the app on another day or in another zone, by whose clock six is now.
 */
export async function startChurchDays(): Promise<void> {
  if (started || !isNativeClient()) return;
  started = true;
  if (!CHURCH_DAYS_HERE) return takeBack();
  const place = () => `${new Date().toDateString()} ${new Date().getTimezoneOffset()}`;
  let laidAt = "";
  const lay = () => {
    laidAt = place();
    if (churchDaysKept()) void layChurchDays();
  };
  window.setTimeout(lay, AFTER_START_MS);
  window.addEventListener(CALENDAR_STYLE_EVENT, lay);
  window.addEventListener(CHURCH_EVENT, lay);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && laidAt !== "" && laidAt !== place()) lay();
  });
  try {
    await (await phone())?.api.addListener("localNotificationActionPerformed", (tap) => {
      if (tap.actionId === "dismiss" || !isDay(tap.notification?.id) || !firstTap(`church-${tap.notification?.id}`)) return;
      openFromPush(tap.notification?.extra?.url);
    });
  } catch {
    /* a shell from before the plugin has none, and never speaks */
  }
}
