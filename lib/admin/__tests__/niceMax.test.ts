import { describe, expect, it } from "vitest";

import { niceMax } from "@/components/admin/charts";

// A chart's ceiling stands just over its peak, so the line fills the chart (2026-12-23: a peak of 214 stood under 500).
describe("niceMax", () => {
  it.each([
    [214, 300],
    [225, 300],
    [385, 400],
    [96, 100],
    [55, 60],
    [702, 800],
    [1390, 2000],
    [3, 5],
    [0, 1],
  ])("puts %i under %i", (peak, ceiling) => expect(niceMax(peak)).toBe(ceiling));

  it("never stands under its peak, nor at more than twice it from 40 up", () => {
    for (let v = 40; v < 5000; v += 7) {
      expect(niceMax(v)).toBeGreaterThanOrEqual(v);
      expect(niceMax(v)).toBeLessThanOrEqual(v * 2);
    }
  });
});
