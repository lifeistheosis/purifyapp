import { describe, expect, it } from "vitest";

import { commemorationsOn, feastsOn } from "@/lib/calendar/orthodox";
import daily from "@/data/calendar/daily-saints.json";

// On 2027-01-02 a second reader held every line of the church calendar to two
// calendars, the Orthodox Church in America's and the Church of Greece's. What
// was wrong is in docs/plans/update-notes/saints/calendar-mends.md, line by
// line with its source. These hold the kinds of mistake that were found.

const LINES = Object.entries(daily as Record<string, { name: string; note?: string; slug?: string }[]>).flatMap(([day, rows]) => rows.map((row) => ({ day, ...row })));
const on = (y: number, m: number, d: number, style: "new" | "old" = "new") => commemorationsOn(new Date(Date.UTC(y, m - 1, d, 12)), style).map((c) => c.name);
const CASSIAN = "St. John Cassian the Roman";

describe("St. John Cassian, whose day is February 29", () => {
  it("is kept on the 28th in a year that has no 29th, after the saints of that day", () => {
    expect(on(2027, 2, 28)).toContain(CASSIAN);
    expect(on(2027, 2, 28)[0]).toBe("St. Basil the Confessor");
    expect(on(2027, 3, 1)).not.toContain(CASSIAN);
  });

  it("is kept on the 29th alone in a leap year", () => {
    expect(on(2028, 2, 28)).not.toContain(CASSIAN);
    expect(on(2028, 2, 29)).toEqual([CASSIAN]);
  });

  it("is a name day too, for a reader who has chosen him", () => {
    const slugs = (y: number, d: number) => feastsOn(new Date(Date.UTC(y, 1, d, 12))).map((s) => s.slug);
    expect(slugs(2027, 28)).toContain("john-cassian");
    expect(slugs(2028, 28)).not.toContain("john-cassian");
    expect(slugs(2028, 29)).toContain("john-cassian");
  });

  it("moves with the Old Calendar, thirteen days later", () => {
    expect(on(2027, 3, 13, "old")).toContain(CASSIAN);
    expect(on(2028, 3, 12, "old")).not.toContain(CASSIAN);
    expect(on(2028, 3, 13, "old")).toContain(CASSIAN);
  });
});

describe("a line of the calendar", () => {
  it("names the saint whose day it is", () => {
    expect(on(2027, 2, 9)).toContain("Martyr Nicephorus of Antioch");
    expect(on(2027, 2, 9).join()).not.toContain("Patriarch");
    expect(on(2027, 9, 9)).toContain("The Holy Fathers of the Third Ecumenical Council at Ephesus");
    expect(on(2027, 7, 9).join()).not.toContain("Council");
  });

  it("marks no death where nobody died: a council, a moving of relics, the Prophet Elijah", () => {
    for (const { day, name, note } of LINES) {
      if (/Council|Relics|Icon of|Robe|Sash|Elijah|Holy Innocents|Sleepers/.test(name)) expect(note ?? "", `${day} ${name}`).not.toMatch(/^\+|[ ,(]\+/);
    }
  });

  // The Theotokos may: a feast of hers and an icon of hers can share a day, and both open her page.
  it("shows no other saint twice on one day", () => {
    for (let t = Date.UTC(2028, 0, 1, 12); t < Date.UTC(2029, 0, 1, 12); t += 86_400_000) {
      const slugs = commemorationsOn(new Date(t), "new").flatMap((c) => (c.slug && c.slug !== "theotokos" ? [c.slug] : []));
      expect(new Set(slugs).size, new Date(t).toISOString().slice(0, 10)).toBe(slugs.length);
    }
  });
});
