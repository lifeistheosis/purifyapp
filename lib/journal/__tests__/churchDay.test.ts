// The journal by the Church's day (1.9, docs/1.9-build/JOURNAL.md): each day
// of the journal is headed by what the Church keeps on it, by the reader's
// calendar, and today's page offers the day's readings to write from.
//
// The values below were read from the app's own calendar
// (lib/calendar/orthodox.ts) and checked against the menologion: on the New
// Calendar 8 November is the Synaxis of the Archangel Michael, which the Old
// Calendar keeps thirteen days later, so its 8 November is St Demetrius
// (26 October).

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import en from "@/lib/i18n/messages/en.json";

import { churchDayLine, dayFromKey, READING_KIND_KEY, verseSpan } from "../churchDay";

const noon = (key: string) => dayFromKey(key)!;
const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

describe("what the Church keeps on a day", () => {
  it("names the feast first, on the day the reader's calendar keeps", () => {
    expect(churchDayLine(noon("2026-11-08"), "new")).toEqual({
      headline: "Synaxis of the Holy Archangel Michael and All the Bodiless Powers",
      fast: null,
    });
    expect(churchDayLine(noon("2026-11-08"), "old").headline).toBe("Great-martyr Demetrius the Myrrh-Streaming");
    expect(churchDayLine(noon("2026-12-25"), "new").headline).toBe(
      "Nativity According to the Flesh of Our Lord, God, and Savior Jesus Christ",
    );
  });

  it("names the first saint on a day without a feast", () => {
    expect(churchDayLine(noon("2026-11-07"), "new").headline).toBe("33 Martyrs of Melitene");
    expect(churchDayLine(noon("2026-11-06"), "new").headline).toBe("St. Paul the Confessor, Archbishop of Constantinople");
  });

  it("names the fast only on a day that keeps one", () => {
    // A Friday: the year's Wednesday and Friday fast.
    expect(churchDayLine(noon("2026-11-06"), "new").fast).toMatchObject({ kind: "wine-oil", ruleId: "fridayFast" });
    // A Saturday, and the Nativity, which is fast-free: no fast named.
    expect(churchDayLine(noon("2026-11-07"), "new").fast).toBeNull();
    expect(churchDayLine(noon("2026-12-25"), "new").fast).toBeNull();
    // The Nativity Fast on a Tuesday: fish allowed, still a fast.
    expect(churchDayLine(noon("2026-11-17"), "new").fast).toMatchObject({ kind: "fish", ruleId: "nativityWeekday" });
    // The same civil day on the Old Calendar is before its Nativity Fast.
    expect(churchDayLine(noon("2026-11-17"), "old").fast).toBeNull();
    // The first Wednesday of Great Lent, 2027.
    expect(churchDayLine(noon("2027-03-17"), "new").fast).toMatchObject({ kind: "strict", ruleId: "lentStrict" });
  });

  it("every fast it can name has a label in English", () => {
    const keys = Object.keys(en).filter((k) => /^calendar\.fast\.[^.]+\.label$/.test(k));
    expect(keys.length).toBeGreaterThan(5);
    for (const day of ["2026-11-06", "2026-11-17", "2027-03-17"]) {
      const fast = churchDayLine(noon(day), "new").fast!;
      expect(en).toHaveProperty([`calendar.fast.${fast.ruleId}.label`]);
    }
  });
});

describe("a day's key and a passage's verses", () => {
  it("reads a day's key as its local date at noon, and refuses anything else", () => {
    const d = dayFromKey("2026-11-08")!;
    expect([d.getFullYear(), d.getMonth(), d.getDate(), d.getHours()]).toEqual([2026, 10, 8, 12]);
    expect(dayFromKey("undated")).toBeNull();
    expect(dayFromKey("2026-11-8")).toBeNull();
  });

  it("names a passage's verses as a reference does", () => {
    expect(verseSpan(41, 56)).toBe("41-56");
    expect(verseSpan(47, 47)).toBe("47");
    expect(verseSpan(47, 0)).toBe("47");
  });

  it("names every kind of reading by a key that exists", () => {
    for (const key of Object.values(READING_KIND_KEY)) expect(en).toHaveProperty([key]);
  });
});

describe("the journal is headed by the Church's day", () => {
  const today = read("components/journal/TodayPage.tsx");
  const feed = read("components/journal/JournalFeed.tsx");
  const client = read("components/journal/JournalClient.tsx");
  const composer = read("components/journal/JournalComposer.tsx");
  const begin = read("components/journal/BeginFrom.tsx");
  const leaf = read("components/journal/DayLeaf.tsx");
  const face = read("lib/journal/dayFace.ts");

  it("the head: the date, its feast or saints and its fast, and whom the day is of beside them", () => {
    expect(today).toContain("useChurchDayAtOnce()");
    // The reader's day is held at noon in UTC (lib/calendar/useToday.ts), so it is said in UTC too.
    expect(today).toContain('timeZone: "UTC"');
    expect(today).toContain("dayFace(");
    expect(today).toContain('data-journal-today-line=""');
    // Nothing physical: the head reads from the start in Arabic and Urdu.
    expect(today).not.toMatch(/\btext-left\b|\bml-|\bmr-|\bpl-|\bpr-/);
    // Write is the journal's own, handed to the head, so it is drawn once.
    expect(today).not.toContain('t("journal.write")');
    expect(client).toMatch(/<TodayPage line=\{line\}>\s*<WriteButton /);
  });

  it("what there is to write about: the day's readings whole, and the verses highlighted today", () => {
    expect(begin).toContain("day.readings.map");
    expect(begin).toContain('type: "reading" as const');
    expect(begin).toContain("highlightedToday(");
    expect(begin).toContain("referenceIn(r.label, r.book, books)");
    // Each is a whole row to tap, with the house's own pen and never a typed character.
    expect(begin).toContain('className="ui-row"');
    expect(begin).toMatch(/from "@\/components\/ui\/icons\/Pen"/);
  });

  it("each past day is a leaf: its weekday, then its date, feast and fast, with its saint", () => {
    // On the reader's calendar and Pascha (the Western for the Orthodox Church of Finland).
    expect(feed).toContain("pastDay(g.day, style, reckoning, native)");
    expect(feed).toContain("useCalendarStyleDefault()");
    expect(feed).toContain("usePaschaReckoning()");
    expect(face).toContain("churchDayLine(date, style, reckoning)");
    expect(leaf).toContain('data-journal-day=""');
    expect(leaf).toContain('data-journal-day-line=""');
    // Today's line and its saint are the head's; the list does not say them twice.
    expect(feed).toContain("g.day === today ? null : pastDay(");
  });

  it("a page begun from a reading names it, and opens it in the Bible", () => {
    // Said one way for the list and for the page being written (1.9, Fable round 3).
    const label = read("components/journal/useSourceLabel.ts");
    expect(label).toContain('s.type === "reading"');
    expect(label).toContain("READING_KIND_KEY[s.kind]");
    expect(client).toContain("const { sourceLabel, bookName } = useSourceLabel();");
    expect(composer).toContain('source?.type === "reading"');
    expect(composer).toContain("`/bible/${source.book}/${source.chapter}#v${source.from}`");
  });
});
