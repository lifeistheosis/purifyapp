import { describe, expect, it } from "vitest";

import { addDays, createTrafficSeries, daysFrom, lastFinalDay, missingRuns, type DayPoint } from "../trafficSeries";

/**
 * Traffic's days, counted once (lib/admin/trafficSeries.ts). The fake read
 * stands in for analytics_daily_buckets: it answers every day it is asked
 * for, its figures made from the date, and counts what it was asked.
 */
function fakeRead() {
  const calls: { since: string; days: number }[] = [];
  let failNext = false;
  const read = async (sinceIso: string, days: number): Promise<DayPoint[]> => {
    calls.push({ since: sinceIso.slice(0, 10), days });
    if (failNext) {
      failNext = false;
      throw new Error("aggregation failed");
    }
    const out: DayPoint[] = [];
    for (let i = 0; i < days; i++) {
      const date = addDays(sinceIso.slice(0, 10), i);
      const n = Number(date.slice(8, 10));
      out.push({ date, visitors: n * 10, views: n * 50, signups: n });
    }
    return out;
  };
  return { read, calls, failOnce: () => (failNext = true) };
}

const at = (iso: string) => Date.parse(iso);

describe("the day rules", () => {
  it("keeps a day once a quarter of an hour has passed since it ended", () => {
    expect(lastFinalDay(at("2026-11-04T00:10:00Z"))).toBe("2026-11-02");
    expect(lastFinalDay(at("2026-11-04T00:20:00Z"))).toBe("2026-11-03");
    expect(lastFinalDay(at("2026-11-04T15:00:00Z"))).toBe("2026-11-03");
  });
  it("finds the runs of days not yet held", () => {
    const held = new Set(["2026-11-02", "2026-11-03"]);
    expect(missingRuns((d) => held.has(d), "2026-10-31", "2026-11-05")).toEqual([
      { from: "2026-10-31", days: 2 },
      { from: "2026-11-04", days: 2 },
    ]);
    expect(missingRuns(() => true, "2026-10-31", "2026-11-05")).toEqual([]);
    expect(missingRuns(() => false, "2026-11-05", "2026-11-04")).toEqual([]);
    expect(daysFrom("2026-10-31", "2026-11-05")).toBe(6);
  });
});

describe("createTrafficSeries", () => {
  it("counts the window once, then only today, and gives the same figures", async () => {
    const f = fakeRead();
    let now = at("2026-11-04T15:00:00Z");
    const s = createTrafficSeries(f.read, () => now);

    const one = await s.series(120, "now");
    expect(one.points).toHaveLength(120);
    expect(one.points[0].date).toBe("2026-07-08");
    expect(one.through).toBe("2026-11-04");
    expect(one.points.at(-1)).toEqual({ date: "2026-11-04", visitors: 40, views: 200, signups: 4 });
    expect(f.calls).toEqual([
      { since: "2026-07-08", days: 119 },
      { since: "2026-11-04", days: 1 },
    ]);

    // Another panel asks within half a minute: nothing is counted.
    now += 10_000;
    const two = await s.series(90, "now");
    expect(two.points).toHaveLength(90);
    expect(two.counted).toBe(0);
    expect(f.calls).toHaveLength(2);

    // Later the same day: today alone.
    now += 60_000;
    await s.series(120, "now");
    expect(f.calls.slice(2)).toEqual([{ since: "2026-11-04", days: 1 }]);
  });

  it("keeps yesterday once it is over, and counts only the new day", async () => {
    const f = fakeRead();
    let now = at("2026-11-04T15:00:00Z");
    const s = createTrafficSeries(f.read, () => now);
    await s.series(30, "now");
    f.calls.length = 0;

    // Just after midnight the day before is still running for a quarter hour.
    now = at("2026-11-05T00:05:00Z");
    await s.series(30, "now");
    expect(f.calls).toEqual([{ since: "2026-11-04", days: 2 }]);

    f.calls.length = 0;
    now = at("2026-11-05T00:20:00Z");
    const after = await s.series(30, "now");
    expect(f.calls).toEqual([
      { since: "2026-11-04", days: 1 },
      { since: "2026-11-05", days: 1 },
    ]);
    expect(after.points.at(-1)?.date).toBe("2026-11-05");
    expect(after.points.at(-2)).toEqual({ date: "2026-11-04", visitors: 40, views: 200, signups: 4 });
  });

  it("ends on last night for Last night, and counts nothing still running", async () => {
    const f = fakeRead();
    const s = createTrafficSeries(f.read, () => at("2026-11-04T15:00:00Z"));
    const r = await s.series(7, "complete");
    expect(r.through).toBe("2026-11-03");
    expect(r.points.map((p) => p.date)).toEqual([
      "2026-10-28",
      "2026-10-29",
      "2026-10-30",
      "2026-10-31",
      "2026-11-01",
      "2026-11-02",
      "2026-11-03",
    ]);
    expect(f.calls).toEqual([{ since: "2026-10-28", days: 7 }]);
  });

  it("shares one count between panels that ask at the same moment", async () => {
    const f = fakeRead();
    const s = createTrafficSeries(f.read, () => at("2026-11-04T15:00:00Z"));
    await Promise.all([s.series(120, "now"), s.series(120, "now"), s.series(120, "now")]);
    expect(f.calls).toHaveLength(2);
  });

  it("keeps nothing from a failed count, so the next open asks again", async () => {
    const f = fakeRead();
    const s = createTrafficSeries(f.read, () => at("2026-11-04T15:00:00Z"));
    f.failOnce();
    await expect(s.series(14, "complete")).rejects.toThrow("aggregation failed");
    expect(s.keptDays()).toBe(0);
    const r = await s.series(14, "complete");
    expect(r.points).toHaveLength(14);
    expect(f.calls).toHaveLength(2);
  });
});

// Supabase's Disk IO warning, 2026-11-29, and the owner's "let's fix it": Goals, the goal email
// and the digest read their windows from the same memory (lib/admin/dayCounts.server.ts).
describe("a window of whole days (range)", () => {
  it("counts the days that are over once, and a window ending yesterday asks nothing after", async () => {
    const f = fakeRead();
    let now = at("2026-11-29T15:00:00Z");
    const s = createTrafficSeries(f.read, () => now);

    // Goals: 100 days through yesterday. One count, nothing for today.
    const goals = await s.range("2026-08-21", 100);
    expect(goals.through).toBe("2026-11-28");
    expect(goals.points).toHaveLength(100);
    expect(goals.points[0].date).toBe("2026-08-21");
    expect(goals.points.at(-1)).toEqual({ date: "2026-11-28", visitors: 280, views: 1400, signups: 28 });
    expect(f.calls).toEqual([{ since: "2026-08-21", days: 100 }]);

    // Ten minutes later, and an hour later: the same window, nothing counted.
    now += 10 * 60_000;
    expect((await s.range("2026-08-21", 100)).counted).toBe(0);
    now += 60 * 60_000;
    expect((await s.range("2026-08-21", 100)).counted).toBe(0);
    // The digest's 28 days lie inside it: nothing counted either.
    const digest = await s.range("2026-11-01", 28);
    expect(digest.counted).toBe(0);
    expect(digest.points.map((p) => p.date)).toEqual(Array.from({ length: 28 }, (_, i) => addDays("2026-11-01", i)));
    expect(f.calls).toHaveLength(1);
  });

  it("shares its days with Traffic's windows, both ways", async () => {
    const f = fakeRead();
    const now = at("2026-11-29T15:00:00Z");
    const s = createTrafficSeries(f.read, () => now);
    await s.series(30, "now");
    expect(f.calls).toEqual([
      { since: "2026-10-31", days: 29 },
      { since: "2026-11-29", days: 1 },
    ]);
    // Goals after Traffic: only the days Traffic did not hold.
    await s.range("2026-10-01", 59);
    expect(f.calls.slice(2)).toEqual([{ since: "2026-10-01", days: 30 }]);
    // Traffic after Goals, within half a minute: nothing.
    expect((await s.series(30, "now")).counted).toBe(0);
  });

  it("reads today fresh, and a day not begun as zero without asking", async () => {
    const f = fakeRead();
    const now = at("2026-11-29T15:00:00Z");
    const s = createTrafficSeries(f.read, () => now);
    const w = await s.range("2026-11-27", 5);
    expect(w.through).toBe("2026-12-01");
    expect(f.calls).toEqual([
      { since: "2026-11-27", days: 2 },
      { since: "2026-11-29", days: 1 },
    ]);
    expect(w.points.slice(3)).toEqual([
      { date: "2026-11-30", visitors: 0, views: 0, signups: 0 },
      { date: "2026-12-01", visitors: 0, views: 0, signups: 0 },
    ]);
    expect(await s.range("2026-12-05", 2)).toEqual({
      points: [
        { date: "2026-12-05", visitors: 0, views: 0, signups: 0 },
        { date: "2026-12-06", visitors: 0, views: 0, signups: 0 },
      ],
      through: "2026-12-06",
      counted: 0,
    });
    expect(await s.range("2026-11-01", 0)).toEqual({ points: [], through: "2026-10-31", counted: 0 });
    expect(f.calls).toHaveLength(2);
  });
});
