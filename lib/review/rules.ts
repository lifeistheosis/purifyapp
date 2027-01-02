// When the store's own window, "Enjoying Purify?" with its five stars, may be asked for (2.1, N73).
//
// The window is the store's: Purify only says that now would be a good moment, and the store decides whether it shows.
// What both stores ask of an app is kept here (docs/plans/update-notes/fixes/README.md, "The store's own rating window"):
//
//   - never on a first visit, nor in the first week, and only to a reader who has come on several days;
//   - at a natural end, never in the middle of something, and never as the answer to a tap;
//   - rarely: Apple shows it three times in a year at the most, and Google asks that it is not asked for often;
//   - nothing before it: no "do you like Purify?", no reward, and nobody is left out for what they might say.
//
// And Ven's two: never in prayer or in reading, and never twice in one version.
//
// Pure, so it is tested with plain values. What it reads is kept on the phone alone (./store.ts).

/** What the phone remembers, and nothing else: no account, no answer. Apple and Google do not say whether a star was given. */
export type ReviewMemory = {
  /** The first day Purify was open with this in it, and the last one counted (yyyy-mm-dd, the reader's own day). */
  first: string;
  last: string;
  /** How many different days it was open. */
  days: number;
  /** The version it was last asked in, and the day. */
  version?: string;
  asked?: string;
};

/** A week from the first day, and on four days at the least. */
export const FIRST_WEEK = 7;
export const DAYS_OPEN = 4;
/** Between one asking and the next: three in a year at the most. */
export const DAYS_APART = 122;

const dayNumber = (day: string): number => {
  const [y, m, d] = day.split("-").map(Number);
  return Math.floor(Date.UTC(y, (m || 1) - 1, d || 1) / 86_400_000);
};

/** One more day that Purify is open. The same day again changes nothing, nor does a clock that was set back. */
export function openedOn(was: ReviewMemory | null, today: string): ReviewMemory {
  if (!was) return { first: today, last: today, days: 1 };
  if (dayNumber(today) <= dayNumber(was.last)) return was;
  return { ...was, last: today, days: was.days + 1 };
}

/** Whether this reader may be asked today, in this version. */
export function mayAsk(was: ReviewMemory | null, today: string, version: string): boolean {
  if (!was || was.days < DAYS_OPEN) return false;
  if (dayNumber(today) - dayNumber(was.first) < FIRST_WEEK) return false;
  if (was.version === version) return false;
  return !was.asked || dayNumber(today) - dayNumber(was.asked) >= DAYS_APART;
}

/** The pages it may come on: the tabs where a reader looks around. Not the Bible's, which is a page of reading. */
const CALM = new Set(["/", "/discover", "/prayers", "/account"]);

export function calmPage(pathname: string): boolean {
  return CALM.has(pathname.replace(/\/+$/, "") || "/");
}

/** The reader has done nothing for this long, so it is no answer to a tap. */
export const STILL_MS = 4_000;
/** A moment that found no calm page is let go after this. */
export const MOMENT_MS = 30 * 60_000;
