// The footer's Today is the Today screen, as the bar's Today is (his word, 2026-11-29: "the today
// button sends you to the calendar rather then the today screen"). It went to /calendar.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

describe("each place once in the footer (2.1, his yes of 2026-12-14 to the minimalist batch, 7)", () => {
  it("links no place twice", () => {
    const hrefs = [...read("components/layout/Footer.tsx").matchAll(/\{ label: [^}]*?, href: "([^"]+)"/g)].map((m) => m[1]);
    expect(hrefs.length).toBeGreaterThan(20);
    expect(hrefs.filter((h, i) => hrefs.indexOf(h) !== i)).toEqual([]);
  });

  // The fifty, 45 (his yes of 2026-12-14): the Old Testament, the New Testament and Search were three
  // addresses and one page (/bible#ot, /bible#nt, /bible), which the line above let through.
  it("opens no page twice, a place on a page counting as the page", () => {
    const pages = [...read("components/layout/Footer.tsx").matchAll(/\{ label: [^}]*?, href: "([^"]+)"/g)].map((m) => m[1].split("#")[0]);
    expect(pages.filter((p, i) => pages.indexOf(p) !== i)).toEqual([]);
  });

  it("sends no link through a forward", () => {
    const hrefs = [...read("components/layout/Footer.tsx").matchAll(/\{ label: [^}]*?, href: "([^"]+)"/g)].map((m) => m[1]);
    const forwards = [...read("next.config.ts").matchAll(/\{\s*source: "([^"]+)",\s*destination: "[^"]+"/g)].map((m) => m[1]);
    expect(forwards.length).toBeGreaterThan(3);
    expect(hrefs.filter((h) => forwards.includes(h))).toEqual([]);
  });
});

describe("Today in the footer", () => {
  it("goes where the bar's Today goes", () => {
    const bar = read("components/nav/siteNav.ts").match(/key: "today", label: t\("nav\.today"\), href: "([^"]+)"/)?.[1];
    expect(bar).toBe("/prayers/today");
    const footer = [...read("components/layout/Footer.tsx").matchAll(/label: t\("nav\.today"\), href: "([^"]+)"/g)].map((m) => m[1]);
    expect(footer).toEqual([bar]);
  });
});
