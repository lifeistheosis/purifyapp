// What stands in the users' Vault (the update notes' N86), each as one thing that can be taken out and looked at: a badge, a
// book, a plan or a walk read to its end, a look kept for good or earned by reading. And, after what a reader has, what
// their own practice can still bring: those are faint, and say how they come (his yes of 2026-12-14, for the badges of a
// profile; the two looks earned by reading stand so in Settings).
//
// Never a zero, never how much is missing, no rank (docs/plans/update-notes/community/account/README.md, 6).
//
// Pure, for its test: useUsersVault.ts finds the parts, components/usersVault draws them.

import { BADGE_ORDER, EARNED_BADGES, type BadgeId, type EarnedBadge } from "@/lib/profile/badges";
import type { EarnedPalettes } from "@/lib/reader/earned";

export type Shelf = "badges" | "read" | "looks";

export type Thing = {
  /** One of a kind in the whole Vault. */
  key: string;
  shelf: Shelf;
  /** The day it came, where that is known: an ISO date. */
  day: string | null;
  /** Not theirs yet. */
  ahead?: true;
} & (
  | { kind: "badge"; badge: BadgeId }
  /** "<saint>/<work>", as the shelf of the Fathers' books knows it. */
  | { kind: "book"; book: string }
  | { kind: "plan"; plan: string }
  | { kind: "walk"; walk: string }
  | { kind: "look"; look: string }
);

/** What a reader pays for stands among their badges, and is never shown off as something new. */
const PAID: readonly BadgeId[] = ["plus", "pro"];
/** The run of days: who has the higher one has walked through the lower. A profile shows the highest alone. */
const RUNS = [
  ["streak_7", 7],
  ["streak_40", 40],
  ["streak_100", 100],
] as const satisfies readonly (readonly [BadgeId, number])[];
/** What can still come, the nearest first. */
const AHEAD: readonly BadgeId[] = ["streak_7", "first_share", "streak_40", "gospels", "psalter", "lent", "streak_100"];

export type Found = {
  badges: readonly EarnedBadge[];
  /** The longest run of days, in a row. */
  best: number;
  /** Books of the Fathers read to their end, the last one first, and the day each was last open. */
  books: readonly { book: string; day: string | null }[];
  plans: readonly { plan: string; day: string | null }[];
  walks: readonly { walk: string; day: string | null }[];
  /** The looks they keep for good (lib/reader/keepsakes.ts), with their day. */
  kept: readonly { look: string; day: string | null }[];
  earned: EarnedPalettes;
};

/** The newest first; what has no day keeps its place after them. */
const newestFirst = <T extends { day: string | null }>(list: readonly T[]): T[] =>
  [...list].sort((a, b) => (a.day === b.day ? 0 : a.day === null ? 1 : b.day === null ? -1 : a.day < b.day ? 1 : -1));

function badges(found: Pick<Found, "badges" | "best">): Thing[] {
  const day = new Map<BadgeId, string | null>();
  for (const b of found.badges) if (!day.has(b.id)) day.set(b.id, b.since ?? null);
  const highest = Math.max(found.best, ...RUNS.map(([id, days]) => (day.has(id) ? days : 0)));
  for (const [id, days] of RUNS) if (highest >= days && !day.has(id)) day.set(id, null);
  const held = BADGE_ORDER.filter((id) => day.has(id)).map((id): Thing => ({ key: `badge:${id}`, shelf: "badges", kind: "badge", badge: id, day: day.get(id) ?? null }));
  const ahead = AHEAD.filter((id) => !day.has(id)).map((id): Thing => ({ key: `badge:${id}`, shelf: "badges", kind: "badge", badge: id, day: null, ahead: true }));
  return [...newestFirst(held), ...ahead];
}

const read = ({ books, plans, walks }: Pick<Found, "books" | "plans" | "walks">): Thing[] =>
  newestFirst<Thing>([
    ...books.map(({ book, day }): Thing => ({ key: `book:${book}`, shelf: "read", kind: "book", book, day })),
    ...plans.map(({ plan, day }): Thing => ({ key: `plan:${plan}`, shelf: "read", kind: "plan", plan, day })),
    ...walks.map(({ walk, day }): Thing => ({ key: `walk:${walk}`, shelf: "read", kind: "walk", walk, day })),
  ]);

function looks({ kept, earned }: Pick<Found, "kept" | "earned">): Thing[] {
  const goals = (Object.keys(earned) as (keyof EarnedPalettes)[]).map((look): Thing => ({ key: `look:${look}`, shelf: "looks", kind: "look", look, day: null, ...(earned[look].earned ? {} : { ahead: true as const }) }));
  return [...newestFirst(kept.map(({ look, day }): Thing => ({ key: `look:${look}`, shelf: "looks", kind: "look", look, day }))), ...goals.filter((g) => !g.ahead), ...goals.filter((g) => g.ahead)];
}

/** Everything that stands in the Vault, shelf by shelf. */
export const things = (found: Found): Thing[] => [...badges(found), ...read(found), ...looks(found)];

export const heldOn = (all: readonly Thing[], shelf: Shelf): number => all.filter((t) => t.shelf === shelf && !t.ahead).length;

/**
 * What stands in the great arch as the Vault is opened: the newest thing they have; with no day known, the first; with
 * nothing yet, the nearest to come.
 */
export function newest(all: readonly Thing[]): Thing | null {
  const have = all.filter((t) => !t.ahead && !(t.kind === "badge" && PAID.includes(t.badge)));
  return newestFirst(have.filter((t) => t.day))[0] ?? have[0] ?? all.find((t) => !t.ahead) ?? all[0] ?? null;
}

/** The badges a reader's own practice brings are all named above, or the Vault would leave one out. */
export const AHEAD_HAS_ALL = EARNED_BADGES.every((id) => AHEAD.includes(id));
