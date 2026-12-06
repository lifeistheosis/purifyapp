// The season's look: 2026 Christmas (2.0). His word, 2026-12-06: "I also want you to
// make a Christmas theme and allow everyone (doesn't need plus) to have it on and
// ensure its turned on automatically when they load up the [app] (also allow them
// to turn it on in settings if they want)"; then, on its second drawing, "call it
// 2026 Christmas and make it saved with every persons account that uses v2.0
// Christmas version", and asked what that should mean, "Theirs for good" and, for a
// reader with no account, "Kept on the phone".
//
// Two things, kept apart:
//
//   The season. Through December 2026, by the phone's own calendar, the look is worn
//   over the reader's own palette for every reader, Plus or not, unless they put it
//   down this season by choosing any other palette. Worn by the season, it is never
//   stored as their palette, so on the first of January every reader is back on the
//   palette they had, on a phone that never updates as surely as on one that does.
//   Chosen by a tap on its page, it is stored like any palette, and stays.
//
//   The keepsake. Opening v2.0 in the season keeps the look for good: on the device at
//   once (the pre-paint script writes it, before anything is drawn), and with the
//   reader's account when they are signed in, or when they sign in later
//   (components/theme/KeepsakeSync.tsx). After December the look's page stands in
//   Settings for a reader who keeps it, and for no one else.
//
// Pure where it can be: the pre-paint script mirrors these rules from its own
// literals (lib/reader/prepaint.ts), and the tests hold the two together
// (lib/reader/__tests__/christmas.test.ts).

/** The look's id, as the palettes name theirs (lib/reader/readingModes.ts): dated, as the look is. */
export const CHRISTMAS = "christmas2026" as const;

/** What the root says through the season, so the picker's shelf stands then (app/globals.css). */
export const SEASON_ATTR = "data-season";
export const SEASON = "christmas";

/** The device's own choice for the season: "off" once put down; nothing means on. */
export const CHRISTMAS_KEY = "purify.season.christmas.2026";

/** The keepsake on the device: the day it was kept (YYYY-MM-DD). */
export const KEEPSAKE_KEY = "purify.keepsake.christmas2026";
/** The keepsake with the account: the same day, under this name in the account's own record (user_metadata). */
export const KEEPSAKE_META = "purify_keepsake_christmas2026";
/** What the root says for a reader who keeps the look, so its page stands after the season (app/globals.css). */
export const KEEPSAKES_ATTR = "data-keepsakes";

const DAY = /^2026-12-(0[1-9]|[12]\d|3[01])$/;

/** Is it the season? December 2026, by the phone's own calendar. */
export function christmasSeason(at: Date): boolean {
  return at.getFullYear() === 2026 && at.getMonth() === 11;
}

/** The reader's choice this season, as kept on the device. */
export function readChristmas(): "off" | null {
  try {
    return window.localStorage.getItem(CHRISTMAS_KEY) === "off" ? "off" : null;
  } catch {
    return null;
  }
}

/** Is the look worn by the season now? Through December 2026, unless put down. */
export function christmasWorn(at: Date = new Date(), choice: "off" | null = readChristmas()): boolean {
  return christmasSeason(at) && choice !== "off";
}

/** Put it on (its page tapped) or down (another palette chosen), for the season only. Outside it, nothing. */
export function setChristmas(on: boolean, at: Date = new Date()): void {
  if (!christmasSeason(at)) return;
  try {
    if (on) window.localStorage.removeItem(CHRISTMAS_KEY);
    else window.localStorage.setItem(CHRISTMAS_KEY, "off");
  } catch {
    /* storage blocked: the season holds as it was */
  }
}

/** The day, as the keepsake keeps it. */
export function keepsakeDay(at: Date): string {
  return `${at.getFullYear()}-${String(at.getMonth() + 1).padStart(2, "0")}-${String(at.getDate()).padStart(2, "0")}`;
}

/** A keepsake's day, if it is one: a day of December 2026, nothing else. */
export function cleanKeepsake(value: unknown): string | null {
  return typeof value === "string" && DAY.test(value) ? value : null;
}

/** The keepsake as the device keeps it. */
export function readKeepsake(): string | null {
  try {
    return cleanKeepsake(window.localStorage.getItem(KEEPSAKE_KEY));
  } catch {
    return null;
  }
}

/** Keep it on the device: in the season (the day it is), or as the account holds it. A day kept is never moved. */
export function keepKeepsake(day: string | null): void {
  const clean = cleanKeepsake(day);
  if (!clean || readKeepsake()) return;
  try {
    window.localStorage.setItem(KEEPSAKE_KEY, clean);
  } catch {
    /* storage blocked: the account still holds it, and brings it back */
  }
}

/** In the season, opening the app keeps the look for good. */
export function grantKeepsake(at: Date = new Date()): void {
  if (christmasSeason(at)) keepKeepsake(keepsakeDay(at));
}

/**
 * The device and the account made one: whichever holds the keepsake gives it to the
 * other, and neither ever takes it away. So a reader who opened the app in the season
 * before signing in brings it into the account, and a reader on a new device after the
 * season finds it there.
 */
export function joinKeepsake(device: unknown, account: unknown): { toDevice: string | null; toAccount: string | null } {
  const d = cleanKeepsake(device);
  const a = cleanKeepsake(account);
  return { toDevice: !d && a ? a : null, toAccount: d && !a ? d : null };
}
