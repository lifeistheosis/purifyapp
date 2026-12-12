import { describe, expect, it } from "vitest";

import { BASELINE, membersTarget, nextCheckpoint, TARGETS, weeklyNetTargetCents } from "@/lib/strategy/targets";

// His realistic targets (his yes of 2026-12-12; docs/plans/v2.1/keep-and-convert.md).

describe("the realistic targets", () => {
  it("are the plan he said yes to, from where he stood on Dec 11", () => {
    expect(BASELINE).toMatchObject({ by: "2026-12-11", members: 25, mrrCents: 25_500 });
    expect(TARGETS.map((t) => [t.by.slice(0, 7), t.members, t.mrrCents / 100, t.newAccounts, t.setToEndPct])).toEqual([
      ["2027-01", 31, 315, 640, 14],
      ["2027-02", 40, 410, 700, 10],
      ["2027-03", 46, 470, 770, 10],
      ["2027-04", 53, 540, 850, 9],
      ["2027-05", 60, 610, 930, 8],
    ]);
  });

  it("pays its own bills in February: 40 members' MRR after the stores' share covers the monthly costs", () => {
    const feb = TARGETS[1];
    expect(feb.note).toBe("Pays its own bills");
    expect(Math.round((feb.mrrCents * 0.85) / 100)).toBeGreaterThanOrEqual(347);
  });

  it("runs a straight line between checkpoints, and nothing outside them", () => {
    expect(membersTarget("2026-12-11")).toBe(25);
    expect(membersTarget("2027-01-31")).toBe(31);
    expect(membersTarget("2026-12-10")).toBeNull();
    expect(membersTarget("2027-06-01")).toBeNull();
    expect(weeklyNetTargetCents("2027-02-28")).toBe(Math.round(((41_000 * 12) / 52) * 0.85));
    expect(nextCheckpoint("2027-01-31")?.by).toBe("2027-01-31");
    expect(nextCheckpoint("2027-02-01")?.by).toBe("2027-02-28");
  });
});
