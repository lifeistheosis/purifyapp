import boardJson from "@/data/changelog/board.json";

import { heraldDay } from "./opens";

/**
 * The board message: Purify's announcement in the bell (at the top of /whats-new
 * until 2026-11-29, where it said again what the release says).
 *
 * This used to be hand-written prose living inside the page component, and it
 * was only rewritten when a large patch shipped. That meant it went stale
 * between big releases: it was still introducing Beta 1.7 and the history
 * timeline while the app had moved on to Beta 2.5, eight releases later.
 *
 * From 2026-07-26 it is a WEEKLY message instead, kept as data so writing one
 * is editing a JSON file rather than editing a page. Patch notes are unchanged
 * and still live in `data/changelog/patches.json`: notes say what shipped, the
 * board says how the week went. The two are deliberately different jobs.
 *
 * Add a new entry to the TOP of `data/changelog/board.json` each week. The
 * newest by date wins, so an out-of-order entry cannot quietly take over.
 *
 * Pure data, no fs, so it works in the static export the Android app bundles.
 */

export type BoardMessage = {
  /** ISO week label, e.g. "2026-W31". Human bookkeeping, not used for sorting. */
  week: string;
  /** YYYY-MM-DD. This is what sorts. */
  date: string;
  eyebrow: string;
  headline: string;
  /** One string per paragraph. */
  body: string[];
};

export const BOARD_MESSAGES: BoardMessage[] = (boardJson as BoardMessage[])
  .slice()
  .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

/**
 * Whether a message's own day has come, by the clock the rest of the Herald opens by (./opens.ts). The website takes a
 * version days before it is told, and the apps from before 2.0 ask the website for the newest message: without this
 * their readers were told "2.1 is here" from the day the website took it.
 */
export const boardIsDue = (m: { date: string }, now?: number): boolean => m.date <= heraldDay(now);

/** The message to show: the newest by date whose day has come; undefined when there is none. */
export function currentBoardMessage(now?: number): BoardMessage | undefined {
  return BOARD_MESSAGES.find((m) => boardIsDue(m, now));
}

/** How many days old the current message is, for staleness checks in tests. */
export function boardMessageAgeDays(now: Date = new Date()): number | null {
  const m = currentBoardMessage(now.getTime());
  if (!m) return null;
  const then = Date.parse(`${m.date}T00:00:00Z`);
  if (Number.isNaN(then)) return null;
  return Math.floor((now.getTime() - then) / 86_400_000);
}

/**
 * The message a reader sees: the newer, by date, of the newest published in
 * the board_messages table and the newest in this file. A release writes its
 * message here (scripts/release.mjs board; the test that holds it within
 * STALE_DAYS of the release's note is lib/whatsNew/__tests__/board.test.ts)
 * and the store builds carry it, while the table is edited by hand. So a
 * release's message is live on the release's day, whether or not
 * the table was given it (his word, 2026-11-29: "whenever a new update comes
 * out ensure it automatically update this too ... (crucial rule)"; the table
 * still said 1.7 three weeks after 1.9 shipped). On the same date the table's
 * wins: that is a hand edit of the release's own message.
 */
export function newerBoard<T extends { date: string }>(
  table: T | null | undefined,
  file: T | null | undefined,
): { message: T | null; from: "table" | "file" | null } {
  if (table && (!file || table.date >= file.date)) return { message: table, from: "table" };
  if (file) return { message: file, from: "file" };
  return { message: null, from: null };
}
