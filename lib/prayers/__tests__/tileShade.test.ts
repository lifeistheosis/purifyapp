import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { tileCrop } from "../iconCrops";

// Gate 2.1-3, finding B (docs/handoffs/gate-2.1-3-walks/FINDINGS.md): on Prayers, "Learn to pray" breaks onto two
// lines on a 360 to 390px phone, and its first line stood on the three Hierarchs' white omophoria at 2.19:1 on
// Candlelight (2.24:1 in the gate's own walk at 390px), under the 3:1 its large words need. Its tile now starts its
// shade higher; measured on build 114's export with the mend laid in: 4.08:1 at 360px, 4.17 at 375, 6.26 at 390.
const read = (p: string) => readFileSync(path.join(process.cwd(), p), "utf8");

describe("a pale icon's tile starts its shade higher", () => {
  it("marks the Hierarchs' tile cut as needing it, and no other", () => {
    expect(tileCrop("three-hierarchs").deepShade).toBe(true);
    for (const slug of ["pentecost", "theotokos-of-vladimir", "christ-pantocrator"]) expect(tileCrop(slug).deepShade, slug).toBeUndefined();
  });

  it("draws the deeper shade on a tile whose cut asks for it", () => {
    const tile = read("components/mobile/SoftTiles.tsx");
    expect(tile).toMatch(/className=\{cn\("tile-shade absolute inset-0 rounded-\[inherit\]", crop\?\.deepShade && "tile-shade-deep"\)\}/);
  });

  it("darkens the middle of the tile on every dark palette, Candlelight with them, and leaves Parchment its wash", () => {
    const css = read("app/globals.css");
    const rule = css.match(/\.tile-shade-deep,\s*html\[data-reading-mode="candlelight"\] \.tile-shade-deep \{\s*background: ([^;]+);/);
    expect(rule, "the deeper shade's rule").not.toBeNull();
    const stops = [...rule![1].matchAll(/var\(--color-night\) (\d+)%, transparent\) (\d+)%/g)].map((m) => ({ shade: +m[1], at: +m[2] }));
    // Some shade by the middle of the tile, where a second line of the name stands, and the foot as deep as before.
    expect(stops[0].at).toBeLessThanOrEqual(45);
    expect(stops[0].shade).toBeGreaterThanOrEqual(40);
    expect(stops[stops.length - 1].shade).toBeGreaterThanOrEqual(85);
    // Parchment's own rule outranks it (html[...] .tile-shade against one class), so its wash and dark ink stand.
    expect(rule![0]).not.toContain("parchment");
    expect(css).toMatch(/html\[data-reading-mode="parchment"\] \.tile-shade \{/);
  });
});
