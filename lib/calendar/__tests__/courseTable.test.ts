import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import extra from "@/data/calendar/course-extra-days.json";
import official from "@/data/calendar/official-readings.json";
import { coursePosition, fixedOn } from "@/lib/calendar/course";

/**
 * The daily course's table (data/calendar/course-readings.json), filled from the OCA's own list of the day's
 * readings (data/calendar/official-readings.json, references and labels only) by the rule in lib/calendar/course.ts:
 * each day's plain "Epistle" and "Gospel", or a Lenten weekday's lessons, are put in the place the rule gives that
 * day. A place two days fill differently is a fault in the rule, and the table is not written.
 *
 *   COURSE_TABLE=write npx vitest run lib/calendar/__tests__/courseTable.test.ts
 *
 * The pairs the days around the feasts keep (the Forefathers', the Sundays and Saturdays before and after the
 * Elevation, Nativity and Theophany, the eves' Vesperal Liturgies, the great feasts' own) are read from the list's
 * own days the same way, each checked against every day that has it.
 */

const OUT = path.join(process.cwd(), "data/calendar/course-readings.json");
type Listed = Record<string, [string, string | null][]>;
// The OCA's list, and the days it never reaches that the course needs (data/calendar/course-extra-days.json):
// the 14th to 17th weeks' Gospels, which 2027's late Pascha skips.
const days: Listed = {
  ...(extra as unknown as { days: Listed }).days,
  ...(official as unknown as { days: Listed }).days,
};
const LENT_LESSON = /^(6th Hour|Vespers, (1st|2nd) reading)$/;

function build() {
  const epistle: Record<string, (string | null)[]> = {};
  const gospel: Record<string, (string | null)[]> = {};
  const sundayGospel: Record<string, string> = {};
  const triodion: Record<string, [string, string][]> = {};
  const clashes: string[] = [];
  const put = (place: string, have: string | null | undefined, want: string, date: string, set: () => void) => {
    if (have == null) set();
    else if (have !== want) clashes.push(`${place}: ${have} | ${want} (${date})`);
  };
  for (const [date, list] of Object.entries(days)) {
    const pos = coursePosition(new Date(`${date}T12:00:00Z`), "new");
    const plain = list.filter(([, l]) => l === "Epistle" || l === "Gospel") as [string, string][];
    if (pos.region === "triodion") {
      const d = new Date(`${date}T12:00:00Z`).getUTCDay();
      // Great Lent's weekdays, Clean Monday to the Friday before Lazarus Saturday, keep their lessons; a day of
      // the Triodion with no Epistle or Gospel at all (Cheesefare Wednesday and Friday) keeps its prophets.
      const lenten = pos.offset >= -48 && pos.offset <= -9 && d >= 1 && d <= 5;
      const prophetsOnly = list.length > 0 && list.every(([r]) => !/^(Matthew|Mark|Luke|John|Acts|Romans|[12] Corinthians|Galatians|Ephesians|Philippians|Colossians|[12] Thessalonians|[12] Timothy|Titus|Philemon|Hebrews|James|[123] John|[12] Peter|Jude)\b/.test(r));
      const own = lenten ? (list.filter(([, l]) => LENT_LESSON.test(l ?? "")) as [string, string][]) : prophetsOnly ? (list as [string, string][]) : plain;
      const key = String(pos.offset);
      const want = JSON.stringify(own);
      if (key in triodion) { if (JSON.stringify(triodion[key]) !== want) clashes.push(`triodion ${key}: ${JSON.stringify(triodion[key])} | ${want} (${date})`); }
      else triodion[key] = own;
      continue;
    }
    if (pos.kind !== "week") continue;
    const ep = plain.filter(([, l]) => l === "Epistle").map(([r]) => r);
    const gs = plain.filter(([, l]) => l === "Gospel").map(([r]) => r);
    // A great feast's own pair given plain beside the day's (the Elevation): the day's comes first.
    const e = ep[0];
    const g = gs[0];
    if (e) {
      const row = (epistle[pos.epistleWeek] ??= Array(7).fill(null));
      put(`epistle ${pos.epistleWeek}/${pos.dow}`, row[pos.dow], e, date, () => (row[pos.dow] = e));
    }
    if (g && pos.dow !== 0) {
      const row = (gospel[pos.gospelWeek] ??= Array(7).fill(null));
      put(`gospel ${pos.gospelWeek}/${pos.dow}`, row[pos.dow], g, date, () => (row[pos.dow] = g));
    }
    if (g && pos.dow === 0 && pos.sundayGospel) {
      put(`sunday ${pos.sundayGospel}`, sundayGospel[pos.sundayGospel], g, date, () => (sundayGospel[pos.sundayGospel!] = g));
    }
  }
  // The pairs the days around the feasts keep, as the list names them, each checked against every day that has it.
  const pairs: Record<string, [string, string][]> = {};
  const keep = (key: string, got: [string, string][], date: string) => {
    if (got.length === 0) return;
    const want = JSON.stringify(got);
    if (key in pairs) { if (JSON.stringify(pairs[key]) !== want) clashes.push(`pair ${key}: ${JSON.stringify(pairs[key])} | ${want} (${date})`); }
    else pairs[key] = got;
  };
  const whoseOf = (list: [string, string | null][], whose: string) =>
    list.filter(([, l]) => l === `Epistle, ${whose}` || l === `Gospel, ${whose}`).map(([r, l]) => [r, (l ?? "").split(",")[0]] as [string, string]);
  const after = (list: [string, string | null][]) => {
    const ep = list.filter(([, l]) => l === "Epistle"), gs = list.filter(([, l]) => l === "Gospel");
    return [...ep.slice(1), ...gs.slice(1)].map(([r, l]) => [r, l ?? ""] as [string, string]);
  };
  const FEASTS: Record<string, [string, string]> = {
    "01-01": ["circumcision", "Circumcision"], "02-02": ["meeting", "Meeting"], "03-25": ["annunciation", "Theotokos"],
    "08-06": ["transfiguration", "Transfiguration"], "08-15": ["dormition", "Theotokos"],
    "09-08": ["nativity-of-the-theotokos", "Theotokos"], "11-21": ["entry", "Theotokos"],
  };
  for (const [date, list] of Object.entries(days)) {
    const d = new Date(`${date}T12:00:00Z`);
    const pos = coursePosition(d, "new");
    const md = date.slice(5);
    const dow = d.getUTCDay();
    if (FEASTS[md]) keep(FEASTS[md][0], whoseOf(list, FEASTS[md][1]), date);
    const elevation = fixedOn(d.getUTCFullYear(), 8, 14, "new");
    const fromElevation = Math.round((d.getTime() - elevation.getTime()) / 864e5);
    if (fromElevation === 0) keep("elevation", after(list), date);
    if (fromElevation >= -7 && fromElevation <= -1 && dow === 6) keep("saturday-before-elevation", whoseOf(list, "Saturday Before"), date);
    if (fromElevation >= -7 && fromElevation <= -1 && dow === 0) keep("sunday-before-elevation", whoseOf(list, "Sunday Before"), date);
    if (fromElevation >= 1 && fromElevation <= 7 && dow === 6) keep("saturday-after-elevation", whoseOf(list, "Saturday After"), date);
    if (fromElevation >= 1 && fromElevation <= 7 && dow === 0) keep("sunday-after-elevation", whoseOf(list, "Sunday After"), date);
    // The Saturday after Nativity's pair, wherever the list keeps it (on the Synaxis when that is a Saturday, or
    // moved to the Friday when the Saturday is the Circumcision).
    for (const y of [d.getUTCFullYear() - 1, d.getUTCFullYear()]) {
      const fromNativity = Math.round((d.getTime() - fixedOn(y, 11, 25, "new").getTime()) / 864e5);
      if (fromNativity >= 1 && fromNativity <= 7) keep("saturday-after-nativity", whoseOf(list, "Saturday After"), date);
    }
    if (pos.region !== "weeks") continue;
    const plainPair = list.filter(([, l]) => l === "Epistle" || l === "Gospel").map(([r, l]) => [r, l ?? ""] as [string, string]);
    switch (pos.kind) {
      case "forefathers": keep("forefathers", plainPair, date); break;
      case "eve-of-nativity": case "eve-of-theophany": if (dow >= 1 && dow <= 5) keep(pos.kind, after(list), date); break;
      case "nativity": keep("nativity", whoseOf(list, "Nativity"), date); break;
      case "theophany": keep("theophany", plainPair, date); break;
      case "synaxis-of-the-theotokos": keep("synaxis-of-the-theotokos", whoseOf(list, "Theotokos"), date); break;
      case "sunday-before-nativity": case "sunday-before-theophany": keep(pos.kind, whoseOf(list, "Sunday Before"), date); break;
      case "sunday-after-nativity": case "sunday-after-theophany": keep(pos.kind, whoseOf(list, "Sunday After"), date); break;
      case "saturday-before-theophany": keep(pos.kind, whoseOf(list, "Saturday Before"), date); break;
      case "week":
        if (dow === 6) {
          const nat = [d.getUTCFullYear() - 1, d.getUTCFullYear()].map((y) => fixedOn(y, 11, 25, "new"));
          for (const n of nat) {
            const from = Math.round((d.getTime() - n.getTime()) / 864e5);
            if (from >= -7 && from <= -1) keep("saturday-before-nativity", whoseOf(list, "Saturday Before"), date);
            if (from - 12 >= 1 && from - 12 <= 7) keep("saturday-after-theophany", whoseOf(list, "Saturday After"), date);
          }
        }
        break;
    }
  }
  return { table: { epistle, gospel, sundayGospel, triodion, pairs }, clashes };
}

describe("the daily course's table", () => {
  it("fills every place one way from the OCA's list", () => {
    const { clashes } = build();
    expect(clashes).toEqual([]);
  });

  it.runIf(process.env.COURSE_TABLE === "write")("is written", () => {
    const { table, clashes } = build();
    expect(clashes).toEqual([]);
    const head = {
      _comment: "The daily course's readings by their place in the course (lib/calendar/course.ts): epistle and gospel by the week after Pentecost and the day (0 Sunday to 6 Saturday), Sunday Gospels by the Sunday they belong to (1 to 17 Matthew's, 18 to 32 Luke's), the Triodion and Pentecostarion by days from Pascha, and three fixed pairs. References only, as the OCA prints them; written by lib/calendar/__tests__/courseTable.test.ts.",
      _source: "Filled from data/calendar/official-readings.json (the OCA's daily readings, references and labels only) and data/calendar/course-extra-days.json (the OCA's own pages for the weeks that list never reaches) by the rule.",
    };
    fs.writeFileSync(OUT, JSON.stringify({ ...head, ...table }, null, 1) + "\n");
  });
});
