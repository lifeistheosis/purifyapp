// David the King, Joseph the Betrothed and James the Brother of the Lord, on the Sunday after the Nativity (his note
// 30): the one commemoration in the calendar with no date of its own. Until 2026-12-25 no day named them.
//
// The days below are read from the Churches' own calendars, never worked out from the code: the Orthodox Church in
// America's for the New calendar, the Russian for the Old, and the Church of Cyprus's books. The addresses are in
// docs/plans/his-notes/30-sunday-after-nativity.md.

import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

import { churchCalendar } from "@/lib/catechism/select";
import { coursePosition } from "@/lib/calendar/course";
import { commemorationsOn, fastingStatus, monthGrid, type CalStyle } from "@/lib/calendar/orthodox";
import { churchDayOf } from "@/lib/calendar/useChurchDay";
import { feastThreadText } from "@/lib/community/feastText";
import { churchDayLine } from "@/lib/journal/churchDay";
import { buildDayTable } from "@/lib/widget/dayTable";

const DAY = 86_400_000;
const THREE = "Righteous David the King, Joseph the Betrothed, and James the Brother of the Lord";
const at = (iso: string) => new Date(`${iso}T12:00:00Z`);
const names = (iso: string, style: CalStyle) => commemorationsOn(at(iso), style).map((c) => c.name);
const three = (iso: string, style: CalStyle) => commemorationsOn(at(iso), style).find((c) => c.name === THREE);

describe("the Sunday after the Nativity", () => {
  it("names the three on December 27, 2026, first in the day's list, for a reader on the New calendar", () => {
    expect(names("2026-12-27", "new")).toEqual([
      THREE,
      "Protomartyr and Archdeacon Stephen",
      "St. Theodore the Branded, Confessor",
      "St. Theodore I of Constantinople",
    ]);
    // The day as it is in a year when the 27th is not the Sunday, and nothing lost from it.
    expect(names("2026-12-27", "new").slice(1)).toEqual(names("2024-12-27", "new"));
    expect(three("2026-12-27", "new")?.note).toBe("on the Sunday after the Nativity");
    expect(three("2027-01-10", "new")).toBeUndefined();
  });

  it("names them on January 10, 2027 for a reader on the Old", () => {
    expect(names("2027-01-10", "old")).toEqual([THREE, "20,000 Martyrs Burned at Nicomedia"]);
    expect(three("2027-01-10", "old")?.note).toBe("on the Sunday after the Nativity");
    expect(three("2026-12-27", "old")).toBeUndefined();
  });

  it("keeps them on December 26 when the Nativity is itself a Sunday, after the Synaxis of the Theotokos", () => {
    // The New calendar's 2022 and 2033; the Old's civil January 8 of 2024 and 2029.
    for (const [iso, style] of [["2022-12-26", "new"], ["2033-12-26", "new"], ["2024-01-08", "old"], ["2029-01-08", "old"]] as const) {
      expect(names(iso, style), `${style} ${iso}`).toEqual(["Synaxis of the Most Holy Theotokos", THREE]);
      expect(three(iso, style)?.note).toBe("kept today when the Nativity falls on a Sunday");
    }
    // The next Sunday is January 1, and is not theirs.
    expect(three("2023-01-01", "new")).toBeUndefined();
    expect(three("2024-01-14", "old")).toBeUndefined();
  });

  it("is December 26 itself when that is the Sunday, and as late as the 31st", () => {
    expect(names("2021-12-26", "new")).toEqual(["Synaxis of the Most Holy Theotokos", THREE]);
    expect(three("2021-12-26", "new")?.note).toBe("on the Sunday after the Nativity");
    expect(names("2023-12-31", "new")[0]).toBe(THREE);
  });

  it("comes once after every Nativity, on the Sunday the day's readings are that Sunday's", () => {
    for (const style of ["new", "old"] as const) {
      for (let year = 1901; year <= 2098; year++) {
        // The Nativity by this calendar, on the civil one, and the twelve days after it.
        const nativity = Date.UTC(year, 11, style === "new" ? 25 : 38, 12);
        const kept: Date[] = [];
        for (let i = -20; i <= 20; i++) {
          const d = new Date(nativity + i * DAY);
          if (commemorationsOn(d, style).some((c) => c.name === THREE)) kept.push(d);
        }
        expect(kept, `${style} ${year}`).toHaveLength(1);
        const after = Math.round((kept[0].getTime() - nativity) / DAY);
        if (new Date(nativity).getUTCDay() === 0) {
          expect(after, `${style} ${year}`).toBe(1);
        } else {
          expect(kept[0].getUTCDay(), `${style} ${year}`).toBe(0);
          expect(after, `${style} ${year}`).toBeGreaterThanOrEqual(1);
          expect(after, `${style} ${year}`).toBeLessThanOrEqual(6);
          const course = coursePosition(kept[0], style);
          expect(course && "kind" in course ? course.kind : null, `${style} ${year}`).toBe("sunday-after-nativity");
        }
      }
    }
  });
});

describe("where the day is read", () => {
  it("leaves St. Stephen at the head of December 27, on Today, the month, the journal and the widget", () => {
    const day = churchDayOf(at("2026-12-27"), "new");
    expect(day.headline?.name).toBe("Protomartyr and Archdeacon Stephen");
    expect(day.headlineSaint?.slug).toBe("stephen-the-protomartyr");
    expect(day.commemorations.map((c) => c.name)).toContain(THREE);
    const cell = monthGrid(2026, 11, at("2026-12-25"), "new").find((c) => c.iso === "2026-12-27");
    expect(cell).toMatchObject({ hasFeast: true, headlineName: "Protomartyr and Archdeacon Stephen" });
    expect(churchDayLine(at("2026-12-27"), "new").headline).toBe("Protomartyr and Archdeacon Stephen");
    expect(buildDayTable(at("2026-12-27"), 1).days["2026-12-27"].new.saint).toBe("Protomartyr and Archdeacon Stephen");
  });

  it("leads with the three where the day keeps no feast, as on January 10, 2027 by the Old calendar", () => {
    const day = churchDayOf(at("2027-01-10"), "old");
    expect(day.headline?.name).toBe(THREE);
    expect(monthGrid(2027, 0, at("2027-01-10"), "old").find((c) => c.iso === "2027-01-10")?.headlineName).toBe(THREE);
    expect(buildDayTable(at("2027-01-10"), 1).days["2027-01-10"].old.saint).toBe(THREE);
    // The community's thread for the day says it whole.
    expect(feastThreadText(day.headline!).title).toBe(`Today we remember ${THREE}`);
  });

  it("names no page, so no day's quiz changes: the apps carry those days ahead", () => {
    expect(three("2026-12-27", "new")).not.toHaveProperty("slug");
    expect(three("2026-12-27", "new")?.saint).toBeUndefined();
    // The same saints for the quiz as in a year when the day is not the Sunday.
    expect([...churchCalendar("2026-12-27", "new").saints]).toEqual([...churchCalendar("2024-12-27", "new").saints]);
    expect([...churchCalendar("2027-01-10", "old").saints]).toEqual([...churchCalendar("2026-01-10", "old").saints]);
    expect(churchCalendar("2026-12-27", "new").saints.has("stephen-the-protomartyr")).toBe(true);
  });
});

describe("the days without a fast after the Nativity", () => {
  it("end before the eve of Theophany in either calendar: January 4, and January 17 for the Old", () => {
    expect(fastingStatus(at("2027-01-04"), "new").ruleId).toBe("twelveDays");
    expect(fastingStatus(at("2027-01-05"), "new").ruleId).not.toBe("twelveDays");
    expect(fastingStatus(at("2027-01-17"), "old").ruleId).toBe("twelveDays");
    expect(fastingStatus(at("2027-01-18"), "old").ruleId).not.toBe("twelveDays");
  });

  it("say so with no date, which would be wrong on one calendar or the other", () => {
    expect(fastingStatus(at("2027-01-04"), "new").rule).not.toMatch(/\d/);
    const dir = path.join(process.cwd(), "lib/i18n/messages");
    const catalogs = fs.readdirSync(dir).filter((f) => f.endsWith(".json"));
    expect(catalogs).toHaveLength(21);
    for (const f of catalogs) {
      const line = (JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")) as Record<string, string>)["calendar.fast.twelveDays.rule"];
      expect(line, f).toBeTruthy();
      expect(line, f).not.toMatch(/\p{Nd}|\(|\)/u);
    }
  });
});
