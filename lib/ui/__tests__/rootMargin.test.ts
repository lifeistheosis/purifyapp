import { describe, expect, it } from "vitest";

import { insets, px, topInset } from "@/lib/ui/rootMargin";

// What IntersectionObserver accepts for each side: an absolute length or a percentage.
const VALID_SIDE = /^-?\d+(\.\d+)?(px|%)$/;
const valid = (margin: string) => margin.split(" ").length === 4 && margin.split(" ").every((s) => VALID_SIDE.test(s));

describe("an IntersectionObserver's rootMargin", () => {
  it("is always a margin the browser takes, whatever was measured", () => {
    for (const v of [0, -0, 12, 12.6, -1379, NaN, Infinity, -Infinity, 1e6]) {
      expect(valid(topInset(v)), `topInset(${v}) = ${topInset(v)}`).toBe(true);
      expect(valid(insets(v, v)), `insets(${v}) = ${insets(v, v)}`).toBe(true);
    }
  });

  it("pulls the top down by a measured height, and never pushes it up", () => {
    expect(topInset(56)).toBe("-56px 0px 0px 0px");
    expect(topInset(56.4)).toBe("-56px 0px 0px 0px");
    // The guide's strip read while above the screen: once "--1379px", which threw.
    expect(topInset(-1379)).toBe("0px 0px 0px 0px");
    expect(topInset(NaN)).toBe("0px 0px 0px 0px");
    expect(insets(40, 600)).toBe("-40px 0px -600px 0px");
  });

  it("writes a single length as whole pixels", () => {
    expect(px(3.4)).toBe("3px");
    expect(px(-0)).toBe("0px");
    expect(px(NaN)).toBe("0px");
  });
});
