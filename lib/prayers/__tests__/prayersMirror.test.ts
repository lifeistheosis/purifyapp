import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

/**
 * Prayers in Arabic: everything is where it was, measured from the other
 * side (checkMock's mirror check). Walking the contrast sweep it found one
 * thing on Prayers that stayed put (2026-11-10): the play mark in the round
 * button, nudged a pixel right. A play mark points right in every language and is not mirrored,
 * so it is drawn with its weight on its box's centre (the house's Play,
 * `centered`) and needs no nudge that Arabic would read as a side.
 */
const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");
const TILES = "components/mobile/SoftTiles.tsx";
const PAGE = "app/(app)/prayers/page.tsx";

describe("Prayers in Arabic", () => {
  it("draws the play mark centred on its box, with no nudge to a side", () => {
    for (const file of [TILES, PAGE]) {
      const source = read(file);
      expect(source, file).not.toContain("translate-x-[1px]");
      expect(source, file).not.toContain('d="M7 5.5v13l11-6.5L7 5.5z"');
    }
    expect(read(TILES)).toMatch(/<Play size=\{\d+\} centered \/>/);
    // The way to the chants opens the library and plays nothing, so nothing here is left to mirror.
    expect(read(PAGE)).not.toContain("<Play");
  });
});
