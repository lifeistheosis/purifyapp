// The badges a reader can hold, after Discord's profile badges.
//
// Three kinds:
//   DERIVED  worked out from tables that already exist, never stored:
//            Plus and Pro (live subscription dates), Verified (the blue
//            check), Clergy (a verified row in clergy_verifications, which
//            the team decides from the console, 20261005), Early Reader and
//            First Year (account age), Ambassador (an active row in
//            ambassadors).
//   GRANTED  given by the team from the admin panel and kept in
//            user_badges (20261001000000_profiles_badges.sql). Clergy was one
//            until 20261005 moved it to its own verification. The list here
//            and the table's check constraint must match; badges.test.ts
//            holds them together.
//   EARNED   reached by the reader's own practice, read from what Purify
//            already records (lib/profile/earned.ts): the Psalter and the Four
//            Gospels read through, the forty days of Great Lent kept, a first
//            line shared from Scripture or the Fathers, and a streak of 7, 40
//            or 100 days in a row (lib/streak, 20261006), the highest only.
//
// Pure: the profile API and the tests apply the same rule.

export type BadgeId =
  | "team"
  | "moderator"
  | "clergy"
  | "verified"
  | "pro"
  | "plus"
  | "early_reader"
  | "first_year"
  | "psalter"
  | "gospels"
  | "lent"
  | "first_share"
  | "streak_7"
  | "streak_40"
  | "streak_100"
  | "beta_tester"
  | "bug_hunter"
  | "ambassador"
  | "translator"
  | "contributor";

/** Badges the team grants by hand, in the database's own spelling and order. */
export const GRANTED_BADGES = [
  "team",
  "moderator",
  "beta_tester",
  "bug_hunter",
  "translator",
  "contributor",
] as const;
export type GrantedBadge = (typeof GRANTED_BADGES)[number];

/** Badges reached by the reader's own practice. */
export const EARNED_BADGES = ["psalter", "gospels", "lent", "first_share", "streak_7", "streak_40", "streak_100"] as const;
export type EarnedBadgeId = (typeof EARNED_BADGES)[number];

/** The runs of days, the longest first. Who holds one has held each after it, and a profile is sent the longest alone. */
const RUNS: readonly BadgeId[] = ["streak_100", "streak_40", "streak_7"];

/** What practice can still earn a reader who holds these, those they keep off their profile among them. */
export function stillToEarn(held: readonly BadgeId[]): EarnedBadgeId[] {
  const run = RUNS.findIndex((id) => held.includes(id));
  return EARNED_BADGES.filter((id) => !held.includes(id) && (run < 0 || !RUNS.includes(id, run)));
}

export function isGrantedBadge(v: unknown): v is GrantedBadge {
  return typeof v === "string" && (GRANTED_BADGES as readonly string[]).includes(v);
}

export function isEarnedBadge(v: unknown): v is EarnedBadgeId {
  return typeof v === "string" && (EARNED_BADGES as readonly string[]).includes(v);
}

/**
 * Badges that stand for trust rather than taste, and so stay on show when a
 * reader makes their profile private: who is on the team, who moderates,
 * who is clergy, who is verified.
 */
export const STANDING_BADGES: readonly BadgeId[] = ["team", "moderator", "clergy", "verified"];

/**
 * Accounts made before this instant hold Early Reader for good. The profile
 * system shipped on 2026-10-01; everyone already here, and everyone who joins
 * in its first month, was early.
 */
export const EARLY_READER_BEFORE = "2026-11-01T00:00:00Z";

/**
 * Accounts made before this instant were made in 2026, Purify's first year, and hold First Year for good (docs/plans/
 * update-notes/asks.md, `recap-year`). Noon by Greenwich: until then it was still December 31 somewhere, and nobody who
 * came on the year's last evening is told they came too late.
 */
export const FIRST_YEAR_BEFORE = "2027-01-01T12:00:00Z";

/**
 * Badges the store's apps of 1.9 and 2.0 have no drawing and no name for: in a list they read they would stand as an empty
 * medal. So the website sends them beside the list (PublicProfile.laterBadges), and the app puts them into their place.
 */
export const LATER_BADGES: readonly BadgeId[] = ["first_year"];

/** The row order on a profile: the team's marks first, then support, then practice, then history. */
export const BADGE_ORDER: readonly BadgeId[] = [
  "team",
  "moderator",
  "clergy",
  "verified",
  "pro",
  "plus",
  "psalter",
  "gospels",
  "lent",
  "first_share",
  "streak_100",
  "streak_40",
  "streak_7",
  "early_reader",
  "first_year",
  "beta_tester",
  "bug_hunter",
  "ambassador",
  "translator",
  "contributor",
];

export type EarnedBadge = {
  id: BadgeId;
  /** When it was earned, where that is known (an ISO date), else null. */
  since: string | null;
};

export type BadgeInputs = {
  joinedAt: string | null;
  /** The subscription the reader shows: "pro" covers Plus, so only one appears. */
  tier: "plus" | "pro" | null;
  verified: boolean;
  /** Verified clergy (clergy_verifications), and since when. */
  clergy?: { since: string | null } | null;
  ambassador: boolean;
  granted: { badge: string; granted_at: string | null }[];
  /** Reached by practice (lib/profile/earned.ts). */
  earned?: { id: EarnedBadgeId; since: string | null }[];
};

function madeBefore(joinedAt: string | null, instant: string): boolean {
  if (!joinedAt) return false;
  const at = new Date(joinedAt).getTime();
  return Number.isFinite(at) && at < new Date(instant).getTime();
}
export const isEarlyReader = (joinedAt: string | null): boolean => madeBefore(joinedAt, EARLY_READER_BEFORE);
export const isFirstYear = (joinedAt: string | null): boolean => madeBefore(joinedAt, FIRST_YEAR_BEFORE);

/** Badges in the profile's order, each at most once. */
const inOrder = (badges: readonly EarnedBadge[]): EarnedBadge[] => BADGE_ORDER.flatMap((id) => badges.find((b) => b.id === id) ?? []);

/** What a profile sends: the list every app knows, and beside it what only the newer ones draw. */
export function parted(badges: readonly EarnedBadge[]): { known: EarnedBadge[]; later: EarnedBadge[] } {
  return { known: badges.filter((b) => !LATER_BADGES.includes(b.id)), later: badges.filter((b) => LATER_BADGES.includes(b.id)) };
}

type Sent = { joinedAt: string | null; badges?: EarnedBadge[]; laterBadges?: EarnedBadge[]; allBadges?: EarnedBadge[]; allLaterBadges?: EarnedBadge[] };

/**
 * A profile as it came, with every badge in its place. A website from before they are sent apart says at least when the
 * account was made, or, where the reader keeps that to themselves, that they came early. An answer that tells of no badges
 * at all is left as it is.
 */
export function wholeBadges<P extends Sent>(p: P): P {
  if (!p.badges) return p;
  const inFirstYear = isFirstYear(p.joinedAt) || p.badges.some((b) => b.id === "early_reader");
  const later: EarnedBadge[] = p.laterBadges ?? (inFirstYear ? [{ id: "first_year", since: null }] : []);
  const all = p.allBadges ? { allBadges: inOrder([...p.allBadges, ...(p.allLaterBadges ?? later)]) } : null;
  return { ...p, badges: inOrder([...p.badges, ...later]), ...all };
}

/** Every badge a reader holds, in profile order, each at most once. */
export function deriveBadges(input: BadgeInputs): EarnedBadge[] {
  const held = new Map<BadgeId, string | null>();
  for (const g of input.granted) {
    if (isGrantedBadge(g.badge)) held.set(g.badge, g.granted_at ?? null);
    // A Clergy badge from before 20261005 still counts until the move runs.
    else if (g.badge === "clergy") held.set("clergy", g.granted_at ?? null);
  }
  for (const e of input.earned ?? []) {
    if (isEarnedBadge(e.id)) held.set(e.id, e.since ?? null);
  }
  if (input.verified) held.set("verified", null);
  if (input.clergy) held.set("clergy", input.clergy.since ?? null);
  if (input.tier === "pro") held.set("pro", null);
  else if (input.tier === "plus") held.set("plus", null);
  if (isEarlyReader(input.joinedAt)) held.set("early_reader", input.joinedAt);
  // Its year is its name: no month beside it.
  if (isFirstYear(input.joinedAt)) held.set("first_year", null);
  if (input.ambassador) held.set("ambassador", null);
  return BADGE_ORDER.filter((id) => held.has(id)).map((id) => ({ id, since: held.get(id) ?? null }));
}

export function isBadgeId(v: unknown): v is BadgeId {
  return typeof v === "string" && (BADGE_ORDER as readonly string[]).includes(v);
}

/**
 * The badges a profile shows: all of them, less the ones a Plus reader chose
 * to keep off it. The standing badges (team, moderator, clergy, verified)
 * cannot be hidden, because they are how others know who they are talking to,
 * and the choice lapses with the subscription, like every Plus cosmetic.
 */
export function shownBadges(badges: EarnedBadge[], hidden: readonly string[] | null | undefined, subscribed: boolean): EarnedBadge[] {
  if (!subscribed || !hidden || hidden.length === 0) return badges;
  return badges.filter((b) => STANDING_BADGES.includes(b.id) || !hidden.includes(b.id));
}
