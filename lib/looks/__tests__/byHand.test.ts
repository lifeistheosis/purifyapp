// The one design (note 57): a page says what a thing is for, and the look says its color. A share of a color or a color
// typed by hand is right in one look and wrong in another, which is how the light looks came to have letters nobody could
// read. What stood before the design is counted in lib/looks/by-hand.json, and a count only falls.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { byHand } from "../../../scripts/lib/by-hand.mjs";

const LIST = JSON.parse(readFileSync("lib/looks/by-hand.json", "utf8")) as Record<string, [number, number]>;
const now = byHand() as Record<string, [number, number]>;

const SAY =
  "Say the name of what it is for: text-ink or text-quiet for words, bg-card or bg-fill for a ground, border-line for an edge, " +
  "text-accent, text-red, text-green; or take the piece (docs/plans/update-notes/system/pieces.md). On a picture, and for a " +
  "thing with a color of its own, write why beside it and the count into lib/looks/by-hand.json.";

describe("no color by hand", () => {
  it("no file has more of them than it had", () => {
    const grown = Object.entries(now)
      .filter(([file, [shares, colors]]) => shares > (LIST[file]?.[0] ?? 0) || colors > (LIST[file]?.[1] ?? 0))
      .map(([file, [shares, colors]]) => `${file}: ${shares} shares and ${colors} colors, where it had ${LIST[file]?.[0] ?? 0} and ${LIST[file]?.[1] ?? 0}`);
    expect(grown, SAY).toEqual([]);
  });
});
