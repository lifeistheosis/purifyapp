"use client";

import { useSyncExternalStore } from "react";

import { EVENING_DEFAULT, MORNING_DEFAULT, timeBefore, type Prayer } from "./reminders";

const never = () => () => {};

/**
 * When each prayer's reminder would come, were it turned on here: the time it
 * had before it was turned off on this device, else its default. Read as the
 * screen is drawn: it changes with a tap on the same screen.
 */
export function useTimesBefore(): Record<Prayer, string> {
  return {
    morning: useSyncExternalStore(never, () => timeBefore("morning"), () => MORNING_DEFAULT),
    evening: useSyncExternalStore(never, () => timeBefore("evening"), () => EVENING_DEFAULT),
  };
}
