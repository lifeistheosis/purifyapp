// "Do you go to an Orthodox church?" (2.1's first steps; his note 26): one question in place of two, whether they have
// been, and which calendar and fast they keep. What each answer sets is here, pure and tested
// (lib/onboarding/__tests__/yourChurch.test.ts); the screen is components/onboarding/first/YourChurch.tsx.

import type { ChurchId } from "@/lib/calendar/churches";

import { defaultsFor, type Background, type FastingRule, type Level } from "./space";

/** A Church by its name; "not-yet"; or, for the Orthodox in place of it, "back": coming back after time away. */
export type ChurchAnswer = ChurchId | "not-yet" | "back";

/** The first row: the one answer that is not a Church, by where the reader comes from. */
export const firstRow = (background: Background | null): "not-yet" | "back" => (background === "orthodox" ? "back" : "not-yet");

export type ChurchSays = { church: ChurchId | null; level: Level; returning: boolean; fasting: FastingRule };

/**
 * What an answer says of the reader, by the rules the two questions had (components/onboarding/OnboardingFlow.tsx,
 * chooseLevel; ./space.ts, defaultsFor).
 *
 *   an Orthodox reader with a Church is practicing, and keeps the Church's fast;
 *   anyone else with a Church has started going: learning, the fast shown plainly;
 *   "Coming back" is practicing, on the road back, and "Not yet" is new.
 *
 * A Church brings its own calendar (lib/calendar/useChurch.ts); without one it is the New.
 */
export function churchSays(answer: ChurchAnswer, background: Background | null, clergy = false): ChurchSays {
  if (answer === "back") return { church: null, level: "practicing", returning: true, fasting: "modified" };
  if (answer === "not-yet") return { church: null, level: "inquirer", returning: false, fasting: defaultsFor("inquirer").fasting };
  const level: Level = background === "orthodox" || clergy ? "practicing" : "learning";
  return { church: answer, level, returning: false, fasting: defaultsFor(level).fasting };
}

/** The answer a device already holds, for a page loaded again or a step gone back to. */
export function churchAnswerKept(kept: { church: ChurchId | null; level: Level | null; returning: boolean }, background: Background | null): ChurchAnswer | null {
  if (kept.church) return kept.church;
  const answer = kept.level === "practicing" && kept.returning ? "back" : kept.level === "inquirer" ? "not-yet" : null;
  // Changed where they come from since: the first row is another one now, and is not answered.
  return answer === firstRow(background) ? answer : null;
}

/** Who is offered the clergy's own line: someone with a Church who may be ordained. */
export const mayBeClergy = (answer: ChurchAnswer | null, background: Background | null): boolean =>
  answer !== null && answer !== "back" && answer !== "not-yet" && (background === "orthodox" || background === "prefer-not" || background === null);
