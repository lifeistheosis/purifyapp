import type { Entry } from "@/lib/whatsNew/entries";

// Every release before the newest, by year and month: the page Earlier updates
// (app/(app)/whats-new/earlier/page.tsx), the one row What's new keeps under
// the newest release's notes since 2.1 (round 12, 8, his yes of 2026-12-20).
// Until then this list stood on What's new itself, under the release.
//
// The changelog is one level (the arbiter, 2026-11-11: "What's new's old
// notes sit inside four nested boxes; one level"): the year is a heading,
// each month a row that opens, and a release the one box, wearing its own
// date. An entry carries only a human date string, "August 11, 2026", so the
// year and month are read back out of that one field rather than stored a
// second time. One release, one date, written once.
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export type ParsedDate = { year: number; monthIndex: number; day: number };

function parseEntryDate(date: string): ParsedDate | null {
  const m = /^([A-Za-z]+)\s+(\d{1,2}),\s*(\d{4})$/.exec(date.trim());
  if (!m) return null;
  const monthIndex = MONTH_NAMES.findIndex(
    (name) => name.toLowerCase() === m[1].toLowerCase(),
  );
  if (monthIndex < 0) return null;
  return { year: Number(m[3]), monthIndex, day: Number(m[2]) };
}

export type Dated = { entry: Entry; when: string };
export type MonthGroup = { key: string; label: string; entries: Dated[] };
export type YearGroup = { key: string; label: string; months: MonthGroup[]; count: number };

/**
 * Group entries into year > month, preserving array order at every level.
 * The list is newest first and stays that way; nothing here sorts, so a
 * hand-ordered list is never silently rearranged.
 *
 * A date this cannot parse does not vanish. It gets its own year and month
 * bucket labelled with the raw string and sits where the array already put
 * it, because a release dropping off the page is a worse failure than an
 * ugly heading.
 */
export function groupByYearMonth(entries: Entry[]): YearGroup[] {
  const years: YearGroup[] = [];

  for (const e of entries) {
    const parsed = parseEntryDate(e.date);
    const yearKey = parsed ? String(parsed.year) : `unparsed:${e.date}`;
    const monthKey = parsed ? `${parsed.year}-${parsed.monthIndex}` : yearKey;

    let year = years[years.length - 1];
    if (!year || year.key !== yearKey) {
      year = { key: yearKey, label: parsed ? String(parsed.year) : e.date, months: [], count: 0 };
      years.push(year);
    }

    let month = year.months[year.months.length - 1];
    if (!month || month.key !== monthKey) {
      month = { key: monthKey, label: parsed ? MONTH_NAMES[parsed.monthIndex] : e.date, entries: [] };
      year.months.push(month);
    }

    // Under "2026" and "August" the release says "August 11", not the whole string again.
    month.entries.push({ entry: e, when: parsed ? `${MONTH_NAMES[parsed.monthIndex]} ${parsed.day}` : e.date });
    year.count += 1;
  }

  return years;
}
