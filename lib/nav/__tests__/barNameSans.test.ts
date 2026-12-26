// The name in a phone's top bar is in the app's sans on every page (2.1; "one top bar on every page", his yes of
// 2026-12-26). Where that name is the page's own h1 (the prayer rope, Settings, the Calendar, the reading room), the
// sitewide heading rule of app/globals.css drew it in Lora at 700, over the `font-sans` it asks for; where the page has a
// heading of its own, the bar's copy is a paragraph and was in DM Sans. One bar, two faces. Found by the Commentaries
// section. The export walk reads the face the browser drew (section 84).

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");

/** Every rule of the stylesheet that stands outside a layer: its selectors, what it sets, and where it stands. */
function unlayered(css: string): { selectors: string[]; body: string; at: number }[] {
  const bare = css.replace(/\/\*[\s\S]*?\*\//g, (c) => " ".repeat(c.length));
  const rules: { selectors: string[]; body: string; at: number }[] = [];
  const open: string[] = [];
  let from = 0;
  for (let i = 0; i < bare.length; i++) {
    if (bare[i] === "{") {
      open.push(bare.slice(from, i).trim());
      from = i + 1;
    } else if (bare[i] === "}") {
      const head = open.pop() ?? "";
      if (!head.startsWith("@") && !open.some((h) => h.startsWith("@layer"))) rules.push({ selectors: head.split(",").map((s) => s.trim()), body: bare.slice(from, i), at: i });
      from = i + 1;
    } else if (bare[i] === ";" && !open.length) from = i + 1;
  }
  return rules;
}

describe("the name in the top bar", () => {
  const rules = unlayered(read("app/globals.css"));
  const site = rules.find((r) => r.selectors.includes("h1") && /font-family:\s*var\(--font-heading\)/.test(r.body));

  it("would be in the serif by the sitewide rule, which no utility class beats", () => {
    expect(site).toBeDefined();
    expect(site?.body).toMatch(/font-weight:\s*700/);
  });

  for (const [file, marker] of [
    ["components/mobile/MobileHeader.tsx", "[data-tab-topbar]"],
    ["components/nav/MobileTopBar.tsx", "[data-mobile-topbar]"],
  ]) {
    it(`${file} draws its h1 in the sans, at 600`, () => {
      const bar = read(file);
      expect(bar).toContain(marker.slice(1, -1));
      expect(bar).toContain("<h1");
      const own = rules.filter((r) => r.selectors.includes(`${marker} h1`) && /font-family:/.test(r.body));
      expect(own.length, `${marker} h1 has no face of its own: the bar's name is in Lora`).toBeGreaterThan(0);
      for (const r of own) {
        expect(r.body).toMatch(/font-family:\s*var\(--font-sans\)/);
        expect(r.body).toMatch(/font-weight:\s*600/);
      }
    });
  }
});
