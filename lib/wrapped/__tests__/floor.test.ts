import fs from "node:fs";

import { describe, expect, it } from "vitest";

import { FIRST_DAY, LAST_DAY, NEW_YEAR } from "../dates";
import { FLOOR, dayOf, floorOf, packDays, unpackDays, weekOf } from "../floor";

/** The stones of a floor that are black: those laid, and those in the air by their darkest side. */
const count = (svg: string) => (svg.match(/M/g) ?? []).length;

describe("the floor of a year (the sign of 2026 Marble)", () => {
  it("has a stone for each day of 2026, from the first to the last", () => {
    expect([dayOf(0), dayOf(FLOOR.days - 1)]).toEqual([NEW_YEAR, LAST_DAY]);
  });

  it("is another one for every reader, and the same one each time for the same reader", () => {
    const some = new Set(["2026-06-01", "2026-06-02", "2026-12-25"]);
    expect(floorOf(some)).toBe(floorOf(new Set(some)));
    expect(new Set([floorOf(null), floorOf(some), floorOf(new Set(["2026-12-31"]))]).size).toBe(3);
  });

  it("keeps the days of a year in 92 letters, and gives them back", () => {
    const days = [NEW_YEAR, "2026-02-28", FIRST_DAY, "2026-12-25", LAST_DAY];
    const kept = packDays([...days, "2025-12-31", "2027-01-01"]);
    expect(kept).toMatch(/^[0-9a-f]{92}$/);
    expect([...unpackDays(kept)!].sort()).toEqual(days);
    for (const nothing of [null, undefined, "", "0".repeat(92), "zz", `${kept}0`]) expect(unpackDays(nothing), String(nothing)).toBeNull();
  });

  // The two files everybody begins with. After a change here: FLOOR=write npx vitest run lib/wrapped/__tests__/floor.test.ts
  it.each([
    ["public/themes/marble-2026.svg", () => floorOf(null)],
    ["public/themes/marble-week.svg", weekOf],
  ] as const)("%s is what this draws", (file, draw) => {
    if (process.env.FLOOR === "write") fs.writeFileSync(file, draw());
    expect(fs.readFileSync(file, "utf8") === draw(), `${file} is not what lib/wrapped/floor.ts draws`).toBe(true);
    expect(count(draw())).toBeGreaterThan(6);
    // As drawn by hand for a phone: a picture of its own is made on the phone, and has to be small.
    expect(draw().length).toBeLessThan(34_000);
  });
});
