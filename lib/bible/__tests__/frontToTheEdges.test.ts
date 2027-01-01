// The Bible's front page in the light looks (the checker of Android 123, 2027-01-01): its picture was gone at both its sides, so
// the dark of its wall stood in the pale page as a round spot with nothing around it. On a phone it runs to both edges, as
// Today's does.
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const css = fs.readFileSync(path.resolve(__dirname, "../../../components/bible/front/front.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

describe("the picture on the Bible's front page", () => {
  const phone = /@media \(max-width: 599\.98px\) \{\s*(html\[data-reading-mode="parchment"\] \.bf-pic) \{([^}]*)\}\s*\}/.exec(css);

  it("runs to both edges of a phone in the light looks: only its head and its foot go out", () => {
    expect(phone, "the phone's own rule").not.toBeNull();
    expect(phone![2]).toMatch(/[^-]mask-image: var\(--out\);/);
    expect(phone![2]).toMatch(/-webkit-mask-image: var\(--out\);/);
    expect(phone![2]).not.toContain("--sides");
  });

  it("has the rule after the one it changes, and of the same weight", () => {
    const wide = css.indexOf("mask-image: var(--out), var(--sides);");
    expect(wide).toBeGreaterThan(0);
    expect(css.indexOf(phone![0])).toBeGreaterThan(wide);
  });

  it("is moved a little to the left there, so that the book is whole and little of the wall is left", () => {
    const at = Number(/--at: (\d+)% 50%;/.exec(phone![2])?.[1]);
    // The cut of the dark looks is 84. Under 74 the book's corner leaves a phone of 360.
    expect(at).toBeGreaterThanOrEqual(74);
    expect(at).toBeLessThan(84);
    expect(css).toMatch(/^\.bf-pic \{[^}]*--at: 84% 50%;/m);
  });
});
