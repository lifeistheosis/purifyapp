// What is dark on a pale page (the checker of Android 123, 2027-01-01): the shade made for the dark looks lay above a sheet's
// head and under the reader's pill as a black cloud, in Light and in every look worn over it.
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const ROOT = path.resolve(__dirname, "../../..");
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const css = read("app/globals.css").replace(/\/\*[\s\S]*?\*\//g, "");

/** A sheet, the word's own, and the pill of each of the three readers with the one that plays. */
const PLACES = [
  "components/ui/Sheet.tsx",
  "components/bible/WordPopover.tsx",
  "components/bible/MobileChapterPill.tsx",
  "components/bible/ReaderDock.tsx",
  "components/reading/TextPill.tsx",
  "components/saints/MobileWorkPill.tsx",
];

describe("the shade of a sheet and of the reader's pill", () => {
  it.each(PLACES)("%s says that it is soft on a pale page, wherever it writes the heavy one", (file) => {
    const heavy = read(file).match(/"[^"\n]*shadow-\[0_-?\d+px_\d+px_rgba\(0,0,0,0\.55\)\][^"\n]*"/g) ?? [];
    expect(heavy.length).toBeGreaterThan(0);
    for (const line of heavy) expect(line).toMatch(/\bsoft-on-pale\b/);
  });

  it("is a soft one in the light looks, and only there", () => {
    const rules = [...css.matchAll(/([^{}]*\.soft-on-pale[^{}]*)\{([^}]*)\}/g)].map((m) => [m[1].trim(), m[2].trim()]);
    expect(rules).toEqual([['html[data-reading-mode="parchment"] .soft-on-pale', "box-shadow: 0 8px 32px rgb(0 0 0 / 0.3);"]]);
  });
});

// And the same shade under two small pictures darkened the ground of the words beneath them (the gate on 9ec875ba3): a
// door's name in Search, at 4.05 to 4.36 to one in Light, and "Words" and "Size" under "Share as a picture", at 3.48 and 3.85.
describe("a picture with words under it", () => {
  it("a door of Search casts nothing on its own name", () => {
    const rule = /\.search-door-pic \{([^}]*)\}/.exec(css)?.[1] ?? "";
    expect(rule).toContain("box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.14);");
  });

  it("the picture to share casts nothing on what stands under it", () => {
    const canvas = read("components/share/PictureSheet.tsx").match(/"[^"\n]*h-\[min\(348px,36dvh\)\][^"\n]*"/g) ?? [];
    expect(canvas.length).toBeGreaterThan(0);
    for (const line of canvas) expect(line).not.toMatch(/\bshadow-/);
  });
});
