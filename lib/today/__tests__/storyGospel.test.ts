// What a saint's story leads to (the builds' checker on Android 124, January 2, 2027). The last card of every story said
// "Then today's Gospel" and opened the week's reading, on days whose saint has a Gospel of his own: the Forerunner's story
// tells that he points at the Lord, and the door after it opened Luke 18 and not "Behold the Lamb of God". The reading is
// the calendar's own for the day; nothing is chosen here. The rule: lib/today/firstScreen.ts, `gospelAfterStory`.

import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import byDate from "@/data/calendar/daily-readings.json";
import listed from "@/data/calendar/official-readings.json";
import { churchDayOf } from "@/lib/calendar/churchDay";
import type { CourseOrder } from "@/lib/calendar/course";
import { shiftForStyle, type CalStyle, type ReadingRef } from "@/lib/calendar/orthodox";
import { dayWalk } from "@/lib/readings/flow";
import { daysFrom, gospelAfterStory, ymdOf } from "@/lib/today/firstScreen";
import heads from "@/lib/today/stories/heads.json";

const noon = (ymd: string) => new Date(`${ymd}T12:00:00Z`);
const TOLD = new Map(Object.entries(heads).map(([slug, head]) => [head.day, slug]));
const ORDERS: [CalStyle, CourseOrder][] = [["new", "slavic"], ["new", "greek"], ["new", "romania"], ["old", "slavic"], ["old", "greek"]];

/** Every day of five years on which a story is told, on each calendar and in each order. */
const DAYS = ORDERS.flatMap(([style, order]) =>
  daysFrom("2026-12-01", 5 * 365).flatMap((ymd) => {
    const on = ymdOf(shiftForStyle(noon(ymd), style)).slice(5);
    const slug = TOLD.get(on);
    return slug ? [{ at: `${slug}, ${ymd} ${style}/${order}`, ymd, style, order, on, day: churchDayOf(noon(ymd), style, order) }] : [];
  }),
);
const labelAfter = (day: (typeof DAYS)[number]["day"]) => dayWalk(day)[gospelAfterStory(day)]?.label;

/** The Gospel the official list names for a saint or a feast of this date, as it prints it: never a Saturday's or a Sunday's near a great feast. */
const named = (ymd: string) =>
  ((listed as unknown as { days: Record<string, [string, string | null][]> }).days[ymd] ?? []).filter(([, label]) => /^Gospel, /.test(label ?? "") && !/, (Saturday|Sunday) (Before|After)$|, Departed|variant|Blessing|Washing|Vespers|Presanctified|Composite/.test(label!)).map(([ref]) => ref);
const ofTheDate = (on: string) => ((byDate as unknown as Record<string, ReadingRef[]>)[on] ?? []).filter((r) => r.kind === "gospel").map((r) => r.label);

describe("the door at the end of a saint's story", () => {
  it("opens a Gospel of that very day, on every day a story is told", () => {
    expect(new Set(DAYS.map((d) => d.on)).size).toBe(TOLD.size);
    for (const { at, day } of DAYS) {
      const reading = [...day.readings, ...day.ordinaryReadings, ...day.commemorationReadings][gospelAfterStory(day)];
      expect(reading?.kind, at).toBe("gospel");
      expect(labelAfter(day), at).toBe(reading.label);
    }
  });

  it("the saint's or the feast's own, where the calendar's list or its date names one that the day shows; else the day's", () => {
    let own = 0;
    for (const { at, ymd, style, order, on, day } of DAYS) {
      const beside = day.commemorationReadings.filter((r) => r.kind === "gospel").map((r) => r.label);
      const theirs = [...(style === "new" && order === "slavic" ? named(ymd) : []), ...ofTheDate(on)].filter((label) => beside.includes(label));
      expect(labelAfter(day), at).toBe(theirs[0] ?? day.readings.find((r) => r.kind === "gospel")!.label);
      if (theirs.length) own += 1;
    }
    // Nearly every day: a story without such a door is the exception.
    expect(own / DAYS.length).toBeGreaterThan(0.9);
  });

  it("so the Forerunner's ends at the Lamb of God, and St. Anthony's at his own, on both calendars", () => {
    for (const [ymd, style] of [["2027-01-07", "new"], ["2027-01-20", "old"]] as const) {
      const day = churchDayOf(noon(ymd), style, "slavic");
      expect(labelAfter(day)).toBe("John 1:29-34");
      // It is walked from there, and the day's own pair stands first as before.
      expect(dayWalk(day)[gospelAfterStory(day)].places[0]).toMatchObject({ book: "john", chapter: 1 });
      expect(gospelAfterStory(day)).toBeGreaterThanOrEqual(day.readings.length);
    }
    for (const [ymd, style] of [["2027-01-17", "new"], ["2027-01-30", "old"]] as const) expect(labelAfter(churchDayOf(noon(ymd), style, "slavic"))).toBe("Luke 6:17-23");
  });

  it("never the one a Saturday near the Theophany brings: that is no saint's", () => {
    // January 9, 2027, St. Polyeuctus: the list names a Gospel for the Saturday alone.
    const day = churchDayOf(noon("2027-01-09"), "new", "slavic");
    expect(day.commemorationReadings.map((r) => [r.label, r.season])).toEqual([["Ephesians 6:10-17", true], ["Matthew 4:1-11", true]]);
    expect(labelAfter(day)).toBe("Luke 10:19-21");
    // A year later his own stands beside the Saturday's, and it is his.
    const next = churchDayOf(noon("2028-01-22"), "old", "slavic");
    expect(next.commemorationReadings.map((r) => r.label)).toEqual(["Ephesians 6:10-17", "Matthew 4:1-11", "Luke 21:12-19"]);
    expect(labelAfter(next)).toBe("Luke 21:12-19");
  });

  it("is what the screen opens", () => {
    const screen = readFileSync("components/today/FirstScreen.tsx", "utf8");
    expect(screen).toContain("const gospel = day ? gospelAfterStory(day) : -1;");
    expect(screen).toMatch(/href: hrefOf\(walk\[gospel\]\),/);
  });
});
