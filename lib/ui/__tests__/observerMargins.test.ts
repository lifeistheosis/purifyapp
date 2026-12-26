// An observer's margin is never built from where something happens to stand.
//
// Found 2026-11-23 by the day's frame's probe walking the first Liturgy's guide
// card by card: Next tapped at the foot of "During the Liturgy" opened "Something
// went wrong" in place of "After the Liturgy". The guide's strip built its
// observer's margin from its own place on the screen (getBoundingClientRect().bottom).
// The new card arrives while the page is still far down the one before it, the
// strip stood 1,379px above the screen for that moment, the margin read
// "--1379px", and the browser refuses a margin that is not pixels or percent:
// the card's own error page. In 1.9 as it shipped.
//
// What a reader would notice if this broke: a card or a page that turns into
// "Something went wrong" when it is opened from far down the page before it.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

function walk(dir: string, out: string[] = []): string[] {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name !== "__tests__" && e.name !== "node_modules") walk(rel, out);
    } else if (/\.tsx?$/.test(e.name)) out.push(rel);
  }
  return out;
}

const FILES = ["app", "components", "lib"].flatMap((d) => walk(d));
/** Every margin written with a value set into it: the file, and the words of the margin. */
const MARGINS = FILES.flatMap((file) => {
  const src = fs.readFileSync(file, "utf8");
  return [...src.matchAll(/rootMargin:\s*`([^`]*)`/g)].map((m) => ({ file, margin: m[1], src }));
});

/** Every margin built through the safe helper (lib/ui/rootMargin.ts): the file, and what the helper is given. */
const HELPED = FILES.flatMap((file) => {
  const src = fs.readFileSync(file, "utf8");
  return [...src.matchAll(/rootMargin:\s*(?:topInset|insets)\(([^\n]*)\)(?:,| \})/g)].map((m) => ({ file, given: m[1], src }));
});

describe("an observer's margin", () => {
  it("is found in the places this test knows of", () => {
    // A positive control: an empty scan would pass everything below.
    expect(HELPED.length).toBeGreaterThanOrEqual(7);
    expect(HELPED.map((h) => h.file)).toContain("components/start/liturgy/FirstLiturgyGuide.tsx");
  });

  it("is never written by hand from a measured value: it goes through lib/ui/rootMargin.ts, which always gives one the browser takes", () => {
    // Readers' errors of 2026-12-01 to 2026-12-08: the guide on iOS 1.9 still threw
    // "rootMargin must be specified as an absolute length or a percentage".
    for (const { file, margin } of MARGINS) expect(margin, `${file}: ${margin}`).not.toContain("${");
  });

  it("is never built from a place on the screen, as it is given or where it was set: the margin would be wrong for the life of the page", () => {
    // The helper stops the throw. It cannot know that a height read while the page stood elsewhere is the wrong one.
    const PLACE = /getBoundingClientRect\(\)\.(top|bottom|left|right|x|y)/;
    for (const { file, given, src } of HELPED) {
      expect(given, file).not.toMatch(PLACE);
      for (const [name] of given.matchAll(/\b[A-Za-z_]+\b(?!\s*[.(])/g)) {
        const set = new RegExp(`(?:const|let)\\s+${name}\\s*=\\s*([^;]+);`).exec(src);
        if (set) expect(set[1], `${file}: ${name}`).not.toMatch(PLACE);
      }
    }
  });

  it("the guide's strip reads where its foot stands once it is stuck, by its own style", () => {
    const guide = fs.readFileSync("components/start/liturgy/FirstLiturgyGuide.tsx", "utf8").replace(/\s+/g, " ");
    expect(guide).toContain("const foot = Math.max(0, Math.round((parseFloat(getComputedStyle(strip).top) || 0) + strip.offsetHeight));");
    expect(guide).toContain("{ rootMargin: topInset(foot), threshold: 0 }");
  });
});
