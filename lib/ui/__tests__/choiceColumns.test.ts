// A choice whose words the phone's larger letters make wider than their plates stands in fewer columns (the builds' checker on
// Android 128: "Reflection" at 1.5, "Ehepartner" in German). Seen at each size on a phone's page: fixes/walks/found128.mjs.
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { longestWord } from "@/lib/onboarding/longestWord";

import { choiceColumns } from "../choiceColumns";

/** How many columns the browser makes of it in a box so wide, at these letters. */
function columns(rule: string, box: number, letters: number): number {
  const css = rule.match(/minmax\((.+), 1fr\)\)$/)![1];
  const js = css.replaceAll("var(--letters, 1)", String(letters)).replaceAll("100%", String(box)).replace(/(\d)px/g, "$1").replace(/\b(min|max)\(/g, "Math.$1(");
  return Math.floor(box / Number(Function(`return ${js}`)()));
}

describe("the columns of a choice", () => {
  const KINDS = ["Reflection", "Prayer", "Question"];

  it("are as drawn at ordinary letters, on the narrowest phone too", () => {
    for (const box of [260, 318, 392]) expect(columns(choiceColumns(3, KINDS), box, 1), String(box)).toBe(3);
    expect(columns(choiceColumns(3, ["Ehepartner"]), 260, 1)).toBe(3);
  });

  it("grow fewer as the letters grow, and never less than one", () => {
    expect(columns(choiceColumns(3, KINDS), 318, 1.5)).toBe(2);
    expect(columns(choiceColumns(3, KINDS), 318, 2)).toBe(1);
    expect(columns(choiceColumns(4, ["Jan", "May"]), 318, 1.5)).toBe(4);
  });

  it("have room for the longest word wherever they are fewer", () => {
    for (const words of [KINDS, ["Ehepartner"], ["Στοχασμός"]])
      for (const box of [318, 392])
        for (const letters of [1.15, 1.3, 1.5, 2]) {
          const n = columns(choiceColumns(3, words), box, letters);
          if (n > 1) expect(box / n, `${words[0]} ${box} ${letters}`).toBeGreaterThanOrEqual(22 + Math.max(...words.map(longestWord)) * 15 * letters);
        }
  });

  it("are what the names' sheet and the journal's page are drawn on", () => {
    expect(readFileSync("components/settings/LitPanel.tsx", "utf8")).toContain("choiceColumns(");
    expect(readFileSync("components/journal/JournalWritePage.tsx", "utf8")).toContain("gridTemplateColumns: choiceColumns(");
  });
});
