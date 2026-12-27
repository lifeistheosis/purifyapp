// Whether this browser may be offered reminders: it can hold them, has not refused them, and has none yet. The browser takes
// a moment to say, so its last word is remembered while the page lives, and Today opened again has its card at once.

import { remindersStatus } from "@/lib/push/reminders";

let last: boolean | null = null;

/** The browser's last word, or null before the first. */
export const mayRemindSaid = (): boolean | null => last;

export async function mayRemindHere(): Promise<boolean> {
  try {
    last = (await remindersStatus()) === "not-subscribed";
  } catch {
    last = false;
  }
  return last;
}
