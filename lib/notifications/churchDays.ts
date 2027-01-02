// The days of the year Settings, Notifications can speak of (N55, "Feasts and fasts"): the four fasts as they begin, the
// twelve great feasts and Pascha, each on the day the reader's own calendar keeps it. Pure, and as light as Pascha alone:
// the calendar's own code carries the whole year's commemorations, which a page of switches has no use for.
// lib/notifications/__tests__/churchDays.test.ts holds these days to that calendar's, year by year, for both calendars
// and both reckonings.

import { paschaOf, type PaschaReckoning } from "@/lib/calendar/pascha";

export type ChurchDayId =
  | "great-lent"
  | "apostles-fast"
  | "dormition-fast"
  | "nativity-fast"
  | "nativity-of-the-theotokos"
  | "exaltation-of-the-cross"
  | "entry-of-the-theotokos"
  | "nativity-of-christ"
  | "theophany"
  | "meeting-of-the-lord"
  | "annunciation"
  | "entry-into-jerusalem"
  | "pascha"
  | "ascension"
  | "pentecost"
  | "transfiguration"
  | "dormition";

type When = { fromPascha: number } | { month: number; day: number };

/** What is counted from Pascha stands first and the fasts last, so a day that two of them share is led as the Church leads it. */
const DAYS: readonly { id: ChurchDayId; fast?: true; on: When }[] = [
  { id: "pascha", on: { fromPascha: 0 } },
  { id: "entry-into-jerusalem", on: { fromPascha: -7 } },
  { id: "ascension", on: { fromPascha: 39 } },
  { id: "pentecost", on: { fromPascha: 49 } },
  { id: "nativity-of-the-theotokos", on: { month: 9, day: 8 } },
  { id: "exaltation-of-the-cross", on: { month: 9, day: 14 } },
  { id: "entry-of-the-theotokos", on: { month: 11, day: 21 } },
  { id: "nativity-of-christ", on: { month: 12, day: 25 } },
  { id: "theophany", on: { month: 1, day: 6 } },
  { id: "meeting-of-the-lord", on: { month: 2, day: 2 } },
  { id: "annunciation", on: { month: 3, day: 25 } },
  { id: "transfiguration", on: { month: 8, day: 6 } },
  { id: "dormition", on: { month: 8, day: 15 } },
  { id: "great-lent", fast: true, on: { fromPascha: -48 } },
  { id: "apostles-fast", fast: true, on: { fromPascha: 57 } },
  { id: "dormition-fast", fast: true, on: { month: 8, day: 1 } },
  { id: "nativity-fast", fast: true, on: { month: 11, day: 15 } },
];

/** The eve of Sts. Peter and Paul, the last day of the Apostles' Fast. In a year of a late Pascha it can come before the first. */
const APOSTLES_FAST_ENDS: When = { month: 6, day: 28 };

export const isFast = (id: ChurchDayId): boolean => DAYS.some((d) => d.id === id && d.fast);

/** How far the Old Calendar stands behind (lib/calendar/orthodox.ts, shiftForStyle). */
const OLD_BEHIND = 13;
const DAY_MS = 86_400_000;

type Style = "new" | "old";

/** The civil day, at noon UTC as everywhere in the calendar. */
function civil(on: When, year: number, style: Style, reckoning: PaschaReckoning): Date {
  if ("fromPascha" in on) return new Date(paschaOf(year, reckoning).getTime() + on.fromPascha * DAY_MS);
  return new Date(Date.UTC(year, on.month - 1, on.day + (style === "old" ? OLD_BEHIND : 0), 12));
}

export type ChurchDay = {
  /** The civil day it is kept on, at noon UTC. */
  date: Date;
  /** What is kept, the one that leads first. More than one in a few years of a hundred. */
  ids: ChurchDayId[];
};

/** The days from `from` (the reader's civil day, at noon UTC), that day included, for a year and a little more. In order, each day once. */
export function churchDays(from: Date, style: Style, reckoning: PaschaReckoning, span = 370): ChurchDay[] {
  const first = Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate(), 12);
  const last = first + span * DAY_MS;
  const found = new Map<number, ChurchDay>();
  for (const { id, on } of DAYS) {
    // From the year before: an Old Calendar feast of December falls in the January after it.
    for (let year = from.getUTCFullYear() - 1; year <= new Date(last).getUTCFullYear(); year += 1) {
      const date = civil(on, year, style, reckoning);
      const at = date.getTime();
      if (at < first || at >= last) continue;
      if (id === "apostles-fast" && at > civil(APOSTLES_FAST_ENDS, year, style, reckoning).getTime()) continue;
      const day = found.get(at);
      if (day) day.ids.push(id);
      else found.set(at, { date, ids: [id] });
    }
  }
  return [...found.values()].sort((a, b) => a.date.getTime() - b.date.getTime());
}

/** The hour the phone speaks of a day: six in the evening, the day before, as the Church's own day begins. By the clock where the reader is. */
export const SAID_AT = 18;

export function saidAt(date: Date): Date {
  return new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() - 1, SAID_AT);
}
