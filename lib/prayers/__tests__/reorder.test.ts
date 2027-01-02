import { describe, expect, it } from "vitest";

import { slotOf, steps, wouldStand } from "@/lib/prayers/reorder";

/** Four rows, the second of them tall: a prayer whose line takes two lines. */
const ROWS = { tops: [100, 160, 250, 310], heights: [60, 90, 60, 60] };

describe("a prayer moved in a reader's rule", () => {
  it("goes as far as its list does and no further", () => {
    expect(wouldStand({ from: 1, ...ROWS }, -400)).toBe(-60);
    expect(wouldStand({ from: 1, ...ROWS }, 400)).toBe(310 + 60 - 160 - 90);
    expect(wouldStand({ from: 1, ...ROWS }, 17)).toBe(17);
  });

  it("takes another's place once it covers that one's middle, whatever their heights", () => {
    expect(slotOf({ from: 0, ...ROWS }, 0)).toBe(0);
    // Its foot is at 160 as it begins; the tall one's middle is at 205.
    expect(slotOf({ from: 0, ...ROWS }, 45)).toBe(0);
    expect(slotOf({ from: 0, ...ROWS }, 46)).toBe(1);
    expect(slotOf({ from: 0, ...ROWS }, 210)).toBe(3);
    // Up: its head has to pass the middle.
    expect(slotOf({ from: 3, ...ROWS }, -30)).toBe(3);
    expect(slotOf({ from: 3, ...ROWS }, -31)).toBe(2);
    expect(slotOf({ from: 3, ...ROWS }, -210)).toBe(0);
  });

  it("makes the ones it passes step aside by its own height, and no other", () => {
    expect(steps({ from: 0, to: 2, heights: ROWS.heights })).toEqual([0, -60, -60, 0]);
    expect(steps({ from: 3, to: 1, heights: ROWS.heights })).toEqual([0, 60, 60, 0]);
    expect(steps({ from: 1, to: 1, heights: ROWS.heights })).toEqual([0, 0, 0, 0]);
  });
});
