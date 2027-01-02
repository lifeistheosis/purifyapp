import { toneOfWeek } from "@/lib/calendar/octoechos";
import { paschaOf, type PaschaReckoning } from "@/lib/calendar/pascha";

import { homeWall, sungIn } from "./shelves";
import { CHANT_TRADITIONS, type ChantIndexRow, type ChantTradition, type ChantWhen, type ChantWindow } from "./types";

/**
 * What the Chants home offers today (1.7): the chant to open on, and the rows
 * under it. Pure: handed the index, the reader's day and their calendar, so
 * it is tested without a screen, and it runs on the device (the apps' export
 * would freeze a server's "today" at its build day).
 *
 * The rows are the owner's plan of 2026-10-16: this week's tone, the feast,
 * the Psalms ("we love singing the Psalms in the Orthodox Church"), short
 * chants, and by tradition. The library starts with one chant, so the home
 * is built to read well with few: a row with nothing in it is not drawn, a
 * row is not drawn to repeat the one chant already at the top, the tradition
 * chips need two traditions to choose between, and "All chants" needs two
 * chants to list. No placeholder ever stands in for a chant
 * (docs/editorial-standards.md: empty sections render nothing).
 */
export type CalStyle = "new" | "old";

/** A chant this short or shorter is a "short chant". */
export const SHORT_SECONDS = 120;
/** The Old Calendar keeps a fixed feast this many days later by the civil date. */
const JULIAN_OFFSET_DAYS = 13;

const DAY_MS = 86_400_000;
function dayNumber(d: Date): number {
  return Math.floor(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) / DAY_MS);
}
function monthDayNumber(year: number, mmdd: string): number {
  const [m, d] = mmdd.split("-").map(Number);
  return Math.floor(Date.UTC(year, m - 1, d) / DAY_MS);
}

/** A window's days in one year of the reader's civil calendar, first and last. */
function windowSpan(w: ChantWindow, year: number, style: CalStyle, reckoning: PaschaReckoning): [number, number] {
  if ("paschal" in w) {
    const pascha = dayNumber(paschaOf(year, reckoning));
    return [pascha + w.paschal[0], pascha + w.paschal[1]];
  }
  const shift = style === "old" ? JULIAN_OFFSET_DAYS : 0;
  const from = monthDayNumber(year, w.fixed[0]) + shift;
  let to = monthDayNumber(year, w.fixed[1]) + shift;
  // A span over the new year ("12-25" to "01-06") ends in the next one.
  if (to < from) to = monthDayNumber(year + 1, w.fixed[1]) + shift;
  return [from, to];
}

/** Whether a chant has days of its own: a feast's, or a season's. It is offered on them and on no other. */
export const hasDays = (row: Pick<ChantIndexRow, "when">): boolean => Boolean(row.when.windows?.length);

/**
 * Whether `date` is one of a chant's own days. A feast's hymns sing of it as come ("This is the day of Resurrection"),
 * so they are never offered before it: until January 2027 they were, from seven days ahead, and the Paschal Canon
 * stood at the top of Chants from Palm Sunday on, and on Great Friday itself. What is sung before a feast has the days
 * before it for its own.
 */
export function isDue(when: ChantWhen, date: Date, style: CalStyle, reckoning: PaschaReckoning = "orthodox"): boolean {
  if (!when.windows?.length) return false;
  const day = dayNumber(date);
  const year = date.getUTCFullYear();
  return when.windows.some((w) =>
    [year - 1, year, year + 1].some((y) => {
      const [from, to] = windowSpan(w, y, style, reckoning);
      return from <= day && day <= to;
    }),
  );
}

/** Great Monday to Great Saturday, by the Pascha the reader keeps. */
export function inHolyWeek(date: Date, reckoning: PaschaReckoning = "orthodox"): boolean {
  const before = dayNumber(paschaOf(date.getUTCFullYear(), reckoning)) - dayNumber(date);
  return before >= 1 && before <= 6;
}

export type HomeSection =
  | { id: "feast"; rows: ChantIndexRow[] }
  | { id: "tone"; tone: number; rows: ChantIndexRow[] }
  | { id: "psalms"; rows: ChantIndexRow[] }
  | { id: "short"; rows: ChantIndexRow[] };

export type ChantsHome = {
  /**
   * The chant at the top: today's feast, cover or not, on its own days; in
   * Holy Week one that fits a fast, or none; else the one with a cover among
   * this week's tone, else the newest with a cover (restingChant).
   */
  featured: ChantIndexRow | null;
  sections: HomeSection[];
  /** The traditions to filter by: empty unless there are two to choose between. */
  traditions: ChantTradition[];
  /** Every chant, by name: null until there are two. */
  all: ChantIndexRow[] | null;
};

/** The chant added last. */
export function newestChant(index: ChantIndexRow[]): ChantIndexRow | null {
  return [...index].sort((a, b) => b.addedOn.localeCompare(a.addedOn) || a.title.localeCompare(b.title))[0] ?? null;
}

/**
 * The chant to open on when nothing is due (1.8): of the chants with a
 * cover, the one sung in the most languages, so most readers meet one they
 * can follow (the owner, 2026-10-31: Psalm 135, in four, over Psalm 117, in
 * Arabic only), and the newest of those where two tie. A cover first, so the
 * first thing on Chants is a picture and not a plate. Only with no cover
 * anywhere is it the newest of all.
 */
export function restingChant(index: ChantIndexRow[]): ChantIndexRow | null {
  const covered = index.filter((r) => r.cover);
  if (!covered.length) return newestChant(index);
  const most = Math.max(...covered.map((r) => r.variants.length));
  return newestChant(covered.filter((r) => r.variants.length === most));
}

/** The traditions present in a list, in the order the browse row gives them. */
export function traditionsIn(index: ChantIndexRow[]): ChantTradition[] {
  const present = new Set(index.flatMap((r) => r.traditions));
  return CHANT_TRADITIONS.filter((t) => present.has(t));
}

/** The chants with a version in one tradition. */
export function inTradition(index: ChantIndexRow[], tradition: ChantTradition | null): ChantIndexRow[] {
  return tradition ? index.filter((r) => r.traditions.includes(tradition)) : index;
}

export function chantsHome(index: ChantIndexRow[], date: Date, style: CalStyle, reckoning: PaschaReckoning = "orthodox"): ChantsHome {
  const tone = toneOfWeek(date, reckoning)?.tone ?? null;
  const feast = index.filter((r) => isDue(r.when, date, style, reckoning));
  // The rest of the year's choice is of the chants for any day. The troparion
  // of Pascha is in the fifth tone, and is not that tone's chant in Lent.
  const anyDay = index.filter((r) => !hasDays(r));
  const toned = tone ? anyDay.filter((r) => r.tone === tone) : [];
  // A feast's chant opens the home on its own days, picture or not (the
  // Paschal Canon from the night of Pascha through Bright Week). In Holy Week,
  // while the library holds no hymn of those days, a prayer for mercy does.
  // Else the top is a chant with a cover: this week's tone's, else the
  // resting chant (restingChant: the one in the most languages); and only
  // where none has a cover, the week's tone's, else the newest's.
  const ofTheFeast = feast.find((r) => r.cover) ?? feast[0];
  const featured =
    ofTheFeast ??
    (inHolyWeek(date, reckoning)
      ? restingChant(anyDay.filter((r) => r.when.fast))
      : (toned.find((r) => r.cover) ?? restingChant(anyDay.filter((r) => r.cover)) ?? toned[0] ?? newestChant(anyDay)));

  const sections: HomeSection[] = [];
  // A row with nothing in it, or only the chant already at the top, is not drawn.
  const worth = (rows: ChantIndexRow[]) => rows.length > 1 || (rows.length === 1 && rows[0].slug !== featured?.slug);
  if (worth(feast)) sections.push({ id: "feast", rows: feast });
  if (tone && worth(toned)) sections.push({ id: "tone", tone, rows: toned });
  const psalms = index.filter((r) => r.kind === "psalm");
  if (worth(psalms)) sections.push({ id: "psalms", rows: psalms });
  const short = index.filter((r) => r.shortest <= SHORT_SECONDS);
  if (worth(short)) sections.push({ id: "short", rows: short });

  const traditions = traditionsIn(index);
  return {
    featured,
    sections,
    traditions: traditions.length >= 2 ? traditions : [],
    all: index.length >= 2 ? [...index].sort((a, b) => a.title.localeCompare(b.title)) : null,
  };
}

/**
 * What the Chants home shows (2.2, N15): the chant it opens on, whether this is its feast, and every other under it.
 *
 * It opens on the day's chant where that is sung in the language the reader has chosen, else on the library's first that
 * is, and never on a feast's out of its days. Before the day is known (a page the server draws) it is the resting chant.
 * The wall under it keeps every chant all year, so a singer may learn the canon of Pascha in Lent; what is out of its
 * days stands last on it.
 */
export function homeOf<Row extends ChantIndexRow>(
  index: readonly Row[],
  { today, style, reckoning, language }: { today: Date | null; style: CalStyle; reckoning: PaschaReckoning; language: string | null },
): { featured: Row | null; due: boolean; more: Row[] } {
  const all = [...index];
  const due = (row: ChantIndexRow) => Boolean(today && isDue(row.when, today, style, reckoning));
  const waits = (row: ChantIndexRow) => hasDays(row) && !due(row);
  const ofDay = today ? chantsHome(all, today, style, reckoning).featured : restingChant(all.filter((r) => !hasDays(r)));
  const day = ofDay ? (index.find((r) => r.slug === ofDay.slug) ?? null) : null;
  const featured = day && sungIn(day, language) ? day : (homeWall(index, { featured: null, language }).find((r) => !waits(r)) ?? null);
  return {
    featured,
    due: Boolean(featured && due(featured)),
    more: homeWall(index, { featured: featured?.slug ?? null, language, waits }),
  };
}
