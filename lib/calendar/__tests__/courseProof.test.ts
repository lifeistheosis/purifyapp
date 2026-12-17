import { describe, expect, it } from "vitest";

import oca from "@/data/calendar/course-proof-oca.json";
import russian from "@/data/calendar/course-proof-russian.json";
import { courseListing } from "@/lib/calendar/course";
import { dayReadings } from "@/lib/calendar/orthodox";

/**
 * Purify's daily course (lib/calendar/course.ts) held to two Churches' own lists, beyond the OCA's list its table is
 * filled from (data/calendar/official-readings.json, which course.test.ts holds day by day): every reading the course
 * gives a day as the day's own (its Epistle and Gospel, or a Lenten weekday's lessons) is among the readings that
 * Church gives the same day. The lists name the day's saints' and feasts' readings too, so this proves the course's
 * own pair, not the whole day.
 *
 * The OCA's other years prove the rule where the list it was filled from does not reach: an early and a late Pascha,
 * the setbacks after Theophany, the Sundays before the Triodion. The Russian Church's year proves the Old calendar:
 * the turn to Luke thirteen days later, its retreat to the 11th week where Matthew runs out first, and the feasts
 * read alone. The files are written by scripts/course-proof/build.mjs from the collectors beside it.
 */

const OWN = /^(Epistle|Gospel|6th Hour|Vespers, (1st|2nd) reading)$/;
const daysOf = (file: unknown) => (file as { days: Record<string, string[]> }).days;
const at = (iso: string) => new Date(`${iso}T12:00:00Z`);
const own = (iso: string, style: "new" | "old") =>
  courseListing(at(iso), style)
    .filter(([, label]) => OWN.test(label))
    .map(([ref]) => ref);

describe("the OCA's other years", () => {
  const norm = (ref: string) => ref.replace(/\s+/g, " ").replace(/,\s*/g, ", ").trim();

  it("give every day the course's own readings", () => {
    const days = daysOf(oca);
    expect(Object.keys(days).length).toBeGreaterThan(400);
    const off: string[] = [];
    for (const [date, refs] of Object.entries(days)) {
      const have = new Set(refs.map(norm));
      const missing = own(date, "new").filter((ref) => !have.has(norm(ref)));
      if (missing.length > 0) off.push(`${date}: ${missing.join(" + ")}`);
    }
    expect(off).toEqual([]);
  });
});

/**
 * The days a saint or feast of the Russian Church's vigil rank takes the Liturgy for its own readings, and the day's
 * are left out. The course gives the day's own first and the app shows the saint's or feast's under it, as it does
 * on every other day. Telling these days apart needs each saint's rank in each Church, which Purify does not keep yet
 * (docs/plans/jurisdictions.md, step 3). A day that leaves this list, or joins it, is a change to look at.
 */
const RANK: Record<string, string> = {
  "2010-10-08": "St Sergius of Radonezh (25 September)",
  "2026-01-15": "St Seraphim of Sarov (2 January), where azbyka.ru notes the day's own may be left out for the setback after Theophany",
  "2026-01-30": "St Anthony the Great (17 January)",
  "2026-02-02": "St Euthymius the Great (20 January)",
  "2026-02-12": "The Three Holy Hierarchs (30 January)",
  "2026-07-07": "The Nativity of the Forerunner (24 June)",
  "2026-07-21": "The Kazan Icon of the Theotokos (8 July)",
  "2026-07-24": "St Olga, Equal to the Apostles (11 July)",
  "2026-07-28": "St Vladimir, Equal to the Apostles (15 July)",
  "2026-08-01": "St Seraphim of Sarov, the finding of his relics (19 July)",
  "2026-08-14": "The Procession of the Cross (1 August)",
  "2026-09-11": "The Beheading of the Forerunner (29 August)",
  "2026-09-14": "The Church's New Year, with St Symeon the Stylite (1 September)",
  "2026-09-26": "The Renewal of the Church of the Resurrection, on the Saturday before the Elevation (13 September)",
  "2026-10-08": "St Sergius of Radonezh (25 September)",
  "2026-10-09": "The Repose of St John the Theologian (26 September)",
  "2026-10-14": "The Protection of the Theotokos (1 October)",
  "2026-11-04": "The Kazan Icon of the Theotokos (22 October)",
  "2026-11-21": "The Synaxis of the Archangel Michael (8 November)",
  "2026-11-26": "St John Chrysostom (13 November)",
  "2026-12-19": "St Nicholas of Myra (6 December)",
  "2027-01-20": "The Synaxis of the Forerunner (7 January)",
  "2027-01-30": "St Anthony the Great (17 January)",
  "2027-02-02": "St Euthymius the Great (20 January)",
  "2027-02-12": "The Three Holy Hierarchs (30 January)",
};

describe("the Russian Church's Old calendar", () => {
  // Book, chapter and first verse: the Synodal Bible begins a passage now and then a verse or two from the KJV's count.
  const start = (ref: string) => /^((?:[123] )?[A-Za-z][A-Za-z ]*?)\s+(\d+):(\d+)/.exec(ref);

  it("gives every day the course's own readings, but where a saint or feast of vigil rank reads its own alone", () => {
    const days = daysOf(russian);
    expect(Object.keys(days).length).toBeGreaterThan(300);
    const off: string[] = [];
    for (const [date, refs] of Object.entries(days)) {
      const have = new Set(refs.map(start).flatMap((m) => (m ? [`${m[1]}|${m[2]}|${m[3]}`] : [])));
      const near = (m: RegExpExecArray) => [-2, -1, 0, 1, 2].some((dv) => have.has(`${m[1]}|${m[2]}|${Number(m[3]) + dv}`));
      if (own(date, "old").some((ref) => { const m = start(ref); return m !== null && !near(m); })) off.push(date);
    }
    expect(off).toEqual(Object.keys(RANK).filter((date) => date in days).sort());
  });

  it("names every day it sets aside, with whose it is", () => {
    for (const [date, whose] of Object.entries(RANK)) {
      expect(date, whose).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(whose.length, date).toBeGreaterThan(10);
    }
  });

  // The check above holds the course's readings within the Church's; this one holds the other way on the Sunday
  // after Theophany, where the course once gave the Sunday after Theophany's pair alone and the Russian Church
  // reads the Sunday's own beside it (azbyka.ru's "Рядовое" and "Ряд." on each date; 2025 from its service notes).
  it("reads the Sunday's own beside the Sunday after Theophany once the course has turned", () => {
    const turned: Record<string, string[]> = {
      "2014-01-26": ["1 Timothy 1:15-17", "Luke 18:35-43"],
      "2020-01-26": ["1 Timothy 1:15-17", "Luke 18:35-43"],
      "2025-01-26": ["1 Timothy 1:15-17", "Luke 18:35-43"],
      "2026-01-25": ["1 Timothy 4:9-15", "Luke 19:1-10"],
    };
    for (const [date, pair] of Object.entries(turned)) expect(own(date, "old"), date).toEqual(pair);
    // Not yet turned: azbyka.ru's reckoning alone gives the Publican's Gospel here, which no service notes confirm.
    for (const date of ["2017-01-22", "2027-01-24", "2028-01-23"]) expect(own(date, "old"), date).toEqual([]);
    // The OCA reads the Sunday after Theophany's alone (its 2025-01-12 and 2028-01-09).
    for (const date of ["2025-01-12", "2028-01-09"]) expect(own(date, "new"), date).toEqual([]);
    for (const date of [...Object.keys(turned), "2027-01-24"])
      expect(courseListing(at(date), "old").filter(([, label]) => label.endsWith("Sunday After")).map(([ref]) => ref), date).toEqual([
        "Ephesians 4:7-13",
        "Matthew 4:12-17",
      ]);
  });

  it("keeps the Sunday after Theophany beside Zacchaeus where the two meet", () => {
    const beside = (iso: string, style: "new" | "old") => dayReadings(at(iso), { official: false, style }).commemoration.map((r) => `${r.book} ${r.chapter}:${r.from}`);
    expect(dayReadings(at("2026-01-25"), { official: false, style: "old" }).readings.map((r) => r.book)).toEqual(["1-timothy", "luke"]);
    expect(beside("2026-01-25", "old")).toEqual(["ephesians 4:7", "matthew 4:12"]);
    expect(beside("2042-01-26", "old")).toEqual(["ephesians 4:7", "matthew 4:12"]);
    expect(beside("2026-01-25", "new")).toEqual([]);
  });
});
