import type { ClientPlan } from "./client";

/**
 * Plus that was given and has an end, and the door to keep it (his word,
 * 2026-12-25: "yes add the keep plus button (or maybe a pop up? and email)").
 *
 * The free Christmas week put Plus on every account, and with it the site
 * told each of them "You have Purify Plus" and sold them nothing. A gift is
 * not a membership: the plans are shown to them as to anyone, the plan screen
 * has a Keep Plus of its own, and one window says when it ends, once, in its
 * last two days. Someone who pays is never asked: a member who turned their
 * renewal off is let go in peace (docs/plans/keep-members.md, step 4).
 *
 * Pure, so each rule is tested (lib/entitlements/__tests__/keepPlus.test.ts).
 */

/** A given Plus that ends past here has no end to speak of (components/premium/PlanScreen.tsx). */
const FOREVER_YEAR = 2090;

type Held = Pick<ClientPlan, "tier" | "source" | "plusUntil"> | null | undefined;

/** The moment given Plus ends, or null: for a member who pays, for Pro, for life, and for whoever has none. */
export function givenPlusEnds(plan: Held, now: Date = new Date()): string | null {
  if (!plan || plan.tier !== "plus" || plan.source !== "comp" || !plan.plusUntil) return null;
  const end = new Date(plan.plusUntil);
  if (!Number.isFinite(end.getTime()) || end <= now || end.getUTCFullYear() >= FOREVER_YEAR) return null;
  return plan.plusUntil;
}

/** The window's time: the last two days. */
export const ASK_WITHIN_MS = 48 * 60 * 60 * 1000;

/** When the window should open: the end it speaks of, or null. */
export function keepPlusAsk(plan: Held, now: Date = new Date()): string | null {
  const ends = givenPlusEnds(plan, now);
  return ends && Date.parse(ends) - now.getTime() <= ASK_WITHIN_MS ? ends : null;
}

/**
 * Where it may open: the pages a reader rests on between things (Today is `/`
 * in the apps and /prayers/today on the website). Never over a prayer, a chapter, a saint, a player, a sign-in or a payment.
 */
const RESTING: readonly string[] = ["/", "/prayers/today", "/discover", "/account"];
export const keepPlusMayOpenOn = (pathname: string): boolean => RESTING.includes(pathname.replace(/(.)\/$/, "$1")); // The apps' addresses end in a slash.

/** Asked once for each end, on this device. */
export const keepPlusAskedKey = (ends: string): string => `purify:keep-plus.${ends.slice(0, 10)}`;

/** The Christmas picture belongs to Christmas: an end from the Nativity to Theophany. */
export function endsAtChristmas(ends: string): boolean {
  const d = new Date(ends);
  const [m, day] = [d.getUTCMonth(), d.getUTCDate()];
  return (m === 11 && day >= 25) || (m === 0 && day <= 6);
}
