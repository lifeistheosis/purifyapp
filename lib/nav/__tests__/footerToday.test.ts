// The footer's Today is the Today screen, as the bar's Today is (his word, 2026-11-29: "the today
// button sends you to the calendar rather then the today screen"). It went to /calendar.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { Footer } from "@/components/layout/Footer";
import { toldVersion } from "@/lib/whatsNew/opens";
import { CURRENT_VERSION } from "@/lib/whatsNew/version";

vi.mock("@/components/i18n/MessagesProvider", () => ({ useTranslate: () => ({ t: (k: string) => k, locale: "en" }) }));
vi.mock("@/components/i18n/LocaleSwitcher", () => ({ LocaleSwitcher: () => null }));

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

// 2.1's website goes up before January 1 and says nothing of 2.1 until then (2026-12-26): the footer said the build's own
// number on every page from the push.
describe("the version in the footer's last line", () => {
  const OPENS = Date.parse(JSON.parse(read("data/library/new.json")).opens);
  const drawn = () => renderToStaticMarkup(createElement(Footer));

  it("is the one before this until this version's day, in the page as sent", () => {
    expect(toldVersion(OPENS - 1)).not.toBe(CURRENT_VERSION);
    expect(toldVersion(OPENS)).toBe(CURRENT_VERSION);
    expect(drawn()).toContain(`· ${toldVersion(0)} ·`);
    expect(drawn()).not.toContain(`· ${CURRENT_VERSION} ·`);
  });

  it("asks the reader's own clock, and names no build number of its own", () => {
    const footer = read("components/layout/Footer.tsx");
    expect(footer).toContain("const version = useSyncExternalStore(never, told, before);");
    expect(footer).not.toContain("CURRENT_VERSION");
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
