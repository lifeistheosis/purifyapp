// The days a reader was here, as the users' Vault keeps them (N86).
//
// What a reader would notice if this broke: a number of days that falls by itself, or one that counts a day twice.

import { describe, expect, it } from "vitest";

import { answered, BY_NAME, daysIn, isIn, NO_DAYS, parseDays, withDays } from "../days";

const day = (n: number): string => new Date(Date.UTC(2026, 0, 1 + n)).toISOString().slice(0, 10);
const run = (from: number, n: number): string[] => Array.from({ length: n }, (_, i) => day(from + i));
const TODAY = day(400);

describe("the days of the users' Vault", () => {
  it("count a day once, whatever brought it, and never one that has not come", () => {
    const kept = withDays(NO_DAYS, [day(3), day(3), `${day(3)}T22:10:00Z`, day(2), day(500), "not a day"], TODAY);
    expect(kept.days).toEqual([day(2), day(3)]);
    expect(daysIn(withDays(kept, [day(3), day(4)], TODAY))).toBe(3);
    expect(isIn(kept, day(3))).toBe(true);
    expect(isIn(kept, day(4))).toBe(false);
  });

  it("let the older ones go into their number, and lose none", () => {
    const year = withDays(NO_DAYS, run(0, 200), TODAY);
    expect(year.days).toHaveLength(BY_NAME);
    expect(daysIn(year)).toBe(200);
    // A phone that still holds an old day does not bring it in again.
    expect(daysIn(withDays(year, run(150, 20), TODAY))).toBe(200);
    expect(daysIn(withDays(year, run(198, 5), TODAY))).toBe(203);
  });

  it("take the account's own answer for the last weeks: a day from another phone comes in, one taken out is out", () => {
    const year = withDays(NO_DAYS, run(0, 200), TODAY);
    const said = [...year.days.filter((d) => d !== day(190)), day(220), day(221)];
    const now = answered(year, said, TODAY);
    expect(daysIn(now)).toBe(201);
    expect(isIn(now, day(190))).toBe(false);
    // Asked from `from` on, so the days before it stay counted and are not asked for again.
    expect(year.from).toBe(year.days[0]);
  });

  it("read what a phone wrote strictly: anything else is no days at all", () => {
    const year = withDays(NO_DAYS, run(0, 200), TODAY);
    expect(parseDays(JSON.parse(JSON.stringify(year)))).toEqual(year);
    for (const bad of [null, 7, "x", {}, { before: -1, from: "", days: [] }, { before: 2, from: "soon", days: [] }, { before: 2, from: day(1), days: "no" }]) expect(parseDays(bad), JSON.stringify(bad)).toEqual(NO_DAYS);
  });
});
