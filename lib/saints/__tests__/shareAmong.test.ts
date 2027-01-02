// How far into its section a reader is (lib/saints/paragraphInView.ts): by the paragraph's turn among those the page
// draws, never by its number. A homily whose lost pages are back goes from paragraph 5 to 78 (2.1).
import { describe, expect, it } from "vitest";

import homilies from "@/data/saints/john-chrysostom/homilies-on-matthew.json";

import { shareAmong } from "../paragraphInView";

const drawn = (n: number) => homilies.sections.find((s) => s.n === n)!.paragraphs.flatMap((p, i) => (p.trim() ? [i] : []));

describe("shareAmong", () => {
  it("goes up by one step a paragraph, over the numbers a section does not use", () => {
    const rows = [0, 1, 2, 5, 78, 79];
    expect(rows.map((n) => shareAmong(rows, n))).toEqual([0, 1 / 6, 2 / 6, 3 / 6, 4 / 6, 5 / 6]);
  });

  it("is what it was where a section numbers its paragraphs one after another", () => {
    for (const last of [1, 7, 40]) {
      const rows = Array.from({ length: last + 1 }, (_, i) => i);
      for (const n of rows) expect(shareAmong(rows, n)).toBeCloseTo(n / (last + 1), 12);
    }
  });

  it("says nothing of a section of one paragraph, and never reaches one", () => {
    expect(shareAmong([0], 0)).toBeNull();
    expect(shareAmong([], 3)).toBeNull();
    expect(shareAmong([0, 1, 2], 90)).toBeLessThan(1);
    expect(shareAmong([2, 3, 4], 0)).toBe(0);
  });

  it("takes a mended homily evenly, whatever its numbers", () => {
    for (const n of [1, 3, 52, 54]) {
      const rows = drawn(n);
      const steps = rows.slice(1).map((p, k) => shareAmong(rows, p)! - shareAmong(rows, rows[k])!);
      for (const step of steps) expect(step).toBeCloseTo(1 / rows.length, 12);
    }
  });
});
