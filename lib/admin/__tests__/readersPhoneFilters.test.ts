import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const TAB = readFileSync(path.resolve(__dirname, "..", "..", "..", "components/admin/tabs/ReadersTab.tsx"), "utf8");
const at = TAB.indexOf('<div className="grid grid-cols-2 gap-2 sm:block sm:space-y-3">');
const BLOCK = at < 0 ? "" : TAB.slice(at, TAB.indexOf("data.missing.length > 0", at));

/**
 * Readers' filters on a phone (his word, 2026-12-04, on a screenshot: "optimize
 * this on mobile. its clear it's just randomly splattered around the area.
 * optimizes its fitting and it's spacing"). They wrapped in a row at their own
 * widths, a lone switch pushed to the right. Now one grid of two equal columns:
 * every row a control across the screen or two of the same width.
 */
describe("Readers' filters on a phone", () => {
  it("stand in one grid of two columns, the two rows giving it their controls", () => {
    expect(BLOCK, "the grid is not there").not.toBe("");
    expect(BLOCK.match(/max-sm:contents/g)?.length).toBe(2);
  });

  it("give each of the three selects its column's full width", () => {
    expect(BLOCK.match(/<Select</g)?.length).toBe(3);
    expect(BLOCK.match(/className="w-full sm:w-auto"/g)?.length).toBe(3);
  });

  it("set every control in its place, and the long ones across both columns", () => {
    const orders = [...BLOCK.matchAll(/max-sm:order-(\d)/g)].map((m) => Number(m[1])).sort((a, b) => a - b);
    expect(orders).toEqual([1, 2, 3, 4, 5, 6, 7]);
    // The search, the plan's switch and what waits on him.
    expect(BLOCK.match(/max-sm:col-span-2/g)?.length).toBe(3);
    // The plan's switch fills its row, each choice an equal part of it.
    expect(BLOCK).toContain("max-sm:[&_.adm-seg]:w-full max-sm:[&_.adm-seg-btn]:flex-1");
  });

  it("keep the search, the export and the waiting row 44px high", () => {
    expect(BLOCK).toMatch(/<label className="flex min-h-11 min-w-0 flex-1[^"]*max-sm:order-1/);
    expect(BLOCK).toMatch(/className="adm-control inline-flex min-h-11[^"]*max-sm:order-5"/);
    expect(BLOCK).toMatch(/className="flex min-h-11 min-w-0 cursor-pointer[^"]*max-sm:order-7/);
  });
});
