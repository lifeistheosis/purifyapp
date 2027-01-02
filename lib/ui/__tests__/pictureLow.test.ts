import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { councilPicture } from "@/lib/councils/page";
import { SAINT_HEROES } from "@/lib/saints/heroes";
import { isPictureLow } from "@/lib/ui/pictureLow";

/** No button over a face (note N57, January 2, 2027): docs/plans/update-notes/system/checks/under.mjs shows each page's top. */
const read = (rel: string) => readFileSync(join(process.cwd(), rel), "utf8");
const listed = [...read("lib/ui/pictureLow.ts").matchAll(/"(\/(saints|councils)\/([a-z-]+))"/g)].map((m) => ({ to: m[1], kind: m[2], slug: m[3] }));

describe("a picture with a face under the bar's buttons", () => {
  it("is a page that opens on a wide picture, each of them", () => {
    expect(listed.length).toBeGreaterThan(0);
    for (const { to, kind, slug } of listed) {
      expect(isPictureLow(to)).toBe(true);
      expect(Boolean(kind === "saints" ? SAINT_HEROES[slug] : councilPicture(slug, false)), to).toBe(true);
    }
    expect(isPictureLow("/saints/apostle-paul")).toBe(false);
  });

  it("begins lower on a phone alone, under the phone's own status bar too", () => {
    const css = read("app/pieces.css");
    expect(css).toMatch(/@media \(max-width: 767\.98px\) \{\s*\.picture-low \{/);
    expect(css).toMatch(/html\.is-native \.picture-low \{\s*--bar: calc\(3rem \+ var\(--inset-top\)\);/);
    expect(read("components/saints/SaintHeroPicture.tsx")).toContain('low && "picture-low"');
    expect(read("components/councils/CouncilHero.tsx")).toContain('low && "picture-low');
  });
});
