// The prayer book on Prayers, in order (2.1, N25, Ven's word: "i want a full redesign"). Pure: a test can read it.
//
// Every prayer we have stands here once, in six groups by when it is needed, all of them open. What stands above the book
// on the page is not in it: the day's three (./trip.ts) and the four ways to pray (./ways.ts). A prayer we do not have the
// words of is not named. In the book of 1.8 the chapters were the registry's four categories, opened one at a time.
//
// The Church year stands first in its season: the Prayer of St Ephrem in Great Lent, the Paschal prayers for the forty
// days of Pascha.

import { paschaOf, type PaschaReckoning } from "@/lib/calendar/pascha";
import { startOfDayUtc } from "@/lib/calendar/orthodox";
import { AKATHISTS_HREF } from "@/lib/prayers/akathists";
import { bookPlate } from "@/lib/prayers/plates";
import { getRuleMeta } from "@/lib/prayers/rules";

export type BookRow = {
  /** A rule's id, or the name of what is not one: "names", "akathist". */
  id: string;
  href: string;
  titleKey: string;
  /** For whom or for when it is, where that is not plain from its name. */
  lineKey?: string;
  minutes?: number;
  /** Its icon, cut for a row. */
  plate: string;
};

/** Those a reader prays for: a page of its own since 2.1 (it stood under Your rule). */
export const NAMES_HREF = "/prayers/names";

export type BookGroupId = "heart" | "day" | "need" | "others" | "communion" | "year";
export type BookGroup = { id: BookGroupId; nameKey: string; rows: BookRow[] };

/** A prayer of the registry: its page, its name and its length are the registry's own. */
function prayer(id: string, lineKey?: string): BookRow {
  const rule = getRuleMeta(id);
  if (!rule) throw new Error(`The prayer book names a prayer that is not in the registry: ${id}`);
  return { id, href: rule.href, titleKey: `prayers.rule.${id}.title`, lineKey, minutes: rule.estimatedMinutes, plate: bookPlate(id) };
}

const GROUPS: readonly BookGroup[] = [
  { id: "heart", nameKey: "bible.highlight.idea.byHeart", rows: [prayer("lords-prayer"), prayer("creed")] },
  { id: "day", nameKey: "prayersNew.throughTheDay", rows: [prayer("upon-waking"), prayer("before-meals"), prayer("after-meals"), prayer("before-sleep")] },
  { id: "need", nameKey: "prayersNew.inNeed", rows: [prayer("repentance"), prayer("protection")] },
  {
    id: "others",
    nameKey: "prayersNew.forOthers",
    rows: [
      // The reader's own names, living and departed: they are kept on a page and not in the registry.
      { id: "names", href: NAMES_HREF, titleKey: "prayers.mine.namesHeading", lineKey: "prayers.mine.namesSub", plate: bookPlate("names") },
      prayer("departed"),
    ],
  },
  { id: "communion", nameKey: "prayersNew.atCommunion", rows: [prayer("pre-communion"), prayer("thanksgiving")] },
  {
    id: "year",
    nameKey: "saints.theChurchYear",
    rows: [
      prayer("lent-ephrem", "prayersNew.forLent"),
      { id: "akathist", href: AKATHISTS_HREF, titleKey: "prayers.akathist.theotokos.title", lineKey: "prayersNew.toTheotokos", plate: bookPlate("akathist") },
      prayer("pascha", "prayersNew.forPascha"),
    ],
  },
];

export type BookSeason = "lent" | "pascha" | null;

const DAY = 86_400_000;

/**
 * Whether the day is one of Great Lent, in which the Prayer of St Ephrem is said (Clean Monday to Great Wednesday), or one
 * of the forty of Pascha, by the Pascha the reader keeps.
 */
export function bookSeason(today: Date, reckoning: PaschaReckoning = "orthodox"): BookSeason {
  const day = startOfDayUtc(today);
  const away = Math.round((startOfDayUtc(paschaOf(day.getUTCFullYear(), reckoning)).getTime() - day.getTime()) / DAY);
  if (away <= 48 && away >= 4) return "lent";
  return away <= 0 && away > -39 ? "pascha" : null;
}

const FIRST: Readonly<Record<Exclude<BookSeason, null>, string>> = { lent: "lent-ephrem", pascha: "pascha" };

/** The book as it stands in a season: the year's own group first, and in it the season's prayer. */
export function prayerBook(season: BookSeason = null): BookGroup[] {
  if (!season) return [...GROUPS];
  const year = GROUPS.find((g) => g.id === "year")!;
  const first = year.rows.find((r) => r.id === FIRST[season])!;
  return [{ ...year, rows: [first, ...year.rows.filter((r) => r !== first)] }, ...GROUPS.filter((g) => g !== year)];
}
