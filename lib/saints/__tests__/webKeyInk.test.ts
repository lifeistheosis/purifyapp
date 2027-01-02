// The saint web's key and its sheet can be read in every look (1.9, 2026-11-11).
//
// The key at the head of a saint's web was a carved track whose words and
// counts were shares of the ink, tuned look by look after the mock checker
// read them under 4.5:1 on four of them. It is the one system's choice now
// (docs/plans/update-notes/system/system.md): the quiet on the fill, and the
// chosen part the accent with the word that stands on it.
//
// What a reader would notice if this broke: the numbers on the key too faint
// to read, on a dark look first.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import roles from "@/lib/looks/roles.json";

const BARE = readFileSync(join(process.cwd(), "app", "globals.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const CARD = readFileSync(join(process.cwd(), "components", "saints", "web", "WebCard.tsx"), "utf8");

const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

describe("the saint web's key can be read in every look", () => {
  it("wears the system's colors alone, with no rule for one look", () => {
    expect(BARE).toMatch(/\n\.saint-web-key \{\s*background: var\(--fill\);\s*\}/);
    expect(BARE).toMatch(/\n\.saint-web-key-part,\n\.saint-web-key-count \{\s*color: var\(--quiet\);\s*\}/);
    expect(BARE).toMatch(/\n\.saint-web-key-part\[aria-pressed="true"\] \{\s*color: var\(--on\);\s*background: var\(--accent\);\s*\}/);
    expect(BARE).toMatch(/\n\.saint-web-key-part\[aria-pressed="true"\] \.saint-web-key-count \{\s*color: var\(--on\);\s*\}/);
    expect(BARE).not.toMatch(/html\[data-(?:look|reading-mode)[^{]*\.saint-web-key/);
  });

  for (const [id, look] of Object.entries(roles)) {
    it(`${id}: its words and counts are 4.5:1 or more, the chosen part's too`, () => {
      expect(ratio(look.quiet, look.fill)).toBeGreaterThanOrEqual(4.5);
      expect(ratio(look.on, look.accent)).toBeGreaterThanOrEqual(4.5);
    });
  }
});

describe("the saint web's sheet", () => {
  it("the dot between a saint's years and his kinds takes the line's own ink", () => {
    const dot = /<span aria-hidden className="([^"]*)">·<\/span>/.exec(CARD);
    expect(dot, "the dot in the sheet's line").not.toBeNull();
    expect(dot?.[1]).not.toMatch(/text-(?:paper\/\d+|line)/);
  });
});
