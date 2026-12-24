// Of several saints with one name, who comes first.
//
// They came by the alphabet, so "St Nicholas" opened on Nicholas Cabasilas and
// the Wonderworker stood fourth, past the three the results show at first; the
// Apostle Peter stood last of the Peters. No list of favourites decides it: the
// Church's own keeping does. Those the Scriptures name come first, then by how
// many days of the year are kept for a saint, then whether the calendar marks
// his day a feast, then how much of his is in the library to read.

import daily from "@/data/calendar/daily-saints.json";
import { allWorks } from "@/lib/reading/surfaces";
import { SAINTS } from "@/lib/saints/saints";

import { ownPlain, wordsOf } from "./words";

const MONTHS = "January February March April May June July August September October November December".split(" ");
const DAYS = daily as Record<string, { name: string; kind?: string }[]>;

/** Whether the calendar marks a day ("December 6") as the feast of a saint of this own name. */
function markedFeast(day: string, own: string): boolean {
  const [month, date] = day.split(" ");
  const key = `${String(MONTHS.indexOf(month) + 1).padStart(2, "0")}-${date?.padStart(2, "0")}`;
  return (DAYS[key] ?? []).some((c) => c.kind === "feast" && wordsOf(c.name).includes(own));
}

function standingOf(saint: { name: string; feastDays?: readonly string[] | null }, works: number): number {
  const days = saint.feastDays ?? [];
  const own = ownPlain(saint.name).split(" ")[0];
  return (
    (/\b(?:Apostles?|Evangelist|Forerunner|Archangel|Prophet|Prophetess)\b/.test(saint.name) ? 1000 : 0) +
    Math.min(days.length, 9) * 100 +
    (days.some((d) => markedFeast(d, own)) ? 50 : 0) +
    Math.min(works, 9)
  );
}

/** Every saint of the library with his standing, by slug. */
export function saintStandings(): ReadonlyMap<string, number> {
  const works = new Map<string, number>();
  for (const w of allWorks()) works.set(w.saintSlug, (works.get(w.saintSlug) ?? 0) + 1);
  return new Map(SAINTS.map((s) => [s.slug, standingOf(s, works.get(s.slug) ?? 0)]));
}
