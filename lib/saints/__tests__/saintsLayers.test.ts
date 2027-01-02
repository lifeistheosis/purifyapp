// The Saints page in three layers (his word, 2026-12-18 21:31 UTC: "I also want sections where you could scroll left
// to right ... There's going to be one big one. There's going to be rows. And then there's going to be like the
// vertical that just keeps going down"; his yes to the drawing, 22:10 UTC: "The Saints page honestly looks good. I
// like it"). Drawn in docs/plans/v2.1/suggestions/round-10.md, "Item 3, the page in three layers". Every test here
// fails on the page before it, which was a grid of cards.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { SaintRow } from "@/components/saints/SaintRow";
import { getMessages } from "@/lib/i18n";
import { SAINTS } from "@/lib/saints/saints";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

describe("the Saints page in three layers", () => {
  const page = read("components/saints/SaintsBrowser.tsx");
  const at = (marker: string) => {
    const i = page.indexOf(marker);
    expect(i, marker).toBeGreaterThan(0);
    return i;
  };

  it("stands the big card first, then the rows that scroll sideways, then every saint as a row", () => {
    const order = [
      at('<FeaturedSaintCard saint={todays} eyebrowKey="today.saintEyebrow" />'),
      at("{todays ? null : featured.map((s) => ("),
      at("<WeekShelf week={week} />"),
      at('<div data-kind-shelf="">'),
      at("<CenturyTimeline"),
      at("<SaintRows saints={visible} />"),
    ];
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(page).not.toMatch(/<SaintCard\b/);
  });

  it("puts the week and the kinds on the house's rail, so both open at the page's edge with arrows for a mouse", () => {
    expect(read("components/saints/WeekShelf.tsx")).toContain('<ScrollRail as="ul" label={t("widget.thisWeek")} snap className="-mx-5" trackClassName="gap-6 px-5 scroll-px-5 pb-1">');
    expect(page).toContain('<ScrollRail role="group" label={t("saints.byKind")} snap className="-mx-5" trackClassName="gap-3 px-5 scroll-px-5 pb-1">');
  });

  it("names each day of the week once, over its saints, in the reader's language", () => {
    const week = read("components/saints/WeekShelf.tsx");
    expect(week).toContain('new Intl.DateTimeFormat(dateLocale(locale), { weekday: "long" })');
    expect(week.match(/weekday\.format\(/g)).toHaveLength(1);
    expect(week.indexOf("{weekday.format(day)}")).toBeLessThan(week.indexOf("{saints.map((saint) => ("));
    expect(week).toContain('{t("widget.thisWeek")}');
  });

  it("lists every saint as a row whose picture stands on the page's edge, windowed at the row's own height", () => {
    const row = read("components/saints/SaintRow.tsx");
    expect(row).toContain('<ul data-saint-rows="" className="-mx-3 grid grid-cols-1 gap-y-1 md:grid-cols-2 lg:grid-cols-3">');
    expect(row).toContain('<li key={s.slug} className="cv-row">');
    // Measured with every row drawn at five widths and two sizes of letters (app/globals.css, .cv-row).
    expect(read("app/globals.css")).toMatch(/\n\.cv-row \{\n contain-intrinsic-size: auto calc\(70px \* var\(--letters, 1\)\);\n\}\n/);
  });

  // St. Theophilus of Antioch's row said "Feast" and nothing after it (found by Posts, 2026-12-25).
  it("says a saint's feast where they have one, and never the word alone", () => {
    const draw = (slug: string) => {
      const saint = SAINTS.find((s) => s.slug === slug)!;
      return renderToStaticMarkup(h(MessagesProvider, { locale: "en", messages: getMessages("en") } as Parameters<typeof MessagesProvider>[0], h(SaintRow, { saint })));
    };
    expect(draw("apostle-mark")).toMatch(/data-saint-feast=""[^>]*>Feast <span>April\u00a025<\/span>/);
    for (const s of SAINTS.filter((x) => !x.feastDays.length)) expect(draw(s.slug), s.slug).not.toMatch(/data-saint-feast|Feast/);
    expect(SAINTS.some((s) => !s.feastDays.length), "a saint with none, to ask it of").toBe(true);
  });
});
