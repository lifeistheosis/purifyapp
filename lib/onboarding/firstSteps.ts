// A new reader's first steps (2.1's website; his note 26; docs/plans/v2.1/desktop/first-steps/): one short prayer, its
// finish, the account, three questions, and their first week. What each step is and why it stands where it does is
// docs/plans/v2.1/suggestions/notes/26-first-steps/README.md; the screens are components/onboarding/first/.
//
// This file says who meets them, which steps they are, and where a reader stands in them. The old welcome
// (./flowSteps.ts) stays beside it for everyone else.

import { fraction, readSeed } from "@/lib/ab/assign";

import { clergySteps, isClergyStep, type ClergyStep, type Role } from "./clergy";
import { COUNT_ROUTES, type CountRoute, type CountStep } from "./counting";
import { FIRST_STEPS_SHARE } from "./flags";
import type { FlowStart } from "./flowSteps";
import { finishedEarlierVersion, isOnboarded, readFirstStepsMark, writeFirstStepsMark } from "./state";
import { isTesting } from "./testing";

export type FirstStep = "today" | "prayer" | "finish" | "account" | "background" | "church" | "role" | ClergyStep | "intent" | "week";

const STEPS: readonly FirstStep[] = [
  "today",
  "prayer",
  "finish",
  "account",
  "background",
  "church",
  "role",
  "clergyWhere",
  "clergyJurisdiction",
  "clergyParish",
  "intent",
  "week",
];

/** The ways in that lead to them. A reader who is back, and one sent to sign in from the old reminders, never do. */
export type FirstStart = Exclude<FlowStart, "returning" | "reminders">;

/**
 * The steps in order, for one reader. `welcome` is a new visitor; `account` one who came to make an account (a phone's
 * browser at /signup); `level` one who has an account already and was never asked anything.
 */
export function firstSteps(o: { startAt: FirstStart; church: boolean; clergy: boolean; role: Role | null; country: string | null }): FirstStep[] {
  const head: Record<FirstStart, FirstStep[]> = {
    welcome: [...(o.church ? (["today"] as const) : []), "prayer", "finish", "account"],
    account: ["account"],
    level: [],
  };
  return [...head[o.startAt], "background", "church", ...(o.clergy ? (["role", ...clergySteps(o.role, o.country)] as const) : []), "intent", "week"];
}

/** Which of the three questions a step belongs to, for the line at the top; null outside them. */
export function questionOf(step: FirstStep): 1 | 2 | 3 | null {
  if (step === "background") return 1;
  if (step === "church" || step === "role" || isClergyStep(step)) return 2;
  return step === "intent" ? 3 : null;
}

/**
 * The step before, or null at the first. The finish is a moment and is not played again on the way back, and an account
 * that is made is not asked for a second time.
 */
export function stepBefore(steps: readonly FirstStep[], step: FirstStep, signedIn: boolean): FirstStep | null {
  for (let i = steps.indexOf(step) - 1; i >= 0; i--) {
    if (steps[i] !== "finish" && !(steps[i] === "account" && signedIn)) return steps[i];
  }
  return null;
}

/** The step's name among the counts. A priest's or deacon's own screens have none (./counting.ts). */
export function countedStep(step: FirstStep): CountStep | null {
  return isClergyStep(step) ? null : step;
}

// --- Where a reader stands --------------------------------------------------

/** `route` is the way they came in, so a sign-in that leaves the page is not a second reader; `seen` the screens counted. */
export type FirstMark = { at: FirstStep; from: FirstStart; route: CountRoute; seen: readonly FirstStep[] };

export function parseFirstMark(raw: string | null): FirstMark | null {
  if (!raw) return null;
  try {
    const m = JSON.parse(raw) as Partial<FirstMark>;
    const step = (v: unknown): v is FirstStep => STEPS.includes(v as FirstStep);
    if (!step(m.at) || !["welcome", "account", "level"].includes(m.from as string) || !(COUNT_ROUTES as readonly string[]).includes(m.route as string)) return null;
    return { at: m.at, from: m.from as FirstStart, route: m.route as CountRoute, seen: Array.isArray(m.seen) ? m.seen.filter(step) : [] };
  } catch {
    return null;
  }
}

export const readFirstMark = (): FirstMark | null => parseFirstMark(readFirstStepsMark());
export const writeFirstMark = (mark: FirstMark | null): void => writeFirstStepsMark(mark && JSON.stringify(mark));

/** All the way back to the front page: they stand on no step, and the screens they saw stay seen, so that coming in again is
 *  not a second reader to the count. */
export const leaveFirstSteps = (seen: readonly FirstStep[]): void => writeFirstStepsMark(JSON.stringify({ seen }));
export function parseSeen(raw: string | null): FirstStep[] {
  try {
    const { seen } = JSON.parse(raw ?? "{}") as { seen?: unknown };
    return Array.isArray(seen) ? seen.filter((v): v is FirstStep => STEPS.includes(v as FirstStep)) : [];
  } catch {
    return [];
  }
}
export const readSeen = (): FirstStep[] => parseSeen(readFirstStepsMark());

// --- Who meets them ---------------------------------------------------------

/**
 * Whether the reader about to be asked meets the first steps, or the welcome there was.
 *
 * `midway` says the device was found in the middle of something (state.ts, the resume stage). With no mark of the first
 * steps that something is the old welcome, and they finish it there. A device already in the first steps stays in them,
 * unless they are closed to everyone.
 */
export function meetsFirstSteps(startAt: FlowStart, midway: boolean, share: number = FIRST_STEPS_SHARE): startAt is FirstStart {
  if (!(share > 0) || startAt === "returning" || startAt === "reminders") return false;
  if (readFirstMark()) return true;
  if (midway || isOnboarded() || finishedEarlierVersion()) return false;
  // Testers mode shows what is new.
  if (isTesting()) return true;
  const seed = readSeed();
  // A device that keeps nothing could not be brought back to where it stood.
  return seed !== "" && fraction(seed, "first-steps") < share;
}
