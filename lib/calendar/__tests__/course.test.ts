import { describe, expect, it } from "vitest";

import official from "@/data/calendar/official-readings.json";
import { courseListing } from "@/lib/calendar/course";
import { officialDates, officialDay } from "@/lib/calendar/officialReadings";
import { courseAnswerOn, officialAnswerOn, type OfficialAnswer } from "@/lib/calendar/orthodox";

/**
 * The daily course worked out by Purify (lib/calendar/course.ts) gives, on every day the OCA's own list holds, the
 * day's readings the list gives (his word, 2026-12-17: "how can we fix this? is it plausible?", then "do it"). Both
 * are read by the same rules (courseAnswerOn, officialAnswerOn): the day's own pair, the feast that leads with the
 * day's under it, the Lenten lessons. The saints' pairs are not compared: past the list they come from the app's own
 * table by date, as they always did.
 */

// What the list gives on a day that is bound to its date and not the course, set aside here: past the list it comes
// from the app's own table by date, as it always did.
//   - On a weekday of Great Lent the list reads a lone saint's or afterfeast's pair as the day's own (St George on
//     2027-04-23, the Annunciation's on its afterfeast 2027-03-26).
//   - The Annunciation's own Vespers on its eve in Lent (2027-03-24): Genesis 28, Ezekiel 43-44, Proverbs 9.
const SEASON_DAY = /^(Sunday|Saturday) (Before|After)$/;
const ITS_OWN_DAY: Record<string, string> = { Nativity: "12-25", Circumcision: "01-01", Meeting: "02-02", Transfiguration: "08-06" };
const THEOTOKOS_DAYS = ["03-25", "08-15", "09-08", "11-21", "12-26"];
const FEAST_EVE: Record<string, string[]> = { "03-24": ["Genesis 28:10-17", "Ezekiel 43:27-44:4", "Proverbs 9:1-11"] };
const withoutDateBound = (iso: string, a: OfficialAnswer | null): OfficialAnswer | null => {
  const day = officialDay(iso);
  if (!a || !day) return a;
  const md = iso.slice(5);
  const eve = FEAST_EVE[md] ?? [];
  let readings = a.readings.filter((r) => !eve.includes(r.label));
  const owner = day.ownedBy;
  const ownsIt = !owner || SEASON_DAY.test(owner) || ITS_OWN_DAY[owner] === md || (owner === "Theotokos" && THEOTOKOS_DAYS.includes(md));
  if (!ownsIt) {
    const theirs = [day.epistle?.raw, day.gospel?.raw].filter((x): x is string => Boolean(x));
    readings = readings.filter((r) => !theirs.includes(r.label));
  }
  return { ...a, readings };
};

const labels = (a: OfficialAnswer | null) => ({
  readings: (a?.readings ?? []).map((r) => r.label),
  ordinary: (a?.ordinary ?? []).map((r) => r.label),
});

describe("the daily course, day for day against the OCA's own list", () => {
  const dates = officialDates();

  it("covers the whole list (457 days, 2026-10-01 to 2027-12-31)", () => {
    expect(dates.length).toBe(457);
  });

  it("gives every day the list's own readings", () => {
    const off: string[] = [];
    for (const iso of dates) {
      const date = new Date(`${iso}T12:00:00Z`);
      const want = labels(withoutDateBound(iso, officialAnswerOn(date)));
      const got = labels(courseAnswerOn(date, "new"));
      if (JSON.stringify(want) !== JSON.stringify(got)) off.push(`${iso}: list ${JSON.stringify(want)} | course ${JSON.stringify(got)}`);
    }
    expect(off).toEqual([]);
  });
});

describe("the days around a feast that keep a pair beside their own", () => {
  // Every Saturday and Sunday before and after the Elevation, Nativity and Theophany in the list: the course gives
  // the same pair under the same name, and the Saturday after Nativity's on the Friday before when that Saturday is
  // the Circumcision. Until 2026-12-17 the Elevation's four were all named "After", and that Friday had none.
  it("are named as the list names them", () => {
    const days = (official as unknown as { days: Record<string, [string, string | null][]> }).days;
    const SEASON = /^(Epistle|Gospel), (Saturday|Sunday) (Before|After)$/;
    const off: string[] = [];
    let seen = 0;
    for (const [iso, list] of Object.entries(days)) {
      const want = list.filter(([, label]) => SEASON.test(label ?? ""));
      if (want.length === 0) continue;
      seen++;
      const got = courseListing(new Date(`${iso}T12:00:00Z`), "new").filter(([, label]) => SEASON.test(label));
      if (JSON.stringify(got) !== JSON.stringify(want)) off.push(`${iso}: list ${JSON.stringify(want)} | course ${JSON.stringify(got)}`);
    }
    expect(seen).toBeGreaterThan(10);
    expect(off).toEqual([]);
  });
});
