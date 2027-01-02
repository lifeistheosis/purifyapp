// The journal wrote our own end mark. A reading that runs on into the next
// chapter ends its first run at END_OF_CHAPTER (999, lib/calendar/
// officialReadings.ts), and today's page built its label from that number:
// "Epistle · 1 Timothy 3:14-999", on 94 of the next 365 days (found by Posts,
// 2026-12-28). It prints the reading's own reference now, as Today does, and a
// page kept from the old label is named by its first verse, never by a guess.

import { createElement, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import type { ChurchDay } from "@/lib/calendar/churchDay";

const at = vi.hoisted(() => ({ day: null as unknown }));
vi.mock("@/lib/calendar/useChurchDay", () => ({ useChurchDayAtOnce: () => at.day as ChurchDay }));
// The rows are drawn once the page is the reader's own: here it is from the first frame.
vi.mock("@/lib/useMounted", () => ({ useMounted: () => true }));

import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { BeginFrom } from "@/components/journal/BeginFrom";
import { useSourceLabel } from "@/components/journal/useSourceLabel";
import { localBookNames, referenceIn } from "@/lib/bible/books";
import { churchDayOf } from "@/lib/calendar/churchDay";
import { END_OF_CHAPTER } from "@/lib/calendar/officialReadings";
import { getMessages } from "@/lib/i18n";
import type { JournalSource } from "@/lib/journal/entries";
import { verseBlock } from "@/lib/journal/page";

import { READING_KIND_KEY, readingVerses, verseSpan } from "../churchDay";

const draw = (what: ReactElement, lang = "en") =>
  renderToStaticMarkup(createElement(MessagesProvider, { locale: lang, messages: getMessages(lang) } as Parameters<typeof MessagesProvider>[0], what));

/** The readings a page may be begun from, as a reader reads them: what it is, then where. */
const rows = (day: ChurchDay, lang = "en") => {
  at.day = day;
  const out = draw(createElement(BeginFrom, { onBegin: () => {} }), lang);
  return [...out.matchAll(/data-journal-from="reading"[\s\S]*?class="ui-words">([^<]*)<small>([\s\S]*?)<\/small>/g)].map((m) => `${m[1]} · ${m[2].replace(/<[^>]+>/g, "")}`);
};

function Kept({ source }: { source: JournalSource }) {
  return createElement("p", null, useSourceLabel().sourceLabel(source));
}
const kept = (source: JournalSource, lang = "en") => draw(createElement(Kept, { source }), lang).replace(/<\/?p>/g, "");

const START = [2026, 11, 28] as const;
const year = Array.from({ length: 365 }, (_, i) => new Date(START[0], START[1], START[2] + i, 12));
const marked = (words: string) => words.split(/\D+/).includes(String(END_OF_CHAPTER));

describe("the journal never writes our own end mark", () => {
  it.each(["new", "old"] as const)("on the %s calendar, for the next 365 days: today's page, and a page begun from it", (style) => {
    let runsOn = 0;
    for (const date of year) {
      const day = churchDayOf(date, style);
      const seen = rows(day);
      expect(seen.length, date.toDateString()).toBe(day.readings.length);
      day.readings.forEach((r, i) => {
        if (r.to === END_OF_CHAPTER) runsOn += 1;
        // As Today prints it, whole.
        expect(seen[i].endsWith(` · ${r.label}`), `${seen[i]} on ${date.toDateString()}`).toBe(true);
        expect(marked(seen[i]), seen[i]).toBe(false);
        const page = kept({ type: "reading", kind: r.kind, book: r.book, chapter: r.chapter, from: r.from, to: r.to, label: seen[i] });
        expect(marked(page), page).toBe(false);
        // The page kept is named as the row that began it; a composite of
        // several books (the Gospels of the Passion) by its first run.
        if (!r.label.includes(";")) expect(page).toBe(seen[i]);
      });
    }
    // The walk truly met them.
    expect(runsOn).toBeGreaterThan(80);
  }, 60_000);

  it("in the reader's own language, on the first such day", () => {
    const day = churchDayOf(new Date(2027, 0, 2, 12), "new");
    const r = day.readings.find((x) => x.to === END_OF_CHAPTER)!;
    expect(r.label).toBe("1 Timothy 3:14-4:5");
    for (const lang of ["en", "el", "ar", "ro"]) {
      const m = getMessages(lang) as Record<string, string>;
      const want = `${m[READING_KIND_KEY[r.kind]]} · ${referenceIn(r.label, r.book, localBookNames((k) => m[k] ?? k))}`;
      expect(rows(day, lang)).toContain(want);
      expect(want).toMatch(/ 3:14-4:5$/);
      // Kept in English, read in another language: its book in that one's name.
      expect(kept({ type: "reading", kind: r.kind, book: r.book, chapter: r.chapter, from: r.from, to: r.to, label: "Epistle · 1 Timothy 3:14-4:5" }, lang)).toBe(want);
    }
  });
});

describe("a page already kept", () => {
  const page = (from: number, to: number, label: string): JournalSource => ({ type: "reading", kind: "epistle", book: "1-timothy", chapter: 3, from, to, label });

  it("from the old label is named by its first verse alone", () => {
    expect(kept(page(14, END_OF_CHAPTER, "Epistle · 1 Timothy 3:14-999"))).toBe("Epistle · 1 Timothy 3:14");
    expect(kept(page(14, END_OF_CHAPTER, ""))).toBe("Epistle · 1 Timothy 3:14");
  });

  it("from a reading inside one chapter reads as it did", () => {
    expect(kept(page(1, 13, "Epistle · 1 Timothy 3:1-13"))).toBe("Epistle · 1 Timothy 3:1-13");
    expect(kept(page(1, 13, ""))).toBe("Epistle · 1 Timothy 3:1-13");
    expect(kept(page(16, 16, "Epistle · 1 Timothy 3:16"))).toBe("Epistle · 1 Timothy 3:16");
  });

  it("takes a reference from its label only when the label ends in one, of one book", () => {
    const run = { chapter: 26, from: 2, to: 20 };
    expect(readingVerses({ ...run, label: "Gospel · Matthew 26:2-20; John 13:3-17; Matthew 26:40-27:2" })).toBe("26:2-20");
    expect(readingVerses({ chapter: 8, from: 41, to: 56, label: "Gospel · Luke 8:41-56, 9:1-5" })).toBe("8:41-56, 9:1-5");
    expect(readingVerses({ ...run, label: "Matthew" })).toBe("26:2-20");
    expect(readingVerses(run)).toBe("26:2-20");
  });

  it("the mark is not a verse anywhere else in the journal: a span drops it, a verse card refuses it", () => {
    expect(verseSpan(14, END_OF_CHAPTER)).toBe("14");
    expect(verseBlock("1-timothy", 3, 14, END_OF_CHAPTER)).toBeNull();
  });
});
