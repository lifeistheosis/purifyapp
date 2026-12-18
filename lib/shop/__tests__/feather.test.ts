import { describe, expect, it } from "vitest";

import { featherAlpha, featherRadius } from "../cutterMath";

/** A w-by-h picture whose alpha is solid inside [x0, x1) and clear outside. */
function block(w: number, h: number, x0: number, x1: number): Uint8ClampedArray {
  const px = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) px[(y * w + x) * 4 + 3] = x >= x0 && x < x1 ? 255 : 0;
  return px;
}
const alphaRow = (px: Uint8ClampedArray, w: number, y: number) => Array.from({ length: w }, (_, x) => px[(y * w + x) * 4 + 3]);

describe("a cut-out's feathered edge (his word, 2026-12-18)", () => {
  it("softens the hard edge into steps, and keeps the middle solid", () => {
    const w = 40;
    const px = block(w, 10, 10, 30);
    featherAlpha(px, w, 10, 2);
    const row = alphaRow(px, w, 5);
    expect(row[20]).toBe(255);
    const edge = row.slice(8, 14);
    expect(new Set(edge).size).toBeGreaterThan(2); // steps, not one cut from 0 to 255
    for (let i = 1; i < edge.length; i++) expect(edge[i]).toBeGreaterThanOrEqual(edge[i - 1]!);
  });
  it("adds no halo outside the piece, and leaves the colours alone", () => {
    const w = 40;
    const px = block(w, 10, 10, 30);
    px[(5 * w + 20) * 4] = 123;
    featherAlpha(px, w, 10, 3);
    const row = alphaRow(px, w, 5);
    for (let x = 0; x < 10; x++) expect(row[x]).toBe(0);
    expect(px[(5 * w + 20) * 4]).toBe(123);
  });
  it("feathers about one pixel in five hundred of the shorter side, at least one", () => {
    expect(featherRadius(300, 300)).toBe(1);
    expect(featherRadius(1600, 1200)).toBe(2);
  });
});
