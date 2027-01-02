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

import { DOORS } from "./places";
import { ownPlain, wordsOf } from "./words";

const MONTHS = "January February March April May June July August September October November December".split(" ");
const DAYS = daily as Record<string, { name: string; kind?: string }[]>;

/** Whether the calendar marks a day ("December 6") as the feast of a saint of this own name. */
function markedFeast(day: string, own: string): boolean {
  const [month, date] = day.split(" ");
  const key = `${String(MONTHS.indexOf(month) + 1).padStart(2, "0")}-${date?.padStart(2, "0")}`;
  return (DAYS[key] ?? []).some((c) => c.kind === "feast" && wordsOf(c.name).includes(own));
}

/** She who is honoured above every saint stands before every saint who has her name. */
const THEOTOKOS = 5000;

function standingOf(saint: { slug: string; name: string; feastDays?: readonly string[] | null }, works: number): number {
  if (saint.slug === "theotokos") return THEOTOKOS;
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

/**
 * And of everything else that answers a word alike, what a reader most likely
 * means: the app's own page of that name ("prayers", "calendar"), then a book
 * of the Bible ("john", "psalm"), then the saints, then a prayer, a study, a
 * council or an event. A work of a Father and a word of the dictionary have
 * none, and stand by name after these.
 */
const KINDS: readonly [prefix: string, standing: number][] = [
  ["page-", 3000],
  ["passage-", 300],
  ["rule-", 90],
  ["akathist-", 90],
  ["struggle-", 85],
  ["feeling-", 85],
  ["theology-", 80],
  ["topic-", 70],
  ["council-", 70],
  ["apologetics-", 60],
  ["lesson-", 60],
  ["chant-", 60],
  ["setting-", 55],
  ["heresy-", 50],
  ["history-", 50],
  ["plan-", 50],
  ["walkthrough-", 50],
];

/** The front page of a part of the library comes before the smaller pages in it: "pray" is Prayers, then the Prayer rope. */
const FRONT = 500;

export function kindStanding(id: string, href = ""): number | undefined {
  const kind = KINDS.find(([prefix]) => id.startsWith(prefix))?.[1];
  return kind !== undefined && DOORS.some((door) => door.page === href) ? kind + FRONT : kind;
}

/**
 * The books in the Bible's own order ("gospel" is Matthew, Mark, Luke and
 * John). One with a number stands under the Apostle it is named for: "peter"
 * is Peter, then 1 Peter.
 */
export function bookStanding(name: string, at: number): number {
  return (/^\d/.test(name) ? 900 : 2500) + 90 - at;
}
