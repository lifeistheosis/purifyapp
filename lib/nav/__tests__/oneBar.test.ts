import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { litPlace } from "../litPlace";

// His word, 2026-12-02, on the front page and Today side by side: "the ui difference on when you
// click today is very clear. ensure the whole top bar stays consistent no matter the page its on".
// The front page drew a bar of its own (components/nav/Navbar.tsx) and every other page drew
// AppNav: a back arrow where the cross stood, the word moved 51px, fainter links, Today and
// Prayers both lit on Today, a picture where the front page said "Account", a cascade as the bar
// came in, and the links 49px further left on a section's own page, where its "i" joined the
// right-hand group (measured on the main web, 2026-12-02).

const read = (f: string) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const code = (f: string) =>
  read(f)
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "")
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, "");

describe("one place lit on a page", () => {
  const ROOTS = ["/prayers/today", "/bible", "/prayers", "/saints", "/discover", "/history", "/support", "/account"];

  it("is Today alone on Today, not Today and Prayers", () => {
    expect(litPlace("/prayers/today", ROOTS)).toBe("/prayers/today");
  });

  it("is the root a page stands in, the nearest where two hold it, and nothing outside them", () => {
    expect(litPlace("/prayers", ROOTS)).toBe("/prayers");
    expect(litPlace("/prayers/personal/morning", ROOTS)).toBe("/prayers");
    expect(litPlace("/bible/john/1", ROOTS)).toBe("/bible");
    expect(litPlace("/history/fall-of-constantinople", ROOTS)).toBe("/history");
    expect(litPlace("/prayersbook", ROOTS)).toBeNull();
    expect(litPlace("/", ROOTS)).toBeNull();
  });

  it("is the rule of the bar and of the phone's menu alike", () => {
    for (const f of ["components/nav/AppNav.tsx", "components/nav/SiteMenuButton.tsx"]) {
      const c = code(f);
      expect(c, f).toContain("litPlace(pathname, [");
      expect(c, f).not.toContain('pathname.startsWith(href + "/")');
    }
  });
});

describe("the website's one bar", () => {
  it("is drawn by the front page and by every page after it, from one file", () => {
    expect(fs.existsSync(path.join(process.cwd(), "components/nav/Navbar.tsx"))).toBe(false);
    expect(code("app/page.tsx")).toContain("<AppNav />");
    expect(code("components/layout/AppFrame.tsx")).toContain("<AppNav />");
  });

  it("carries the cross and the word on every page, where a back arrow stood on all but one", () => {
    const bar = code("components/nav/AppNav.tsx");
    expect(bar).toMatch(/<Link\s+href="\/"[\s\S]*?<PurifyMark[\s\S]*?Purify\s*<\/Link>/);
    expect(bar).not.toContain('t("common.back")');
  });

  it("is already there when a page arrives: no cascade, and the page change passes under it", () => {
    expect(read("components/nav/AppNav.tsx")).not.toContain("appnav-in");
    expect(read("app/globals.css")).not.toContain("appnav-in");
    expect(code("components/nav/AppNav.tsx")).toContain("data-appnav");
  });

  it("keeps the section's \"i\" a place of its own on every page, so nothing beside it moves", () => {
    const bar = code("components/nav/AppNav.tsx");
    const group = bar.slice(bar.indexOf("{section ? ("), bar.indexOf("<NotificationsButton desktop />"));
    expect(group).toContain('<SectionInfo section={section} className="text-paper/65" />');
    // The empty place is the button's own size (TOP_PLATE, components/nav/topPlate.ts: h-11 w-11).
    expect(group).toContain('<span aria-hidden="true" data-section-info-place="" className="h-11 w-11 shrink-0" />');
    expect(read("components/nav/topPlate.ts")).toContain('"h-11 w-11 inline-flex shrink-0');
  });
});
