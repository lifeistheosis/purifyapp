// A small picture of a look copies no color by hand.
//
// It did. Until build 93 note 4 the reader's own settings had a grid of chips,
// each with a small swatch of its palette's page and ink copied from
// app/globals.css (a "use client" file cannot read the stylesheet). In 1.9
// Candlelight's ground moved from #0a0a0a to #050505 and its chip kept the old
// page until this test was written, holding every swatch to its palette's own
// --color-night.
//
// Every picture of a look wears the look's own block now (app/looks.css,
// [data-tile]), so what is held here is that none of the places that draw one
// writes a color of its own, and none stands in the stylesheet beside the
// look's.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const read = (rel: string) => fs.readFileSync(path.resolve(__dirname, "../../..", rel), "utf8");
// Comments out first: a hex in the prose is not a rule.
const code = (rel: string) => read(rel).replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, "");
const CSS = (read("app/globals.css") + read("app/pieces.css")).replace(/\/\*[\s\S]*?\*\//g, "");

describe("a small picture of a look", () => {
  it("is drawn in three places, and none of them writes a color", () => {
    for (const file of ["components/reader/settings/Looks.tsx", "components/settings/ReadingModePages.tsx", "components/settings/ReadingModeGallery.tsx"]) {
      expect(code(file), file).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
      expect(code(file), file).not.toMatch(/\brgba?\(/);
      expect(code(file), file).not.toContain("THEME_SWATCHES");
    }
    expect(code("components/reader/settings/Looks.tsx")).toContain("data-tile={look.id}");
  });

  it("stands in its own colors with its own sign, and the stylesheet writes none of them again", () => {
    const pages = read("components/settings/ReadingModePages.tsx");
    // The swatch and the tile, and nothing else that draws a look there.
    expect(pages.match(/data-tile=\{id\}/g)).toHaveLength(2);
    expect(/\.set-mode-swatch \{([^}]*)\}/.exec(CSS)?.[1]).toContain("background: var(--page);");
    // The small tile has its look's sign too: half of the looks are pale, and for a day the roses were gone from it.
    expect(/\.set-mode-swatch::before \{([^}]*)\}/.exec(CSS)?.[1]).toContain("background: var(--sign), var(--end-paper);");
    const tile = /\.look-tile \{([^}]*)\}/.exec(CSS)?.[1] ?? "";
    expect(tile).toContain("background: var(--page);");
    expect(tile).toContain("color: var(--ink);");
    expect(CSS).not.toMatch(/--mp-|set-mode-page|set-mode-canvas/);
  });

  it("the grid of five under the chapter is gone, with its stylesheet", () => {
    expect(fs.existsSync(path.resolve(__dirname, "../../../components/reader/ReadingModeChips.tsx"))).toBe(false);
    expect(CSS).not.toMatch(/\.reader-shelf|\.reader-modes/);
  });
});
