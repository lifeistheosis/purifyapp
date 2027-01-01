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
