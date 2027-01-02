import { describe, expect, it } from "vitest";

import { FIRST_DAY, isOpen, isTold, LAST_DAY, NEW_YEAR, NAME_YEAR, OPENS, TOLD_YEAR } from "../dates";

describe("the days of Purify Wrapped", () => {
  it("tells 2026's days alone", () => {
    expect(isTold("2025-12-31")).toBe(false);
    // A few accounts are older than the day Purify opened.
    expect(isTold(NEW_YEAR)).toBe(true);
    expect(isTold(FIRST_DAY)).toBe(true);
    expect(isTold(LAST_DAY)).toBe(true);
    expect(isTold("2027-01-01")).toBe(false);
    expect(FIRST_DAY.slice(0, 4)).toBe(String(TOLD_YEAR));
    expect(LAST_DAY.slice(0, 4)).toBe(String(TOLD_YEAR));
  });

  it("opens for readers on July 1, 2027, and not a day before", () => {
    expect(OPENS).toBe("2027-07-01");
    expect(isOpen("2027-06-30")).toBe(false);
    expect(isOpen("2027-07-01")).toBe(true);
  });

  it("has one year in its name", () => {
    expect([2026, 2027]).toContain(NAME_YEAR);
  });
});
