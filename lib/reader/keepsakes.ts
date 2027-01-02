// The looks a reader keeps for good: 2026 Christmas, for who opened the app in that December (./christmas.ts), and 2026
// Marble, for who saved or shared their Purify 2026 Wrapped (./marble.ts). Each is a day under a name of its own, on the
// device and in the account's own record. The two are made one whenever a session is known, and neither takes it away.

import { todayKey } from "@/lib/rhythm/dayKey";

import { CHRISTMAS, KEEPSAKE_KEY, KEEPSAKE_META, KEEPSAKES_ATTR, cleanKeepsake } from "./christmas";
import { KEPT_EVENT, MARBLE, MARBLE_FOR_ALL, MARBLE_KEY, MARBLE_META, cleanMarble, keepFloor } from "./marble";

export type Keepsake = { look: string; key: string; meta: string; clean: (value: unknown) => string | null };

export const KEEPSAKES: readonly Keepsake[] = [
  { look: CHRISTMAS, key: KEEPSAKE_KEY, meta: KEEPSAKE_META, clean: cleanKeepsake },
  { look: MARBLE, key: MARBLE_KEY, meta: MARBLE_META, clean: cleanMarble },
];

/** The day it was kept on this device, or null. */
export function readKept({ key, clean }: Keepsake): string | null {
  try {
    return clean(window.localStorage.getItem(key));
  } catch {
    return null;
  }
}

/** Whether 2026 Marble is theirs on this device: to whoever has it nothing is promised for it again. */
export const hasMarble = (): boolean => KEEPSAKES.some((k) => k.look === MARBLE && readKept(k) !== null);

/** Keep it on the device. A day kept is never moved. */
export function keep(keepsake: Keepsake, day: string | null): void {
  const clean = keepsake.clean(day);
  if (!clean || readKept(keepsake)) return;
  try {
    window.localStorage.setItem(keepsake.key, clean);
  } catch {
    /* storage blocked: the account still holds it, and brings it back */
  }
}

/** What the root says (KEEPSAKES_ATTR): the looks kept here, each by its name. Null where there are none. */
export function keptLooks(): string | null {
  return KEEPSAKES.filter((k) => readKept(k) || (k.look === MARBLE && MARBLE_FOR_ALL)).map((k) => k.look).join(" ") || null;
}

/** The device and the account made one: what the account lacks goes to it, what the device lacks is kept here. */
export function joinKept(record: unknown): Record<string, string> {
  const account = record && typeof record === "object" ? (record as Record<string, unknown>) : {};
  const toAccount: Record<string, string> = {};
  for (const keepsake of KEEPSAKES) {
    const here = readKept(keepsake), there = keepsake.clean(account[keepsake.meta]);
    if (!here && there) keep(keepsake, there);
    if (here && !there) toAccount[keepsake.meta] = here;
  }
  return toAccount;
}

/** 2026 Marble is given, at the end of their Purify 2026 Wrapped: for good, here and with the account, and its floor is
 *  laid of the days of their own year. `of` is whoever is signed in; who has no year of their own stands on Purify's. */
export async function giveMarble(of: string | null, days: readonly string[] | null): Promise<void> {
  keep(KEEPSAKES.find((k) => k.look === MARBLE)!, todayKey());
  const kept = keptLooks();
  if (kept) document.documentElement.setAttribute(KEEPSAKES_ATTR, kept);
  window.dispatchEvent(new Event(KEPT_EVENT));
  if (of && days?.length) await keepFloor(of, days);
}
