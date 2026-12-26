// The fifty, 36 (his yes of 2026-12-14): the Saints page opened on a paragraph, a search and the Mother of
// God's card, the same whatever the day. It opens on the saint of the day, from the reader's calendar, with
// the Theotokos pinned under it and then the list.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

describe("the Saints page opens on the saint of the day", () => {
  const browser = read("components/saints/SaintsBrowser.tsx");

  it("finds the day's saint on the reader's own calendar, a saint with a page here and not the Theotokos twice", () => {
    expect(browser).toContain("const day = useChurchDay();");
    expect(browser).toContain("const todaySlug = day?.headlineSaint?.slug ?? null;");
    expect(browser).toContain("saints.find((s) => s.slug === todaySlug && !s.featured)");
  });

  it("draws it first, named as Today's Saint, before the pinned card and the list", () => {
    const at = (s: string) => browser.indexOf(s);
    expect(browser).toContain('<FeaturedSaintCard saint={todays} eyebrowKey="today.saintEyebrow" />');
    expect(at("data-saints-today")).toBeGreaterThan(-1);
    // Alone at the top since Suggestions round 2, 1A (his yes, 2026-12-18): the Theotokos's card stands only
    // on a day with no saint of the day here.
    expect(at("data-saints-today")).toBeLessThan(at("{todays ? null : featured.map((s) => ("));
    expect(read("components/saints/FeaturedSaintCard.tsx")).toContain('eyebrowKey = "saints.motherOfGod"');
  });

  it("stands once: out of the grid while it leads, and its line says his, her or their life", () => {
    // With a saint of the day leading, the Theotokos stands in the list with the rest (round 2, 1A).
    expect(browser).toContain("saints.filter((s) => (todays ? true : !s.featured) && s.slug !== todays?.slug)");
    const card = read("components/saints/FeaturedSaintCard.tsx");
    expect(card).toContain('byPronoun(saint.pronoun, { his: "saints.readHisLife", her: "saints.readHerLife", their: "saints.readTheirLife" })');
    expect(card).not.toContain('<T k="saints.readHerLife" />');
  });

  it("says the byname once: above the name, and not again in the line under it", () => {
    const card = read("components/saints/FeaturedSaintCard.tsx");
    expect(card).toContain(".filter((part) => part && part.toLowerCase() !== byname)");
    expect(card).toContain("{epithet}");
    expect(card).not.toContain("{saint.epithet}");
  });
});
