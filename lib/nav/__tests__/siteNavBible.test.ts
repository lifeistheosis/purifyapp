// The website's Bible link opens straight into the book, as the app's tab has
// since 1.8 (his word, 2026-11-29: "https://purifyapp.net/bible make it so that
// when you click the bible it leads you straight into a book (similarly to how
// the app does it)"). The chapter the reader left, at the verse, or John 1 for a
// reader who has read nothing (lib/bible/lastRead.ts); /bible, the whole list,
// stays the section's root, lit for every page of the Bible.
//
// What a reader would notice if this broke: a click on Bible in the website's
// header, its menu or the home page's header lands on the list of books again,
// or Bible is no longer lit while a chapter is read.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { bibleTabHref, FIRST_PLACE_HREF } from "@/lib/bible/lastRead";

const read = (rel: string) => readFileSync(join(process.cwd(), rel), "utf8");

describe("the website's Bible link", () => {
  it("opens the reader's place from the shared list, its root still /bible", () => {
    const nav = read("components/nav/siteNav.ts");
    expect(nav).toContain("const bibleHref = useBibleTabHref();");
    expect(nav).toContain('{ key: "bible", label: t("nav.bible"), href: "/bible", open: bibleHref }');
  });

  it("is followed by the header, its menu and the phone's menu, each lit by the root", () => {
    const header = read("components/nav/AppNav.tsx");
    expect(header.match(/href=\{it\.open \?\? it\.href\}/g)).toHaveLength(2);
    expect(header).toContain("isActive(it.href)");
    const menu = read("components/nav/SiteMenuButton.tsx");
    expect(menu).toContain("href={it.open ?? it.href}");
    expect(menu).toContain("isActive(it.href)");
    for (const file of ["components/nav/AppNav.tsx", "components/nav/SiteMenuButton.tsx"]) {
      expect(read(file), file).toContain("alreadyAtPlace(pathname, it.open)");
    }
  });

  it("is followed by the home page's own header", () => {
    const home = read("components/nav/Navbar.tsx");
    expect(home).toContain('{ key: "bible", label: t("nav.bible"), href: "/bible", open: bibleHref }');
    expect(home).toContain("href={item.open ?? item.href}");
    expect(home).toContain("href={it.open ?? it.href}");
  });

  it("opens John 1 for a reader who has read nothing", () => {
    expect(bibleTabHref(null)).toBe(FIRST_PLACE_HREF);
    expect(FIRST_PLACE_HREF).toBe("/bible/john/1");
  });
});
