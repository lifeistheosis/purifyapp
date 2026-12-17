import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

/**
 * The computer's month, each day as wide as its column (his word, 2026-12-17:
 * "your calendar version is unoptimized? why is it so bad"). A day was drawn
 * square with an 84px floor, and a square's floor is its width too, so in the
 * 77px columns of a 1032-wide screen every tile was 84px wide: it spilled 7px
 * into the next, the lines doubled and the grid stood off the weekday heads.
 * On a computer a tile now follows its column, at least 84px tall.
 *
 * What it cannot see: the screen. scripts/export-walk.mjs measures /calendar/
 * at 1032 and 1440 and fails on a tile wider than its weekday head.
 */

const CELL = fs
  .readFileSync(path.join(process.cwd(), "components/calendar/CalendarCell.tsx"), "utf8")
  .replace(/\r\n/g, "\n");

describe("the computer's month: each day as wide as its column", () => {
  const sized = [...CELL.matchAll(/["`]([^"`]*\baspect-square\b[^"`]*)["`]/g)].map((m) => m[1]);

  it("finds both tiles, the blank and the day", () => {
    expect(sized.length).toBe(2);
  });

  it("drops the square on a computer wherever a floor is set there", () => {
    for (const cls of sized) {
      if (/\bmd:min-h-/.test(cls)) expect(cls).toMatch(/\bmd:aspect-auto\b/);
    }
  });
});
