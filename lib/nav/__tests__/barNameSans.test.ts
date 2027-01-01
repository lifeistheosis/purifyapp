// The name in a phone's top bar is in the app's sans on every page (2.1; "one top bar on every page", his yes of
// 2026-12-26). Where that name is the page's own h1 (the prayer rope, Settings, the Calendar, the reading room), the
// sitewide heading rule drew it in Lora at 700 until January 1, 2027, over the `font-sans` it asked for; where the page has a
// heading of its own, the bar's copy is a paragraph and was in DM Sans. One bar, two faces. Found by the Commentaries
// section. The export walk reads the face the browser drew (section 84).

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");

describe("the name in the top bar", () => {
  const pieces = read("app/pieces.css");

  for (const [file, marker, spacing] of [
    ["components/mobile/MobileHeader.tsx", "data-tab-topbar", "-0.01em"],
    ["components/nav/MobileTopBar.tsx", "data-mobile-topbar", "-0.005em"],
  ]) {
    it(`${file} draws its h1 by the one rule for titles, at the bar's own spacing`, () => {
      const bar = read(file);
      expect(bar).toContain(marker);
      expect(bar).toContain("<h1");
      // The rule is the sans at 600 (lib/ui/__tests__/titles.test.ts). The bar stays as it was drawn, to the pixel.
      expect(/<h1[^>]*>/.exec(bar)![0]).not.toMatch(/font-(?:serif|heading|bold|medium)/);
      expect(pieces).toContain(`:where([${marker}]) h1 {\n  letter-spacing: ${spacing};`);
    });
  }
});
