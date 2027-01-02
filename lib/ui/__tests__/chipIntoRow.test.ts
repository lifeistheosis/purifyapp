// A chip tapped while the row's end cuts it comes in whole (the builds' checker on Android 128: "Questions" stood lit and half
// out of the journal's row).
import { describe, expect, it } from "vitest";

import { chipIntoRow, type Along } from "../chipIntoRow";

const ROW: Along = { start: 0, end: 390 };
/** Chips of these lengths, 8 apart, the first at 20, the row drawn along by `at`. */
const chips = (lengths: number[], at = 0) => lengths.reduce<Along[]>((all, w) => [...all, { start: (all.at(-1)?.end ?? 12 - at) + 8, end: (all.at(-1)?.end ?? 12 - at) + 8 + w }], []);

describe("a chip into its row", () => {
  it("does not move the row where the chip stands whole", () => {
    expect(chipIntoRow(ROW, chips([60, 90, 80, 110]), 1, 20)).toBe(0);
    expect(chipIntoRow(ROW, chips([60]), -1, 20)).toBe(0);
  });

  it("brings one cut at the far end in, and rests where a chip begins", () => {
    const row = chips([60, 90, 80, 110, 90, 90]);
    const by = chipIntoRow(ROW, row, 3, 20);
    expect(row[3].end - by).toBeLessThanOrEqual(ROW.end - 20);
    expect(row.map((c) => c.start - by)).toContain(20);
    // And no further than it has to.
    expect(by).toBe(row[1].start - 20);
  });

  it("brings one cut at the near end back", () => {
    const row = chips([60, 90, 80, 110], 100);
    expect(row[1].start).toBeLessThan(0);
    expect(row[1].start - chipIntoRow(ROW, row, 1, 20)).toBe(20);
  });

  it("shows one longer than the row from its beginning", () => {
    const row = chips([60, 500]);
    expect(row[1].start - chipIntoRow(ROW, row, 1, 20)).toBe(20);
  });
});
