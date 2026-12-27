// The red cord a gift's box is tied with. What would go wrong if this broke: it reads as a plain red line, or its
// strands stand out past it.

import { describe, expect, it } from "vitest";

import { CORD, PITCH, twist } from "../cord";
import { ON_LID } from "../opening";

const pieces = (d: string) => [...d.matchAll(/M(-?[\d.]+) (-?[\d.]+)L(-?[\d.]+) (-?[\d.]+)/g)].map((m) => m.slice(1).map(Number));

describe("the cord", () => {
  // Straight along x, 200 long.
  const { strands, light } = twist("M0 0 C60 0 140 0 200 0");

  it("has a strand every few pixels of its length, and the light on each", () => {
    expect(pieces(strands)).toHaveLength(200 / PITCH);
    expect(pieces(light)).toHaveLength(200 / PITCH);
  });

  it("keeps its strands within its own thickness, each laid across it aslant", () => {
    for (const [x1, y1, x2, y2] of pieces(strands)) {
      expect(Math.max(Math.abs(y1), Math.abs(y2))).toBeLessThan(CORD / 2);
      expect(Math.sign(y1)).toBe(-Math.sign(y2));
      expect(x2).toBeGreaterThan(x1);
    }
  });

  it("is seen as thick, and its strands as close, whichever way it lies on the lid", () => {
    const [a, b, c, e] = ON_LID;
    const seen = (x: number, y: number) => [a * x + c * y, b * x + e * y];
    const long = (p: number[]) => Math.hypot(p[0], p[1]);
    // Down the lid, as its straight run lies; across it; and the ways the bow's two ends go.
    const looks = [[0, 1], [1, 0], [0.7, 0.71], [-0.59, 0.81]].map(([x, y]) => {
      const { strands, width } = twist(`M0 0 C${x * 30} ${y * 30} ${x * 70} ${y * 70} ${x * 100} ${y * 100}`, CORD, ON_LID);
      const at = pieces(strands).map(([x1, y1, x2, y2]) => seen((x1 + x2) / 2, (y1 + y2) / 2));
      return [(width * (a * e - b * c)) / long(seen(x, y)), long([at[1][0] - at[0][0], at[1][1] - at[0][1]])];
    });
    for (const [thick, apart] of looks) {
      expect(thick).toBeCloseTo(looks[0][0], 1);
      expect(Math.abs(apart - PITCH * long(seen(0, 1)))).toBeLessThan(0.2);
    }
  });

  it("has its last strand all but at its end, so no bare stub shows past it", () => {
    for (const long of [40, 43, 47.5]) {
      const [x1, , x2] = pieces(twist(`M0 0 C10 0 20 0 ${long} 0`).strands).at(-1)!;
      expect((x1 + x2) / 2).toBeCloseTo(long - PITCH / 4, 1);
    }
  });

  it("catches the light from above, whichever way it runs", () => {
    for (const d of ["M0 0 C60 0 140 0 200 0", "M200 0 C140 0 60 0 0 0"]) for (const [, y1, , y2] of pieces(twist(d).light)) expect(y1 + y2, d).toBeLessThan(0);
  });
});
