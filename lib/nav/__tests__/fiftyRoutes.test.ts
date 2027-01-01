// The fifty's website addresses (2.1, his yes of 2026-12-14; docs/plans/suggestions/2026-12-14-fifty.md).
//  2. /today and /you answered "not in our index": Today and You are tabs in the apps, so readers type them.
//  3. /premium: every Plus link has opened /pricing since the minimalist batch's item 7, but the sitemap
//     still listed the older page, so search results sent readers there.
// 19. The website's Today had a back arrow to Prayers, though Today is a place of the top bar.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");
const code = (p: string) =>
  read(p)
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "")
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, "");

const forwards = new Map(
  [...code("next.config.ts").matchAll(/\{\s*source: "([^"]+)",\s*destination: "([^"]+)"/g)].map((m) => [m[1], m[2]]),
);

describe("the addresses readers type", () => {
  it("opens Today at /today and the account at /you", () => {
    expect(forwards.get("/today")).toBe("/prayers/today");
    expect(forwards.get("/you")).toBe("/account");
  });

  it("sends /premium to /pricing, and the sitemap lists /pricing alone", () => {
    expect(forwards.get("/premium")).toBe("/pricing");
    const sitemap = code("app/sitemap.ts");
    expect(sitemap).not.toContain('"/premium"');
    expect(sitemap).toContain('"/pricing"');
  });

  // Note N81: the page for language editors still said that Purify is in English and German.
  it("sends /language-editor to the contact page, with no page left behind it and no link to it", () => {
    expect(forwards.get("/language-editor")).toBe("/support/contact");
    expect(existsSync(join(process.cwd(), "app/(app)/language-editor"))).toBe(false);
    expect(code("components/i18n/LocaleMenu.tsx")).not.toContain("language-editor");
    expect(code("components/i18n/LocaleMenu.tsx")).toContain('href="/support/contact"');
  });

  it("forwards only to pages that exist", () => {
    for (const page of ["prayers/today/page.tsx", "account/(you)/page.tsx", "pricing/page.tsx"]) {
      expect(read(`app/(app)/${page}`).length).toBeGreaterThan(0);
    }
  });
});

describe("Today on the website is a place, not a page of Prayers", () => {
  it("draws its way back in the apps alone", () => {
    const page = code("app/(app)/prayers/today/page.tsx");
    expect(page).toContain("back={IS_STATIC_EXPORT || undefined}");
    // Its corner keeps the website's mark, home, as every other page of the site has it (his word "do recommended").
    expect(page).toContain("brand={!IS_STATIC_EXPORT}");
    const bar = read("components/nav/MobileTopBar.tsx");
    expect(bar).toContain("brand && !back ? (");
    expect(bar).toContain("{backControl ?? brandControl}");
    expect(page).not.toMatch(/<MobileTopBar[^>]*\sback\s/);
  });
});
