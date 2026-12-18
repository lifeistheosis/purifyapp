import { describe, expect, it } from "vitest";

import { layoutPieces, type Rect } from "../bundlePhoto";

const inside = (r: Rect, size = 1000, pad = 70) =>
  r.x >= pad - 0.01 && r.y >= pad - 0.01 && r.x + r.w <= size - pad + 0.01 && r.y + r.h <= size - pad + 0.01;

describe("a bundle's photo (docs/plans/shop/bundle-photo.md)", () => {
  const two = [{ w: 400, h: 200 }, { w: 300, h: 300 }];
  it("gives each piece the same visual size, whatever its photo's shape", () => {
    for (const layout of ["side", "stacked", "overlap"] as const) {
      const [a, b] = layoutPieces(two, layout);
      expect(a.w * a.h).toBeCloseTo(b.w * b.h, 0);
    }
  });
  it("sets two pieces side by side, inside the margin, centred", () => {
    const [a, b] = layoutPieces(two, "side");
    expect(b.x).toBeGreaterThan(a.x + a.w);
    for (const r of [a, b]) expect(inside(r)).toBe(true);
    expect((a.x + b.x + b.w) / 2).toBeCloseTo(500, 0);
  });
  it("stacks them one above the other", () => {
    const [a, b] = layoutPieces(two, "stacked");
    expect(b.y).toBeGreaterThan(a.y + a.h);
    for (const r of [a, b]) expect(inside(r)).toBe(true);
  });
  it("lays them together, the second to the side, lower and overlapping, still inside", () => {
    const [a, b] = layoutPieces(two, "overlap");
    expect(b.x).toBeGreaterThan(a.x);
    expect(b.x).toBeLessThan(a.x + a.w);
    expect(b.y).toBeGreaterThan(a.y);
    for (const r of [a, b]) expect(inside(r)).toBe(true);
  });
  it("keeps each piece's own shape", () => {
    for (const layout of ["side", "stacked", "overlap"] as const) {
      const [a, b] = layoutPieces(two, layout);
      expect(a.w / a.h).toBeCloseTo(2);
      expect(b.w / b.h).toBeCloseTo(1);
    }
  });
});
