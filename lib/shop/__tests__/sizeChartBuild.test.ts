import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const read = (f: string) => readFileSync(path.join(process.cwd(), f), "utf8");

// The size chart maker (docs/plans/shop/size-chart.md; his yes, 2026-12-18: "Build size chart maker").
describe("size chart maker, built in", () => {
  const tab = read("components/admin/tabs/ShopTab.tsx");
  const maker = read("components/admin/shop/SizeChart.tsx");

  it("opens from the product's Photos, with the in-browser cutter and the product's own material", () => {
    expect(tab).toContain("Make a size chart");
    expect(tab).toContain("cut={cutToAddress}");
    expect(tab).toContain("material={p.materials}");
    expect(tab).toContain("onSave={saveSizeChart}");
  });

  it("puts the chart in the place of the photo it replaces, keeping that photo's type, or adds it last", () => {
    expect(tab).toContain('body.append("file", new File([png], "size-chart.png", { type: "image/png" }));');
    expect(tab).toContain("prev.media.map((m) => (m.media_url === replace ? { ...m, media_url: url");
    expect(tab).toContain(": [...prev.media, { media_url: url");
  });

  it("draws only through the tested layout, and says the product's Save keeps it", () => {
    expect(maker).toContain("const l = chartLayout(spec);");
    expect(maker).toContain("Save the product to keep it.");
    // Each end of a line: a 44px handle that moves with the arrow keys as well as a finger.
    expect(maker).toContain("h-11 w-11");
    expect(maker).toContain("onKeyDown={nudge(which, end)}");
  });
});
