import { createElement as h, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { ArtPlate } from "@/components/prayers/ArtPlate";
import { PrayerBookContents } from "@/components/prayers/PrayerBookContents";
import { getMessages } from "@/lib/i18n";
import { AKATHISTS_HREF } from "@/lib/prayers/akathists";
import { hoursTimeline } from "@/lib/prayers/dayTimeline";
import { HOUR_STARTS } from "@/lib/prayers/hourNow";
import { serviceArt } from "@/lib/prayers/serviceArt";

/**
 * Gate 2.0-2, the motion walk with motion on, 2026-12-05, at the Sixth Hour: on
 * Prayers, the prayer book's row "The Hours, The Sixth Hour · this hour" opened
 * /prayers/hours/, where the same icon stands on the Sixth Hour's plate, and no
 * View Transition carried it ("it ran (root), (tab-bar)"). The pieces and the
 * Practices tiles that open the same page carried it; the book's row wore no
 * name to carry (components/prayers/PrayerBookContents.tsx, IconRow). A card
 * that opens its own page carries its picture into it (CLAUDE.md, "Every page
 * switch is a transition"; lib/ui/routeMotion.ts, "A picture that leads to its
 * own page").
 *
 * Gate 2.0-1 walked the same row at the First Hour and passed it. The walk asks
 * a card's picture to carry only when it is at least 64px each way
 * (scripts/motion-walk.mjs), and the row's plate is 30 by 40 with its icon
 * zoomed inside it (lib/prayers/iconCrops.ts): the First Hour's Pantocrator 1.5
 * times, 45 by 60, too small to be asked; the Sixth Hour's Crucifixion 2.2
 * times, 66 by 88. So the walk saw the fault at the Sixth Hour alone, and the
 * row carried nothing at any Hour.
 */

type ProviderProps = Parameters<typeof MessagesProvider>[0];
const draw = (node: ReactNode) => renderToStaticMarkup(h(MessagesProvider, { locale: "en", messages: getMessages("en") } as ProviderProps, node));

/** A row of the book by its address: its opening tag and what it holds, up to its end. */
const rowOf = (book: string, href: string) => {
  const at = book.indexOf(`href="${href}"`);
  return at < 0 ? "" : book.slice(book.lastIndexOf("<a ", at), book.indexOf("</a>", at));
};
/** The row's plate, the icon's frame. */
const plateOf = (row: string) => /<span aria-hidden="true"[^>]*class="book-plate[^"]*"/.exec(row)?.[0] ?? "";

describe("the prayer book's icon rows carry their icon into the page they open", () => {
  it("the Hours' row, at every Hour, into that Hour's own plate on the Hours' page", () => {
    const onHoursPage = hoursTimeline().map((slot) => slot.id);
    for (const { slug } of HOUR_STARTS) {
      const src = serviceArt(slug).src;
      expect(plateOf(rowOf(draw(h(PrayerBookContents, { hourNow: slug })), "/prayers/hours")), slug).toContain(`data-carry="${src}"`);
      // The Hours' page draws a plate for each Hour (components/prayers/DayTimeline.tsx), and that plate takes it.
      expect(onHoursPage, slug).toContain(slug);
      expect(draw(h(ArtPlate, { id: slug, size: "sm" })), slug).toContain(`data-carry-into="${src}"`);
    }
  });

  it("the akathists' row, into the Theotokos's plate on the akathist's own page", () => {
    const theotokos = serviceArt("akathist-theotokos").src;
    // While there is one akathist the row opens it, and no list (2.1, his word of 2026-12-11).
    expect(AKATHISTS_HREF).toBe("/prayers/akathists/theotokos");
    expect(plateOf(rowOf(draw(h(PrayerBookContents, { hourNow: "third-hour" })), AKATHISTS_HREF))).toContain(`data-carry="${theotokos}"`);
    // Its page heads with <ArtPlate id={rule.id} /> (components/prayers/service/ServiceHeader.tsx), the akathist's id.
    expect(draw(h(ArtPlate, { id: "akathist-theotokos", size: "sm" }))).toContain(`data-carry-into="${theotokos}"`);
  });

  it("before the page knows the hour the Hours' row has no icon, and nothing to carry", () => {
    const plate = plateOf(rowOf(draw(h(PrayerBookContents, { hourNow: null })), "/prayers/hours"));
    expect(plate).toMatch(/^<span aria-hidden="true"/);
    expect(plate).not.toContain("data-carry");
    expect(rowOf(draw(h(PrayerBookContents, { hourNow: null })), "/prayers/hours")).not.toContain("<img");
  });
});

describe("a prayer's row at a phone's larger letters", () => {
  it("puts the minutes under a name whose one long word needs the row, and never over it", () => {
    const book = draw(h(PrayerBookContents, { hourNow: "third-hour" }));
    const rows = [...book.matchAll(/<span class="([^"]*)"><span class="([^"]*)">[^<]*<\/span><span class="([^"]*)"><span data-book-length="">/g)];
    expect(rows.length).toBeGreaterThan(10);
    for (const [, row, name, length] of rows) {
      expect(row.split(" ")).toEqual(expect.arrayContaining(["flex-wrap", "gap-x-2"]));
      // A name that may shrink below its longest word never sends the minutes down.
      expect(name.split(" ")).toContain("flex-1");
      expect(name.split(" ")).not.toContain("min-w-0");
      expect(length.split(" ")).toContain("ms-auto");
    }
  });
});
