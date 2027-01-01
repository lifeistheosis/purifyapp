// The reader's Reading mode section copies no colour by hand.
//
// It did. Until build 93 note 4 it was a grid of chips, each with a small
// swatch of its palette's page and ink copied from app/globals.css (a "use
// client" file cannot read the stylesheet). In 1.9 Candlelight's ground moved
// from #0a0a0a to #050505 and its chip kept the old page until this test was
// written, holding every swatch to its palette's own --color-night.
//
// The chips are now one shelf (components/reader/ReadingModeChips.tsx): the
// look's own tile in the phone's sheet, Settings' swatch in the computer's
// popover. Both wear the look's own block (app/looks.css, [data-tile]), so what
// is held here is that no color is written into the section again, and none
// into the stylesheet beside the look's.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";


const read = (rel: string) => fs.readFileSync(path.resolve(__dirname, "../../..", rel), "utf8");

// Comments out first: a hex in the prose is not a rule.
const CSS = (read("app/globals.css") + read("app/pieces.css")).replace(/\/\*[\s\S]*?\*\//g, "");
const SHELF = read("components/reader/ReadingModeChips.tsx");
const CODE = SHELF.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, "");

describe("the reader's Reading mode section", () => {
  it("writes no colour of its own: no hex, no rgb, no inline style", () => {
    expect(CODE).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(CODE).not.toMatch(/\brgba?\(/);
    expect(CODE).not.toContain("style={");
    expect(CODE).not.toContain("THEME_SWATCHES");
  });

  it("draws each look as its own tile, or as Settings' swatch where a tile has no room", () => {
    expect(CODE).toContain('import { GoalTile, ModeTile } from "@/components/settings/ReadingModePages";');
    expect(CODE).toContain("<ModeTile");
    expect(CODE).toContain("<GoalTile");
    expect(CODE.match(/swatch=\{!touch\}/g)).toHaveLength(2);
  });

  it("every look stands on the shelf in its own colors, and the stylesheet writes none of them again", () => {
    const pages = read("components/settings/ReadingModePages.tsx");
    // The swatch and the tile, and nothing else that draws a look.
    expect(pages.match(/data-tile=\{id\}/g)).toHaveLength(2);
    expect(/\.set-mode-swatch \{([^}]*)\}/.exec(CSS)?.[1]).toContain("background: var(--page);");
    // The small tile has its look's sign too: half of the looks are pale, and for a day the roses were gone from it.
    expect(/\.set-mode-swatch::before \{([^}]*)\}/.exec(CSS)?.[1]).toContain("background: var(--sign), var(--end-paper);");
    const tile = /\.look-tile \{([^}]*)\}/.exec(CSS)?.[1] ?? "";
    expect(tile).toContain("background: var(--page);");
    expect(tile).toContain("color: var(--ink);");
    expect(CSS).not.toMatch(/--mp-|set-mode-page|set-mode-canvas/);
  });
});
