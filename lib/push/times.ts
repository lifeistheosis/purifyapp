// A reader's two prayer reminder times, and how one of them changes.
//
// Shared by the browser (./client.ts), the phone apps (./native.ts), the
// account screen (components/profile/PushOptIn.tsx) and the route that saves
// a browser (app/api/push/subscribe/route.ts), so nothing here needs a
// browser or a server.
//
// Where the times live. A browser's are in its push_subscriptions row, and
// until they are saved the browser keeps them with its subscription
// (purify:push.pending, ./client.ts). A phone keeps its own copy
// (purify:push.native-times, ./native.ts) and sends it with its token at
// every launch, so on a phone that copy is the one that counts.
//
// NULL IS A PRAYER TURNED OFF. Morning and evening are two switches, so a
// device can have one and not the other, or neither: then it is here for
// Community, the shop or updates alone (./reminders.ts, bringDevice). Both
// routes have always read null that way, and the sender passes it over
// (./schedule.ts, dueKind).

export const MORNING_DEFAULT = "07:00";
export const EVENING_DEFAULT = "21:00";

/**
 * The night, on the reader's own clock: from ten in the evening to seven in
 * the morning nothing from Community sounds (./schedule.ts, isNight).
 */
export const NIGHT_BEGINS = "22:00";
export const NIGHT_ENDS = "07:00";

/** One of the two prayers a reminder is for. */
export type Prayer = "morning" | "evening";

/** "HH:MM" on the reader's own clock, as a time field gives it; null while that prayer's reminder is off. */
export type ReminderTimes = Record<Prayer, string | null>;

/** Neither prayer: a device that is here for the other alerts alone. */
export const BOTH_OFF: Readonly<ReminderTimes> = { morning: null, evening: null };

/** Whether either prayer's reminder is on. */
export function anyReminder(times: ReminderTimes): boolean {
  return times.morning !== null || times.evening !== null;
}

/** What a save carries: the time or times the reader set or turned off, and no other. */
export type ReminderChange = Partial<ReminderTimes>;

/**
 * Where a change went. "saved": the server has it. "kept": this device holds
 * it and sends it on by itself (after a sign-in, on the next visit, at the
 * next launch). "failed": there was nothing to save it for.
 */
export type SaveResult = "saved" | "kept" | "failed";

const DEFAULTS: Record<Prayer, string> = { morning: MORNING_DEFAULT, evening: EVENING_DEFAULT };
const HH_MM = /^([01]\d|2[0-3]):[0-5]\d$/;

/**
 * The step a reminder keeps to, in minutes: the server sends the reminders
 * of one ten-minute step each time it runs (lib/push/schedule.ts,
 * STEP_MINUTES, which must stay the same number). The time field offers the
 * same step, and a time chosen inside one is shown and saved as the step's
 * start, so the field says when the reminder comes.
 */
export const TIME_STEP_MINUTES = 10;

/** A time down to its ten-minute step ("07:45" is "07:40"), or null for one that is not a time. */
export function stepTime(value: unknown): string | null {
  if (!isReminderTime(value)) return null;
  const minute = Math.floor(Number(value.slice(3, 5)) / TIME_STEP_MINUTES) * TIME_STEP_MINUTES;
  return `${value.slice(0, 2)}:${String(minute).padStart(2, "0")}`;
}

export function isReminderTime(value: unknown): value is string {
  return typeof value === "string" && HH_MM.test(value);
}

/** A real time, or the null of a prayer turned off: what one of the two may hold. */
function isSetting(value: unknown): value is string | null {
  return value === null || isReminderTime(value);
}

/** Only what one of the two may hold, from a stored or received value, so a broken time is never passed on. */
export function reminderChange(value: unknown): ReminderChange {
  const v = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
  return {
    ...(isSetting(v.morning) ? { morning: v.morning } : {}),
    ...(isSetting(v.evening) ? { evening: v.evening } : {}),
  };
}

/**
 * The times a screen shows: for each of the two, the first layer that says
 * anything (newest first), a time or off, else its default. Taken one by one,
 * so a device still waiting to send only its evening shows the saved morning
 * beside it.
 */
export function shownTimes(...layers: (ReminderChange | null | undefined)[]): ReminderTimes {
  const pick = (k: Prayer): string | null => {
    const said = layers.map((l) => l?.[k]).find(isSetting);
    return said === undefined ? DEFAULTS[k] : said;
  };
  return { morning: pick("morning"), evening: pick("evening") };
}

/**
 * What leaving one time field saves: that time down to its ten-minute step,
 * and not the other, and only when its step differs from the saved time's
 * (a time saved before the step, 06:15, is shown as 06:10 and is left alone
 * when the field is). Null: nothing to save.
 *
 * The screen used to save both fields whenever either was left, the other
 * as it was shown. It showed 07:00 and 21:00 after every reload, so moving
 * the evening put the morning back to 07:00.
 */
export function timeChange(
  saved: ReminderTimes,
  which: keyof ReminderTimes,
  value: string,
): ReminderChange | null {
  const stepped = stepTime(value);
  if (!stepped || stepped === stepTime(saved[which])) return null;
  return which === "morning" ? { morning: stepped } : { evening: stepped };
}
