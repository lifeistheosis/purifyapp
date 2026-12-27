// What the website's Today may ask of a reader in their first week, one thing at a time (components/onboarding/WeekOnToday.tsx).
//
// The apps' Today has carried two small cards since 1.9: the week's own day, and the offer to keep one's place (an account,
// then the reminders). The website had neither, so a week named by its days in the welcome was never heard of again, and
// nobody was asked about reminders there. Here the two take turns: the day first, and once it is kept the offer.
//
// Only for the week they are about: that of a reader who was promised seven days by name (the first steps of 2.1), within
// four weeks of the promise. A reader who comes back every few days still walks it; one who has been away for more than a
// week, or answered long ago, is not met by "Your first week". The day a step was last kept cannot say that alone: a step
// is kept in silence by whoever reads its page to the end, months after they answered.

import type { KeepState } from "./state";
import { WEEK_LENGTH, type WeekState } from "./week";

export type TodayAsk = "day" | "account" | "reminders" | "kept" | null;

/** Days since they last had to do with their week, after which it is let go. */
export const LET_GO_DAYS = 7;
/** Days since they answered, after which no week is a first one: seven steps, one every four days. */
export const FIRST_WEEKS_DAYS = 28;

const daysBetween = (from: string, to: string): number => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);

/** `began`: the day the questions were answered. `today`: the device's own day. */
export function inTheirWeek(week: WeekState, began: string | null, today: string): boolean {
  if (!week.plan || !began) return false;
  const age = daysBetween(began, today);
  if (!(age >= 0 && age <= FIRST_WEEKS_DAYS)) return false;
  // Its seventh day is behind them: that day still says so, and the next is Today as anyone has it.
  if (week.at >= WEEK_LENGTH && week.day !== today) return false;
  const since = daysBetween(week.day !== null && week.day > began ? week.day : began, today);
  return since >= 0 && since <= LET_GO_DAYS;
}

export function todayAsk(o: {
  inWeek: boolean;
  /** Today's step waits to be opened or kept. */
  waiting: boolean;
  /** Today's step was kept on its own page. */
  kept: boolean;
  /** Steps behind them. */
  behind: number;
  keep: KeepState;
  signedIn: boolean;
  /** This browser can hold reminders, has not refused them, and has none yet. */
  mayRemind: boolean;
  /** From six in the evening, a streak going and today not kept: that card asks for the day already. */
  streakAsks: boolean;
  /** Today's step was closed unopened: they have said no today. */
  passed: boolean;
}): TodayAsk {
  if (!o.inWeek || o.passed) return null;
  if (o.waiting) return "day";
  if (o.behind >= 1 && o.keep !== "done" && !o.streakAsks) {
    // Back from the card's own sign-in: it stands once more, takes note of it, and offers the reminders (RoadCards.tsx).
    if (o.keep === "asked" && o.signedIn) return "account";
    if (o.keep === "in" ? o.signedIn && o.mayRemind : !o.signedIn) return o.keep === "in" ? "reminders" : "account";
  }
  return o.kept ? "kept" : null;
}

/** Which of them is a question, and so waits for the windows that open by themselves (lib/ui/windowTurns.ts). */
export const isQuestion = (ask: TodayAsk): boolean => ask !== null && ask !== "kept";
