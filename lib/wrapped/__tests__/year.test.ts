import { describe, expect, it } from "vitest";

import { madeUp } from "../madeUp";
import { feastsOf, longestRun, yearOf, type Found } from "../year";

const NEW = { style: "new", pascha: "orthodox" } as const;
const OLD = { style: "old", pascha: "orthodox" } as const;
const found: Found = {
  name: null,
  joined: "2026-08-01",
  days: [],
  prayed: 0,
  finished: [],
  kept: { verses: 0, marks: 0, notes: 0, saints: 0, verse: null },
  patron: null,
  given: { amens: 0, words: 0, greetings: 0 },
  badges: [],
};

describe("a reader's 2026", () => {
  it("is 2026's days and no others, each once", () => {
    const year = yearOf({ ...found, days: ["2027-01-01", "2026-12-31", "2026-08-02", "2026-12-31", "2025-12-25"] }, NEW);
    expect(year.days).toEqual(["2026-08-02", "2026-12-31"]);
    expect(year.months).toEqual([
      { month: 8, days: 1 },
      { month: 9, days: 0 },
      { month: 10, days: 0 },
      { month: 11, days: 0 },
      { month: 12, days: 1 },
    ]);
  });

  it("begins on the day they came: their account's, or the first this phone knows", () => {
    expect(yearOf(found, NEW).came?.day).toBe("2026-08-01");
    expect(yearOf({ ...found, days: ["2026-07-02"] }, NEW).came?.day).toBe("2026-07-02");
    expect(yearOf({ ...found, joined: null, days: ["2026-09-03"] }, NEW)).toMatchObject({ first: false, came: { day: "2026-09-03" } });
    // An account of 2027 on a phone that was used in 2026.
    expect(yearOf({ ...found, joined: "2027-02-03", days: ["2026-09-03"] }, NEW)).toMatchObject({ first: false, came: { day: "2026-09-03" } });
    expect(yearOf({ ...found, joined: "2027-02-03" }, NEW).came).toBeNull();
  });

  it("gives an account older than Purify's first day its whole year too", () => {
    const early = yearOf({ ...found, joined: "2026-03-02", days: ["2026-04-12", "2026-05-20"] }, NEW);
    expect(early).toMatchObject({ first: true, came: { day: "2026-03-02", feast: null }, feasts: [] });
    expect(early.months.map((m) => m.month)).toEqual([3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  });

  it("knows whose day it was, and whether it was a great feast", () => {
    expect(yearOf({ ...found, joined: "2026-08-06" }, NEW).came?.feast).toBe("transfiguration");
    const came = yearOf({ ...found, joined: "2026-12-20" }, NEW).came;
    expect(came?.feast).toBeNull();
    expect(came?.saint?.name).toContain("Ignatius");
  });

  it("keeps the great feasts on the reader's own calendar", () => {
    const on = (calendar: typeof NEW | typeof OLD) => Object.fromEntries(feastsOf(calendar).map((f) => [f.key, f.day]));
    expect(on(NEW)).toMatchObject({ pentecost: "2026-05-31", transfiguration: "2026-08-06", "nativity-of-christ": "2026-12-25" });
    // Pascha is one day for both. The Nativity on the old calendar falls in the next year, so this year does not tell it.
    expect(on(OLD)).toMatchObject({ pentecost: "2026-05-31", transfiguration: "2026-08-19" });
    expect(on(OLD)["nativity-of-christ"]).toBeUndefined();
  });

  it("counts a run as the app does, and says when it began", () => {
    expect(longestRun([])).toBeNull();
    expect(longestRun(["2026-08-01"])).toEqual({ from: "2026-08-01", days: 1 });
    expect(longestRun(["2026-08-01", "2026-08-10", "2026-08-11", "2026-08-12", "2026-09-20"])).toEqual({ from: "2026-08-10", days: 3 });
  });

  it("names a patron and the day, and whether they were here on it", () => {
    const at = (days: string[], calendar: typeof NEW | typeof OLD = NEW) => yearOf({ ...found, days, patron: "catherine-of-alexandria" }, calendar).patron;
    expect(at([])).toMatchObject({ day: "2026-11-25", here: false });
    expect(at(["2026-11-25"])).toMatchObject({ here: true });
    expect(at(["2026-11-25"], OLD)).toMatchObject({ day: "2026-12-08", here: false });
    expect(yearOf({ ...found, patron: "nobody-of-nowhere" }, NEW).patron).toBeNull();
  });

  it("makes each made-up reader as it says", () => {
    expect(madeUp.none.year).toBeNull();
    expect(madeUp.full.year!.run).toEqual({ from: "2026-10-04", days: 40 });
    expect(madeUp.full.year!.feasts).toHaveLength(6);
    expect(madeUp.full.year!.patron).toMatchObject({ here: true });
    expect(madeUp.week.year!.days.length).toBeLessThan(8);
    expect(madeUp.other.who.faith).toBe("protestant");
  });
});
