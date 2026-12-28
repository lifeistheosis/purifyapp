import { readdirSync, readFileSync } from "node:fs";

import { afterEach, describe, expect, it, vi } from "vitest";

import { allChapterParams } from "@/lib/bible/books";
import { bookmarkHref, bookmarkKey, type Bookmark } from "@/lib/bookmarks";
import { eventParams } from "@/lib/history/events";
import { getAkathist, listAkathists } from "@/lib/prayers/akathists";
import { getHour, listHours } from "@/lib/prayers/hours";
import { getRuleMeta, planIdParams } from "@/lib/prayers/rules";
import type { Rule } from "@/lib/prayers/types";
import { SAINTS } from "@/lib/saints/saints";
import { WALKTHROUGHS } from "@/lib/walkthroughs";

// The saint kind, added 2026-09-25 after a reader asked for a way to keep a
// saint "so you don't have to search each time". These two functions are the
// whole of what makes a bookmark findable and unique, and neither had a test.

const base = { id: "a", addedAt: 1, label: "St. Anthony the Great" };

const saint = (over: Partial<Bookmark> = {}): Bookmark =>
  ({ ...base, kind: "saint", saintSlug: "anthony-the-great", ...over }) as Bookmark;

describe("the saint bookmark", () => {
  it("links to the saint's own page", () => {
    expect(bookmarkHref(saint())).toBe("/saints/anthony-the-great");
  });

  it("is the same bookmark however it was labelled or when it was added", () => {
    // dedupe() collapses on this key, so a saint saved twice, or saved on a
    // second device with a different label, must still be one entry.
    const a = saint({ id: "a", addedAt: 1, label: "St. Anthony the Great" });
    const b = saint({ id: "b", addedAt: 99, label: "Anthony" });
    expect(bookmarkKey(a)).toBe(bookmarkKey(b));
  });

  it("is a different bookmark from another saint", () => {
    expect(bookmarkKey(saint())).not.toBe(
      bookmarkKey(saint({ saintSlug: "basil-the-great" })),
    );
  });

  it("never collides with a saved passage from the same saint's writings", () => {
    // Saving the saint and saving one of their sections are two different
    // acts, and removing one must not remove the other.
    const section = {
      ...base,
      kind: "writing-section",
      saintSlug: "anthony-the-great",
      saintName: "St. Anthony the Great",
      workSlug: "letters",
      workTitle: "Letters",
      sectionN: 1,
      sectionTitle: "Letter I",
    } as Bookmark;
    expect(bookmarkKey(saint())).not.toBe(bookmarkKey(section));
  });
});

// A prayer kept from an Hour, from Compline or from the Akathist opened
// nothing from Saved until 2.1: its address was made by hand, and wrong. So
// every kind is held to the pages there are, by the lists the pages themselves
// are built from (each page's generateStaticParams).

const ruleFile = (file: string) => JSON.parse(readFileSync(`data/prayers/${file}`, "utf8")) as Rule;

/** Every page of prayer a prayer can be kept on, with the rule it shows. */
const PRAYER_PAGES: { page: string; rule: Rule }[] = [
  { page: "/prayers/morning", rule: ruleFile(getRuleMeta("morning")!.file!) },
  { page: "/prayers/evening", rule: ruleFile(getRuleMeta("evening")!.file!) },
  ...planIdParams().map(({ planId }) => ({ page: `/prayers/${planId}`, rule: ruleFile(getRuleMeta(planId)!.file!) })),
  ...listHours().map(({ slug }) => ({ page: `/prayers/hours/${slug}`, rule: getHour(slug)! })),
  ...listAkathists().map(({ slug }) => ({ page: `/prayers/akathists/${slug}`, rule: getAkathist(slug)! })),
];

const kept = (fields: object) => ({ ...base, ...fields }) as Bookmark;
const keptPrayer = (ruleId: string, prayerId: string) => kept({ kind: "prayer", ruleId, prayerId });

describe("a prayer kept in Saved", () => {
  it("opens at its place on the page it was kept from, on every page of prayer", () => {
    for (const { page, rule } of PRAYER_PAGES) {
      expect(rule.prayers.length, page).toBeGreaterThan(0);
      for (const p of rule.prayers) expect(bookmarkHref(keptPrayer(rule.id, p.id))).toBe(`${page}#${p.id}`);
    }
  });

  it("leaves no rule of prayer out, in any language it is written in", () => {
    const pages = new Set(PRAYER_PAGES.map((x) => x.page));
    for (const dir of ["rules", "hours", "akathists"]) {
      for (const f of readdirSync(`data/prayers/${dir}`).filter((x) => x.endsWith(".json"))) {
        expect(pages, `${dir}/${f}`).toContain(bookmarkHref(keptPrayer(ruleFile(`${dir}/${f}`).id, "x")).split("#")[0]);
      }
    }
  });
});

describe("whatever is kept in Saved", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("opens a page the apps have", () => {
    // Inside the apps, where a page that is not in the bundle is not there at all.
    vi.stubGlobal("window", { Capacitor: { isNativePlatform: () => true, getPlatform: () => "ios" } });
    const works = SAINTS.flatMap((s) => s.works.map((w) => ({ saintSlug: s.slug, workSlug: w.slug })));
    const walks = Object.values(WALKTHROUGHS).flatMap((w) => w.chapters.map((c) => ({ book: w.book, chapter: c.n })));
    const pages = new Set([
      ...PRAYER_PAGES.map((x) => x.page),
      ...allChapterParams().map((c) => `/bible/${c.book}/${c.chapter}`),
      ...SAINTS.map((s) => `/saints/${s.slug}`),
      ...works.map((w) => `/saints/${w.saintSlug}/${w.workSlug}`),
      ...eventParams().map((e) => `/history/${e.slug}`),
      ...walks.map((w) => `/walkthroughs/${w.book}/${w.chapter}`),
      "/shop/icons/detail",
    ]);

    // One list for each kind: a new kind is a type error here until it has one.
    const every: Record<Bookmark["kind"], object[]> = {
      "bible-verse": allChapterParams().map((c) => ({ ...c, verse: 1 })),
      "bible-chapter": allChapterParams(),
      "writing-section": works.map((w) => ({ ...w, sectionN: 1 })),
      prayer: PRAYER_PAGES.map((x) => ({ ruleId: x.rule.id, prayerId: x.rule.prayers[0].id })),
      "prayer-rule": PRAYER_PAGES.map((x) => ({ ruleId: x.rule.id, href: x.page })),
      "history-event": eventParams().map((e) => ({ eventSlug: e.slug })),
      saint: SAINTS.map((s) => ({ saintSlug: s.slug })),
      product: [{ productSlug: "a-piece-published-yesterday" }],
      "walkthrough-card": walks.map((w) => ({ ...w, cardId: "a" })),
    };
    for (const [kind, list] of Object.entries(every)) {
      expect(list.length, kind).toBeGreaterThan(0);
      const lost = list.map((fields) => bookmarkHref(kept({ kind, ...fields }))).filter((href) => !pages.has(href.split(/[?#]/)[0]));
      expect(lost, kind).toEqual([]);
    }
  });
});
