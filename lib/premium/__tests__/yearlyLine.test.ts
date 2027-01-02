import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import roles from "@/lib/looks/roles.json";

/**
 * The plan cards' quiet words: "or ... a year" under the price, the line under a plan's name. The card is the one card,
 * flat, and a dark island in a light look. It had two lights over it once, and where the yearly price's Arabic ran onto
 * Pro's lit head it read 4.40 to 4.49:1. One quiet holds now, on a flat card, in every look.
 *
 * What a reader would notice if this broke: the yearly price too faint to read on a tablet.
 */

const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8").replace(/\r\n/g, "\n");
type RGB = [number, number, number];
const hex = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB;
const lum = (c: RGB) => {
  const [r, g, b] = c.map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: RGB, b: RGB) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

describe("the plan cards' quiet words", () => {
  it("are the quiet, on the one card with no light over it: the yearly price among them", () => {
    expect(read("components/premium/PlanWords.tsx")).toMatch(/<span className="text-(?:quiet|paper\/(?:[4-6]\d|7[0-5]))">\{t\("premium\.orPerYear"/);
    expect(read("components/premium/PlanCards.tsx")).toContain('"dark-island ui-card relative');
    expect(read("components/premium/PlanCards.tsx")).not.toContain("radial-gradient");
  });

  for (const [id, look] of Object.entries(roles)) {
    it(`${id}: 4.5:1 or more on the card`, () => {
      // In a light look the card is a dark island, so Dark's card and Dark's quiet are the ones worn.
      const worn = lum(hex(look.page)) > 0.5 ? roles.default : look;
      expect(ratio(hex(worn.quiet), hex(worn.card))).toBeGreaterThanOrEqual(4.5);
    });
  }

  it("have no rule for one look", () => {
    expect(read("app/globals.css").replace(/\/\*[\s\S]*?\*\//g, "")).not.toMatch(/html\[data-[^{]*\.premium-plan-card[^{]*\.text-paper\\\//);
  });
});
