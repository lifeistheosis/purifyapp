import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import roles from "@/lib/looks/roles.json";

/**
 * The plan cards' quiet words where the card is lit: "or ... a year" under the price, the line under a plan's name.
 * The card is the same graphite in every dark look and a dark island in a light one (premiumCardBg). Where the yearly
 * price's Arabic ran onto Pro's lit head at 1032 it read 4.40 to 4.49:1, and five looks had a share of their own for it.
 * One quiet holds now, over the card at its lightest. What it cannot see: where the Arabic wraps; checkMock with pixels
 * on the export measures that.
 *
 * What a reader would notice if this broke: the yearly price too faint to read on a tablet.
 */

const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8").replace(/\r\n/g, "\n");
type RGB = [number, number, number];
const hex = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB;
const mix = (a: RGB, b: RGB, share: number): RGB => a.map((v, i) => v * share + b[i] * (1 - share)) as RGB;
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

describe("the plan cards' quiet words, where the card is lit", () => {
  const bg = /export function premiumCardBg[\s\S]*?\n\}/.exec(read("components/premium/PremiumUI.tsx"))?.[0] ?? "";
  const head = Number(/strength === "full"\s*\?\s*"radial-gradient\([^"]*rgba\(255,255,255,(0?\.\d+)\)/.exec(bg)?.[1]);
  const corner = Number(/radial-gradient\(115% 90% at 88% 8%, rgba\(255,255,255,(0?\.\d+)\)/.exec(bg)?.[1]);
  const first = /linear-gradient\(155deg, (#[0-9a-f]{6})/i.exec(bg)?.[1] ?? "";
  // Both lights at their fullest over its first color, lighter than any ground a word stands on.
  const lit = mix([255, 255, 255], mix([255, 255, 255], hex(first), corner), head);

  it("are the quiet: the yearly price among them", () => {
    expect(read("components/premium/PlanWords.tsx")).toMatch(/<span className="text-paper\/(?:[4-6]\d|7[0-5])">\{t\("premium\.orPerYear"/);
    expect(head > 0 && corner > 0 && first).toBeTruthy();
  });

  for (const [id, look] of Object.entries(roles)) {
    // In a light look the card is a dark island, so Dark's quiet is the one worn.
    if (lum(hex(look.page)) > 0.5) continue;
    it(`${id}: 4.5:1 or more on Pro's lit head at its fullest`, () => {
      expect(ratio(hex(look.quiet), lit)).toBeGreaterThanOrEqual(4.5);
    });
  }

  it("have no rule for one look", () => {
    expect(read("app/globals.css").replace(/\/\*[\s\S]*?\*\//g, "")).not.toMatch(/html\[data-[^{]*\.premium-plan-card[^{]*\.text-paper\\\//);
  });
});
