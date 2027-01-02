import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

import {
  BADGE_ORDER,
  EARLY_READER_BEFORE,
  GRANTED_BADGES,
  STANDING_BADGES,
  deriveBadges,
  isEarlyReader,
  isGrantedBadge,
  parted,
  shownBadges,
  wholeBadges,
  type EarnedBadge,
} from "../badges";

// The latest migration to define the user_badges check is the one in force.
const SQL = ["20261005000000_community_three.sql", "20261002000000_community_social.sql", "20261001000000_profiles_badges.sql"]
  .map((f) => fs.readFileSync(path.join(process.cwd(), "supabase/migrations", f), "utf8"))
  .find((sql) => /badge in \(/.test(sql)) as string;

const base = { joinedAt: "2027-02-01T00:00:00Z", tier: null, verified: false, ambassador: false, granted: [] } as const;

describe("granted badges", () => {
  it("match the user_badges check constraint, word for word", () => {
    const m = /badge in \(([^)]*)\)/.exec(SQL);
    expect(m, "user_badges badge check").not.toBeNull();
    const sqlList = [...m![1].matchAll(/'([a-z_]+)'/g)].map((x) => x[1]);
    expect(sqlList).toEqual([...GRANTED_BADGES]);
  });

  it("are all in the profile order", () => {
    for (const b of GRANTED_BADGES) expect(BADGE_ORDER).toContain(b);
  });

  it("refuses anything else", () => {
    expect(isGrantedBadge("plus")).toBe(false);
    expect(isGrantedBadge("beta_tester")).toBe(true);
    // Clergy is a verification now (clergy_verifications), not a grant.
    expect(isGrantedBadge("clergy")).toBe(false);
  });
});

describe("deriveBadges", () => {
  it("gives a new reader nothing", () => {
    expect(deriveBadges({ ...base, granted: [] })).toEqual([]);
  });

  it("works out the automatic ones, in profile order", () => {
    const badges = deriveBadges({
      joinedAt: "2026-09-01T00:00:00Z",
      tier: "plus",
      verified: true,
      ambassador: true,
      granted: [
        { badge: "bug_hunter", granted_at: "2026-09-20T00:00:00Z" },
        { badge: "team", granted_at: "2026-08-01T00:00:00Z" },
      ],
    }).map((b) => b.id);
    expect(badges).toEqual(["team", "verified", "plus", "early_reader", "first_year", "bug_hunter", "ambassador"]);
  });

  it("adds what the reader earned, in its place in the row", () => {
    const ids = deriveBadges({
      ...base,
      granted: [{ badge: "clergy", granted_at: null }],
      earned: [
        { id: "lent", since: "2026-04-04" },
        { id: "psalter", since: "2026-05-01" },
      ],
    }).map((b) => b.id);
    expect(ids).toEqual(["clergy", "psalter", "lent"]);
  });

  it("derives Clergy from a verification, dated by the decision", () => {
    const ids = deriveBadges({ ...base, granted: [], clergy: { since: "2026-10-03T00:00:00Z" } });
    expect(ids).toEqual([{ id: "clergy", since: "2026-10-03T00:00:00Z" }]);
  });

  it("shows Pro in place of Plus, never both", () => {
    const ids = deriveBadges({ ...base, tier: "pro", granted: [] }).map((b) => b.id);
    expect(ids).toContain("pro");
    expect(ids).not.toContain("plus");
  });

  it("drops a grant the app does not know", () => {
    expect(deriveBadges({ ...base, granted: [{ badge: "admin", granted_at: null }] })).toEqual([]);
  });

  it("dates a granted badge from its grant and Early Reader from the account", () => {
    const [team, early] = deriveBadges({
      ...base,
      joinedAt: "2026-07-04T00:00:00Z",
      granted: [{ badge: "team", granted_at: "2026-08-01T00:00:00Z" }],
    });
    expect(team).toEqual({ id: "team", since: "2026-08-01T00:00:00Z" });
    expect(early).toEqual({ id: "early_reader", since: "2026-07-04T00:00:00Z" });
  });
});

describe("Early Reader", () => {
  it("is everyone who joined before the cut-off, and nobody after", () => {
    const cut = new Date(EARLY_READER_BEFORE).getTime();
    expect(isEarlyReader(new Date(cut - 1).toISOString())).toBe(true);
    expect(isEarlyReader(new Date(cut).toISOString())).toBe(false);
    expect(isEarlyReader(null)).toBe(false);
    expect(isEarlyReader("not a date")).toBe(false);
  });
});

describe("First Year", () => {
  it("is every account made in 2026, to the year's last hour anywhere on earth, and none made later", () => {
    const at = (joinedAt: string | null) => deriveBadges({ ...base, joinedAt, granted: [] }).some((b) => b.id === "first_year");
    for (const joined of ["2026-05-19T00:00:00Z", "2026-11-20T00:00:00Z", "2026-12-31T23:59:59-12:00"]) expect(at(joined), joined).toBe(true);
    for (const joined of ["2027-01-01T00:00:00-12:00", "2027-03-01T00:00:00Z", "not a date", null]) expect(at(joined), String(joined)).toBe(false);
  });

  it("names its year and no month", () => {
    expect(deriveBadges({ ...base, joinedAt: "2026-11-20T00:00:00Z", granted: [] })).toEqual([{ id: "first_year", since: null }]);
  });

  const ids = (badges: readonly { id: string }[] | undefined) => badges?.map((b) => b.id);
  const old = { id: "beta_tester", since: null } as const;

  it("travels beside the list an app of the store reads, and stands in its place in this one", () => {
    const held = deriveBadges({ ...base, joinedAt: "2026-07-04T00:00:00Z", granted: [{ badge: "beta_tester", granted_at: null }] });
    const { known, later } = parted(held);
    expect(ids(known)).toEqual(["early_reader", "beta_tester"]);
    expect(ids(later)).toEqual(["first_year"]);
    const whole = wholeBadges({ joinedAt: null, badges: known, laterBadges: later, allBadges: known, allLaterBadges: later });
    expect(ids(whole.badges)).toEqual(["early_reader", "first_year", "beta_tester"]);
    expect(ids(whole.allBadges)).toEqual(["early_reader", "first_year", "beta_tester"]);
  });

  it("stays off where its reader keeps it off, and is still there to be chosen again", () => {
    const whole = wholeBadges({ joinedAt: "2026-12-01T00:00:00Z", badges: [], laterBadges: [], allBadges: [], allLaterBadges: [{ id: "first_year", since: null }] });
    expect(ids(whole.badges)).toEqual([]);
    expect(ids(whole.allBadges)).toEqual(["first_year"]);
  });

  it("is worked out here where the website does not send it yet, from what that website says", () => {
    const from = (joinedAt: string | null, badges: EarnedBadge[]) => ids(wholeBadges({ joinedAt, badges }).badges);
    expect(from("2026-12-01T00:00:00Z", [old])).toEqual(["first_year", "beta_tester"]);
    // Kept to themselves when they joined: that they came early is still said.
    expect(from(null, [{ id: "early_reader", since: null }])).toEqual(["early_reader", "first_year"]);
    // Nothing is guessed: a private profile, or one of 2027.
    expect(from(null, [])).toEqual([]);
    expect(from("2027-02-01T00:00:00Z", [old])).toEqual(["beta_tester"]);
    // An answer that tells of no badges (one that only says a setting was kept) goes through as it came.
    const kept = { joinedAt: "2026-12-01T00:00:00Z" };
    expect(wholeBadges(kept)).toBe(kept);
  });
});

describe("shownBadges", () => {
  const all = deriveBadges({
    ...base,
    joinedAt: "2026-09-01T00:00:00Z",
    tier: "plus",
    verified: true,
    clergy: { since: null },
    granted: [{ badge: "beta_tester", granted_at: null }],
  });

  it("keeps a Plus reader's hidden badges off the profile", () => {
    expect(shownBadges(all, ["early_reader", "first_year", "beta_tester"], true).map((b) => b.id)).toEqual(["clergy", "verified", "plus"]);
  });

  it("never hides the standing badges", () => {
    const ids = shownBadges(all, [...STANDING_BADGES, "plus"], true).map((b) => b.id);
    for (const id of ["clergy", "verified"] as const) expect(ids).toContain(id);
    expect(ids).not.toContain("plus");
  });

  it("lets the choice lapse with the subscription", () => {
    expect(shownBadges(all, ["early_reader"], false)).toEqual(all);
  });
});
