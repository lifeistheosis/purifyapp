import { describe, expect, it } from "vitest";

import { CHART, chartLayout, cmText, inText, weightText } from "../sizeChart";

// The size chart's style (docs/shop/size-charts/README.md): its figures agree, and nothing leaves the square.
describe("size chart", () => {
  it("writes lengths and weights as the supplier charts gave them", () => {
    expect(cmText(9.4)).toBe("9.4 cm");
    expect(cmText(60)).toBe("60 cm");
    expect(inText(4.1)).toBe("1.61 in");
    expect(inText(36)).toBe("14.2 in");
    expect(inText(7)).toBe("2.76 in");
    expect(weightText(37.2)).toBe("37.2 g · 1.31 oz");
    expect(weightText(90)).toBe("90 g · 3.17 oz");
  });

  const inside = (l: ReturnType<typeof chartLayout>) => {
    const { item } = l;
    expect(item.x).toBeGreaterThanOrEqual(0);
    expect(item.y).toBeGreaterThanOrEqual(0);
    expect(item.x + item.w).toBeLessThanOrEqual(CHART);
    expect(item.y + item.h).toBeLessThanOrEqual(CHART);
    for (const ln of l.lines) {
      for (const v of [ln.x0, ln.x1, ln.y0, ln.y1]) {
        expect(v).toBeGreaterThan(0);
        expect(v).toBeLessThan(CHART);
      }
    }
    for (const t of l.texts) {
      expect(t.y).toBeGreaterThan(0);
      expect(t.y + 80).toBeLessThan(CHART);
    }
  };

  it("keeps a tall item, a wide one and every measure on the square", () => {
    const all = { width: { cm: 4.1, from: 0, to: 1 }, height: { cm: 7, from: 0.3, to: 1 }, around: { name: "Chain length" as const, cm: 60 }, grams: 37.2, material: "Stainless steel" };
    inside(chartLayout({ item: { w: 420, h: 930 }, ...all }));
    inside(chartLayout({ item: { w: 1000, h: 200 }, ...all }));
    inside(chartLayout({ item: { w: 698, h: 921 }, width: { cm: 9.4, from: 0, to: 1 }, height: { cm: 12.4, from: 0, to: 1 }, grams: 90 }));
  });

  it("puts the width under the item when the heading takes the top, and draws only what was given", () => {
    const withAround = chartLayout({ item: { w: 500, h: 500 }, width: { cm: 4, from: 0, to: 1 }, around: { name: "Circumference", cm: 36 } });
    const line = withAround.lines.find((l) => l.dir === "h");
    expect(line && line.y0).toBeGreaterThan(withAround.item.y + withAround.item.h);
    const bare = chartLayout({ item: { w: 500, h: 500 }, width: { cm: 0, from: 0, to: 1 } });
    expect(bare.lines).toHaveLength(0);
    expect(bare.texts).toHaveLength(0);
  });

  it("spans a measure over the part it was set to, in either order", () => {
    const l = chartLayout({ item: { w: 500, h: 1000 }, height: { cm: 7, from: 1, to: 0.3 } });
    const v = l.lines[0];
    expect(v.y0).toBeCloseTo(l.item.y + 0.3 * l.item.h);
    expect(v.y1).toBeCloseTo(l.item.y + l.item.h);
  });
});
