import { describe, expect, it } from "vitest";

import type { GoalsData, GoalStep } from "@/lib/admin/milestones";
import { badgeRows, eraLine, floorNote, goalRows, goalsHead, nextHead, recordValue, story, type EraDef } from "@/lib/admin/strategy";
import { levelOne } from "@/lib/admin/level";
import { targetRows } from "@/lib/admin/strategy";
import { weeklyNetTargetCents } from "@/lib/strategy/targets";
import type { KindProgress } from "@/lib/release/updateMinimum";

// Strategy, as he said yes to it on 2026-12-09 (docs/plans/v2.0/admin-review.md, 15): each line the
// page says, from the goals' own numbers.

const step = (s: Partial<GoalStep> & Pick<GoalStep, "id" | "name" | "weeklyCents">): GoalStep => ({
  reachedOn: null,
  heldWeeks: 0,
  moreMembers: null,
  byPace: null,
  byFive: null,
  ...s,
});

const ERAS: EraDef[] = [
  { name: "The Beta", from: "2026-05-19", to: "2026-08-06" },
  { name: "1.0 to 1.9", from: "2026-08-06", to: "2026-12-04" },
  { name: "2.0", from: "2026-12-04", to: null },
  { name: "Era 4", opensAt: "bills" },
  { name: "Era 5", opensAt: "first" },
];

const data = (over: Partial<GoalsData> = {}): GoalsData =>
  ({
    today: "2026-12-09",
    weeklyCents: 6_100,
    steps: [
      step({ id: "bills", name: "Pays its own bills", weeklyCents: 7_000, moreMembers: 6, byPace: "2027-01-05" }),
      step({ id: "tenth", name: "A tenth of the way", weeklyCents: 22_000, moreMembers: 94, byPace: "2027-09-20" }),
      step({ id: "first", name: "The first mark", weeklyCents: 150_000, moreMembers: 847 }),
    ],
    badges: [
      { id: "first", name: "First member", how: "Your first paying member", earnedOn: "2026-11-11", tier: 1 },
      { id: "keeper", name: "Keeper", how: "Under 1% leaving four weeks running", earnedOn: null, tier: 4 },
      { id: "streak", name: "Hot streak", how: "Four weeks of growth in a row", earnedOn: "2026-12-08", tier: 3 },
    ],
    records: [],
    series: { days: ["2026-12-07", "2026-12-08", "2026-12-09"], weeklyCents: [5_900, 6_000, 6_100], paying: [34, 35, 36] },
    ...over,
  }) as GoalsData;

describe("Strategy", () => {
  it("lights the era it is in, the lived ones with their months, the ones ahead waiting on their goal", () => {
    const { eras, head } = eraLine(ERAS, data().steps, "2026-12-09");
    expect(eras.map((e) => [e.name, e.when, e.state])).toEqual([
      ["The Beta", "May to Aug", "lived"],
      ["1.0 to 1.9", "Aug to Dec", "lived"],
      ["2.0", "Now", "now"],
      ["Era 4", "Ahead", "ahead"],
      ["Era 5", "Ahead", "ahead"],
    ]);
    expect(head).toBe("Era 3 of 5 · 2.0 · since Dec 4");
  });

  it("opens the next era on the day its goal is reached, and closes the one before it", () => {
    const steps = data().steps.map((s) => (s.id === "bills" ? { ...s, reachedOn: "2027-01-05" } : s));
    const { eras, head } = eraLine(ERAS, steps, "2027-02-01");
    expect(eras[2]).toEqual({ name: "2.0", when: "Dec to Jan", state: "lived" });
    expect(eras[3]).toEqual({ name: "Era 4", when: "Now", state: "now" });
    expect(head).toBe("Era 4 of 5 · Era 4 · since Jan 5");
  });

  it("lists each goal once, plainly: amount, members to go, the day at this pace, the era it opens", () => {
    const rows = goalRows(data(), ERAS);
    expect(rows.map((r) => [r.name, r.amount, r.note, r.pct, r.next])).toEqual([
      ["Pays its own bills", "$70", "6 more members · by Jan 5 · opens era 4", 87, true],
      ["A tenth of the way", "$220", "94 more members · by Sep 2027", 28, false],
      ["The first mark", "$1,500", "847 more members · opens era 5", 4, false],
    ]);
    expect(goalsHead(data())).toBe("$61 a week now · 0 of 3 reached");
  });

  it("says a goal reached with its day, and one the number stands over by the weeks it has held", () => {
    const d = data({
      weeklyCents: 7_500,
      steps: [step({ id: "bills", name: "Pays its own bills", weeklyCents: 7_000, heldWeeks: 2, byPace: "2026-12-21" }), step({ id: "tenth", name: "A tenth of the way", weeklyCents: 22_000, reachedOn: "2026-12-01" })],
    });
    const [held, reached] = goalRows(d, ERAS);
    expect(held.note).toBe("Held 2 of 4 weeks · reached Dec 21 if it holds · opens era 4");
    expect(reached.note).toBe("Reached Dec 1");
    expect(reached.pct).toBe(100);
  });

  it("draws the story from the kept days, the targets dashed from the day they were set", () => {
    const s = story(data())!;
    expect(s.labels).toEqual(["Dec 7", "Dec 8", "Dec 9"]);
    expect(s.income).toEqual([59, 60, 61]);
    expect(s.paying).toEqual([34, 35, 36]);
    expect(s.since).toBe("Dec 7");
    // Before Dec 11 the plan is where he stood: the dashed line is the counted one.
    expect(s.incomeTarget).toEqual(s.income);
    expect(s.payingTarget).toEqual(s.paying);
    const later = story(data({ series: { days: ["2026-12-10", "2026-12-11", "2027-01-31"], weeklyCents: [6_000, 6_100, 6_500], paying: [24, 25, 28] } }))!;
    expect(later.incomeTarget[0]).toBe(60);
    // From Dec 11 the dashed line leaves where the counted one stood, then meets each checkpoint.
    expect(later.incomeTarget[1]).toBe(61);
    expect(later.incomeTarget[2]).toBeCloseTo((weeklyNetTargetCents("2027-01-31") as number) / 100, 2);
    expect(later.payingTarget).toEqual([24, 25, 31]);
    expect(story(data({ series: { days: ["2026-12-09"], weeklyCents: [6_100], paying: [36] } }))).toBeNull();
  });

  it("sets this month's figures against the checkpoint ahead", () => {
    const level = levelOne({ netPlusCents: 21_700, costsCents: 34_700, costsFrom: "lines", paid: 25, trials: 2, cancelling: 4, newWeek: 135, newPrevWeek: 89, new30: 579, mrrCents: 25_500 });
    const t = targetRows(level, "2026-12-12")!;
    expect(t.head).toBe("By Jan 31 · 50 days left");
    expect(t.rows.map((r) => [r.label, r.now, r.target, r.pct, r.within])).toEqual([
      ["Paying members", "25", "31", 81, null],
      ["MRR", "$255", "$315", 81, null],
      ["New accounts in 30 days", "579", "640", 90, null],
      ["Members set to end", "16%", "14% or less", null, false],
    ]);
    expect(targetRows(level, "2027-02-10")!.head).toBe("By Feb 28 · 18 days left · pays its own bills");
    expect(targetRows(level, "2027-06-01")).toBeNull();
  });

  it("lists badges earned first, newest first, then the rest with what earns them", () => {
    expect(badgeRows(data()).map((b) => [b.name, b.on])).toEqual([
      ["Hot streak", "Dec 8"],
      ["First member", "Nov 11"],
      ["Keeper", null],
    ]);
    expect(recordValue({ name: "Best week", value: 6_100, unit: "money", on: "2026-12-08", isNew: false })).toBe("$61 a week");
    expect(recordValue({ name: "Longest streak", value: 1, unit: "weeks", on: null, isNew: false })).toBe("1 week");
  });

  it("counts the next update against its minimum, and its drop day down", () => {
    const p: KindProgress = { kind: "saints", label: "New saints", added: 4, min: 10, aim: 20, met: false };
    expect(floorNote(p)).toBe("6 more to the minimum · aim 20");
    expect(floorNote({ ...p, added: 12, met: true })).toBe("The minimum is met · aim 20");
    expect(floorNote({ kind: "chants", label: "New chants", added: 2, min: 2, aim: null, met: true })).toBe("The minimum is met");
    const next = { shipped: "2.0", version: "2.1", day: null, progress: [p], items: [] };
    expect(nextHead(next, "2026-12-09")).toBe("2.1 · drop day not set");
    expect(nextHead({ ...next, day: "2026-12-21" }, "2026-12-09")).toBe("2.1 · in 12 days · Dec 21");
    expect(nextHead({ ...next, day: "2026-12-09" }, "2026-12-09")).toBe("2.1 · today · Dec 9");
  });
});
