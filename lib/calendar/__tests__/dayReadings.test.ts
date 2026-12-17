import { describe, expect, it } from "vitest";

import { officialDates, officialDay } from "@/lib/calendar/officialReadings";
import {
  dayReadings,
  orthodoxPascha,
  readingsOn,
  readingsOptionsFor,
  readingsSourceOn,
} from "@/lib/calendar/orthodox";

/**
 * Which readings a day is given, and from which table.
 *
 * Four can answer: the app's own Paschal table, an official calendar's list,
 * the daily course Purify works out where the list does not reach (past its
 * last day, and on the Old calendar; lib/calendar/course.ts, the owner's word
 * of 2026-12-17), and the app's own date table of saints and feasts. The
 * owner's rulings of 2026-10-10 are what these hold: the day's readings
 * follow the list, or the course, and the saint's reading stays under them,
 * said to be whose it is.
 */

/** A civil date in the frame every lookup here expects: UTC noon. */
const at = (iso: string) => new Date(`${iso}T12:00:00Z`);

describe("an ordinary day inside the official list", () => {
  const day = dayReadings(at("2026-10-10"));

  it("is answered by the official calendar: the day's Epistle, then its Gospel", () => {
    expect(day.source).toBe("official");
    expect(day.readings.map((r) => [r.kind, r.label])).toEqual([
      ["epistle", "1 Corinthians 15:58-16:3"],
      ["gospel", "Luke 5:27-32"],
    ]);
  });

  it("opens the Bible at the first verse of each", () => {
    expect(day.readings[0]).toMatchObject({ book: "1-corinthians", chapter: 15, from: 58 });
    expect(day.readings[1]).toMatchObject({ book: "luke", chapter: 5, from: 27, to: 32 });
  });

  it("keeps the saint's reading, under the day's own", () => {
    // The date's own table gives Luke 21:12-19 for October 10, which until
    // 1.6 was shown as the reading of the day.
    expect(day.commemoration.map((r) => r.label)).toEqual(["Luke 21:12-19"]);
  });

  it("readingsOn and readingsSourceOn are the same answer, in two pieces", () => {
    expect(readingsOn(at("2026-10-10"))).toEqual(day.readings);
    expect(readingsSourceOn(at("2026-10-10"))).toBe("official");
  });
});

describe("a reader the official list is not for", () => {
  it("an Old Calendar reader is not handed the New Calendar list", () => {
    // The style rides along for the date's own table, the menaion, which
    // moves 13 days for them (lib/calendar/__tests__/oldCalendar.test.ts).
    // The order is the reader's Church's: the Slavic, the list's own, for every reader while the setting is shut.
    expect(readingsOptionsFor("old", "slavic")).toEqual({ official: false, style: "old", order: "slavic" });
    expect(readingsOptionsFor("new", "slavic")).toEqual({ official: true, style: "new", order: "slavic" });
  });

  it("and is given the daily course on their own calendar, with the menaion on their date under it", () => {
    // Saturday 10 October 2026. Their turn to Luke follows their Elevation, 27 September civil, so it is the first
    // Saturday of Luke for them while the New Calendar's list reads its third. The Epistle is the same for both.
    const day = dayReadings(at("2026-10-10"), readingsOptionsFor("old"));
    expect(day.source).toBe("course");
    expect(day.readings.map((r) => r.label)).toEqual(["1 Corinthians 15:58-16:3", "Luke 4:31-36"]);
    expect(day.commemoration.map((r) => r.label)).toEqual(["Luke 21:12-19"]);
    expect(dayReadings(at("2026-10-10")).readings.map((r) => r.label)).toEqual(["1 Corinthians 15:58-16:3", "Luke 5:27-32"]);
  });
});

describe("the days the other two tables answer", () => {
  it("the Paschal table wins on the days it names, inside the official list or not", () => {
    for (const year of [2027, 2029]) {
      const pascha = orthodoxPascha(year);
      const day = dayReadings(pascha);
      expect(day.source, String(year)).toBe("paschal");
      expect(day.commemoration, String(year)).toEqual([]);
      expect(day.readings.some((r) => r.kind === "gospel" && r.book === "john" && r.chapter === 1), String(year)).toBe(true);
    }
  });

  it("past the list's last day the daily course answers, with the date's own table under it", () => {
    // Tuesday 10 October 2028: the Epistle of the 19th week after Pentecost and the Gospel of the 4th week of Luke.
    // Until 2.1 the date's own table answered here, and the saint's Gospel was shown as the day's.
    const day = dayReadings(at("2028-10-10"));
    expect(day.source).toBe("course");
    expect(day.readings.map((r) => r.label)).toEqual(["Philippians 1:8-14", "Luke 8:1-3"]);
    expect(day.commemoration.map((r) => r.label)).toEqual(["Luke 21:12-19"]);
  });

  it("and before its first", () => {
    expect(dayReadings(at("2026-09-30")).source).toBe("course");
  });
});

describe("a weekday of Great Lent", () => {
  // 2027-03-16, the first Tuesday. There is no Liturgy, so the calendar
  // lists no Epistle and no Gospel: Isaiah at the Sixth Hour, Genesis and
  // Proverbs at Vespers.
  const day = dayReadings(at("2027-03-16"));

  it("is given the day's Old Testament lessons, in the order they are read", () => {
    expect(day.source).toBe("official");
    expect(day.readings.map((r) => [r.kind, r.label])).toEqual([
      ["ot", "Isaiah 1:19-2:4"],
      ["ot", "Genesis 1:14-23"],
      ["ot", "Proverbs 1:20-33"],
    ]);
  });

  it("opens the Bible at the first verse of each", () => {
    expect(day.readings.map((r) => [r.book, r.chapter, r.from])).toEqual([
      ["isaiah", 1, 19],
      ["genesis", 1, 14],
      ["proverbs", 1, 20],
    ]);
  });

  it("keeps the saint's reading under them", () => {
    expect(day.commemoration.length).toBeGreaterThan(0);
    expect(day.commemoration.every((r) => r.kind !== "ot")).toBe(true);
  });

  it("gives a Saturday in Lent its Epistle and Gospel, since the Liturgy is served", () => {
    const saturday = dayReadings(at("2027-03-20"));
    expect(saturday.source).toBe("official");
    expect(saturday.readings.map((r) => [r.kind, r.label])).toEqual([
      ["epistle", "Hebrews 1:1-12"],
      ["gospel", "Mark 2:23-3:5"],
    ]);
  });

  it("gives the Annunciation its own pair when it falls on a Lenten weekday, and the day's lessons after it", () => {
    // 2027-03-25 is a Thursday of the second week. The calendar lists the
    // day's lessons, the feast's lessons and the Liturgy's pair, named for
    // the feast. With no plain pair that day the feast's stands as the day's
    // own. Until 2026-10-12 the lessons were then left out; the owner ruled
    // that day that they are shown too, after the pair. The feast's own
    // Vespers lessons are not: they are not the day's.
    const feast = dayReadings(at("2027-03-25"));
    expect(feast.source).toBe("official");
    expect(feast.readings.map((r) => [r.kind, r.label])).toEqual([
      ["epistle", "Hebrews 2:11-18"],
      ["gospel", "Luke 1:24-38"],
      ["ot", "Isaiah 6:1-12"],
      ["ot", "Genesis 5:1-24"],
      ["ot", "Proverbs 6:3-20"],
    ]);
  });
});

describe("Holy Week", () => {
  it("is the Paschal table's, and its Gospel is the one the calendar gives the Presanctified", () => {
    // The calendar lists Holy Monday service by service. The app's own
    // table names the day and answers it, with the same Gospel.
    const monday = dayReadings(at("2027-04-26"));
    expect(monday.source).toBe("paschal");
    expect(monday.readings.map((r) => r.label)).toEqual(["Matthew 24:3-35"]);
    const listed = officialDay("2027-04-26");
    expect(listed?.all.find((r) => r.label === "Gospel, Presanctified")?.raw).toBe("Matthew 24:3-35");
  });
});

describe("every day of the official list", () => {
  it("is never left to the date's own table when the calendar has Liturgy readings for it", () => {
    // The mistake the official list exists to end: a day whose Epistle and
    // Gospel the Church's calendar names, answered from the table of saints
    // instead. Either the Paschal table has the day or the official list
    // does. A day whose labels are not all known yet is not used at all,
    // on purpose, and is not counted here.
    const leftBehind: string[] = [];
    for (const iso of officialDates()) {
      const listed = officialDay(iso);
      if (!listed) continue;
      if (!listed.all.some((r) => /^(epistle|gospel)\b/i.test(r.label))) continue;
      const source = dayReadings(at(iso)).source;
      if (source !== "official" && source !== "paschal") leftBehind.push(`${iso} (${source})`);
    }
    expect(leftBehind).toEqual([]);
  });

  it("is used whole or left to the old tables, and never gives a reading twice", () => {
    for (const iso of officialDates()) {
      const day = dayReadings(at(iso));
      if (day.source !== "official") {
        expect(day.commemoration, iso).toEqual([]);
        continue;
      }
      expect(officialDay(iso), iso).not.toBeNull();
      expect(day.readings.length, iso).toBeGreaterThan(0);
      for (const r of day.readings) {
        expect(r.label.length, iso).toBeGreaterThan(3);
        expect(r.from, iso).toBeGreaterThan(0);
        expect(r.to, iso).toBeGreaterThanOrEqual(r.from);
      }
      for (const c of day.commemoration) {
        expect(
          day.readings.some((r) => r.book === c.book && r.chapter === c.chapter && r.from === c.from),
          `${iso} ${c.label}`,
        ).toBe(false);
      }
    }
  });

  it("on a day with an Epistle and a Gospel, gives the Epistle first and one of each", () => {
    for (const iso of officialDates()) {
      const day = dayReadings(at(iso));
      if (day.source !== "official") continue;
      const kinds = day.readings.map((r) => r.kind);
      if (kinds.includes("gospel") || kinds.includes("epistle")) {
        expect(kinds.filter((k) => k === "gospel").length, iso).toBeLessThanOrEqual(1);
        expect(kinds.filter((k) => k === "epistle").length, iso).toBeLessThanOrEqual(1);
        // An Old Testament lesson beside a pair is a saint's or feast's day
        // inside Great Lent (the owner's ruling of 2026-10-12): the pair
        // first, then the day's lessons, and never the other way round.
        const pair = kinds.filter((k) => k !== "ot");
        expect(kinds.slice(0, pair.length), iso).toEqual(pair);
        if (pair.length === 2) expect(pair, iso).toEqual(["epistle", "gospel"]);
      } else {
        // A weekday of Great Lent: Old Testament lessons and no Liturgy.
        expect(kinds.every((k) => k === "ot"), iso).toBe(true);
      }
    }
  });
});
