// What the phone remembers about the store's rating window (./rules.ts), and the moment that is waiting for one.

import { todayKey } from "@/lib/rhythm/dayKey";
import { CURRENT_VERSION } from "@/lib/whatsNew/version";

import { MOMENT_MS, mayAsk, openedOn, type ReviewMemory } from "./rules";

export const REVIEW_KEY = "purify:review";

function read(): ReviewMemory | null {
  try {
    const was = JSON.parse(window.localStorage.getItem(REVIEW_KEY) ?? "null") as ReviewMemory | null;
    return was && typeof was.first === "string" && typeof was.last === "string" && typeof was.days === "number" ? was : null;
  } catch {
    return null;
  }
}

/** Whether it was kept. A phone that cannot keep it is never asked: it would be asked again and again. */
function write(next: ReviewMemory): boolean {
  try {
    window.localStorage.setItem(REVIEW_KEY, JSON.stringify(next));
    return true;
  } catch {
    return false;
  }
}

/** Purify is open today. */
export function noteOpened(today: string = todayKey()): void {
  const was = read();
  const next = openedOn(was, today);
  if (next !== was) write(next);
}

export function mayAskNow(today: string = todayKey(), version: string = CURRENT_VERSION): boolean {
  return mayAsk(read(), today, version);
}

/** Kept before the store is asked, so nothing that goes wrong there asks a second time. */
export function noteAsked(today: string = todayKey(), version: string = CURRENT_VERSION): boolean {
  const was = read();
  return was !== null && write({ ...was, version, asked: today });
}

/** What was just finished: a plan, a week of days kept, a whole rope. */
export type ReviewMoment = "plan" | "week" | "rope";

let waiting: { moment: ReviewMoment; at: number } | null = null;
const listeners = new Set<() => void>();
const say = () => listeners.forEach((l) => l());

/** Something was finished. Nothing is shown here: the reader is still in it. A calm page afterwards may ask (ReviewHost). */
export function finishedSomething(moment: ReviewMoment): void {
  waiting = { moment, at: Date.now() };
  say();
}

/** The moment that waits, or null once it is too long ago. */
export function momentWaiting(now: number = Date.now()): ReviewMoment | null {
  return waiting && now - waiting.at < MOMENT_MS ? waiting.moment : null;
}

export function letMomentGo(): void {
  if (!waiting) return;
  waiting = null;
  say();
}

export function subscribeMoment(listener: () => void): () => void {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}
