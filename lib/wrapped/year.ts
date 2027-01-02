// A reader's own 2026, out of what was found of it (N85). Pure: ./gather.ts finds it on the account and on the phone, this
// works out what can be told, and ./story.ts tells it. What there is nothing of is null or empty, and is left out.

import { commemorationsOn, isoDay, type CalStyle, type PaschaReckoning } from "@/lib/calendar/orthodox";
import profiledSaints from "@/data/calendar/profiled-saints.json";
import { BADGE_ORDER, type BadgeId } from "@/lib/profile/badges";
import { feastDate as nameDayOf, parseFeast } from "@/lib/profile/nameDay";
import type { SaintBrief } from "@/lib/saints/brief";
import { feastDate, GREAT_FEASTS } from "@/lib/shop/feasts";
import { computeStreak } from "@/lib/streak/compute";
import { FIRST_DAY, isTold, TOLD_YEAR } from "./dates";

/** What was found. A day is "2026-10-03", the reader's own. */
export type Found = {
  /** The name they chose for themselves. */
  name: string | null;
  /** The day their account was made; null with no account. */
  joined: string | null;
  /** The days they were here, in any order, one day as often as it was found. */
  days: readonly string[];
  /** How many times they prayed in that year: the prayers they checked off. Which ones is never asked. */
  prayed: number;
  /** What they read to its end: a reading plan, or a work by its title. */
  finished: readonly { plan?: string; title?: string; day: string }[];
  kept: Kept;
  patron: string | null;
  given: Given;
  badges: readonly BadgeId[];
};

export type Kept = {
  verses: number;
  marks: number;
  notes: number;
  saints: number;
  /** One of them, in its words. */
  verse: { text: string; label: string } | null;
};
/** What they gave other readers in Community: never to whom. */
export type Given = { amens: number; words: number; greetings: number };

/** A saint as a scene names them. `slug` and `icon` are there when the app has a page and a picture. */
export type SaintSeen = { name: string; slug: string | null; icon: string | null };

export type ReaderYear = {
  name: string | null;
  /** Their account was made in the year that is told. */
  first: boolean;
  came: { day: string; feast: string | null; saint: SaintSeen | null } | null;
  days: readonly string[];
  /** The days of each month from the first they were here in to December. */
  months: readonly { month: number; days: number }[];
  prayed: number;
  run: { from: string; days: number } | null;
  finished: readonly { plan?: string; title?: string }[];
  kept: Kept;
  /** The great feasts they were here on, by their key, in the order they came. */
  feasts: readonly string[];
  patron: (SaintSeen & { day: string | null; here: boolean }) | null;
  given: Given;
  badges: readonly BadgeId[];
};

export type Calendar = { style: CalStyle; pascha: PaschaReckoning };

const noon = (day: string) => new Date(`${day}T12:00:00Z`);

/** The great feasts from the day Purify opened to the end of the year, each with its day on the reader's calendar. */
export function feastsOf({ style, pascha }: Calendar): { key: string; day: string }[] {
  return GREAT_FEASTS.map((f) => {
    const at = feastDate(f, TOLD_YEAR, pascha);
    // The fixed feasts are kept thirteen days later on the old calendar; those that go by Pascha are not.
    if (style === "old" && "month" in f.on) at.setUTCDate(at.getUTCDate() + 13);
    return { key: f.key, day: isoDay(at) };
  })
    .filter((f) => f.day >= FIRST_DAY && isTold(f.day))
    .sort((a, b) => (a.day < b.day ? -1 : 1));
}

const BY_SLUG = new Map((profiledSaints as SaintBrief[]).map((s) => [s.slug, s]));

/** Whose day it was: the great feast, or the saint the Church names first that day and has a picture of. */
function dayOf(day: string, calendar: Calendar): { feast: string | null; saint: SaintSeen | null } {
  const feast = feastsOf(calendar).find((f) => f.day === day)?.key ?? null;
  const all = commemorationsOn(noon(day), calendar.style).filter((c) => c.saint);
  const one = all.find((c) => c.saint?.iconUrl) ?? all[0];
  return { feast, saint: one?.saint ? { name: one.saint.name, slug: one.saint.slug, icon: one.saint.iconUrl ?? null } : null };
}

/** Their longest run, as the app itself counts one: so many days, and the day it began. */
export function longestRun(days: readonly string[]): { from: string; days: number } | null {
  const last = days.at(-1);
  if (!last) return null;
  const best = computeStreak(days, last).best;
  for (let i = 0; i < days.length; i++)
    if (computeStreak(days.slice(0, i + 1), days[i]).run === best) return { from: days[i - best + 1], days: best };
  return null;
}

/** There is a day of that year to tell of them. */
export const hasDay = ({ joined, days }: Found): boolean => [joined, ...days].some((day) => !!day && isTold(day));

export function yearOf(found: Found, calendar: Calendar): ReaderYear {
  const days = [...new Set(found.days)].filter(isTold).sort();
  const here = new Set(days);
  const joined = found.joined && isTold(found.joined) ? found.joined : null;
  // The account may be younger than the first day on this phone, or older than the first day anything was kept.
  const day = [joined, days[0]].filter((d): d is string => !!d).sort()[0];
  const from = day ? Number(day.slice(5, 7)) : 13;
  const months = Array.from({ length: Math.max(0, 13 - from) }, (_, i) => ({ month: from + i, days: days.filter((d) => Number(d.slice(5, 7)) === from + i).length }));
  const saint = found.patron ? BY_SLUG.get(found.patron) : undefined;
  const feast = parseFeast(saint?.feastDays[0]);
  const own = feast ? isoDay(nameDayOf(feast, TOLD_YEAR, calendar.style)) : null;
  return {
    name: found.name,
    first: !!joined,
    came: day ? { day, ...dayOf(day, calendar) } : null,
    days,
    months,
    prayed: found.prayed,
    run: longestRun(days),
    finished: found.finished.filter((f) => isTold(f.day)).map(({ plan, title }) => ({ plan, title })),
    kept: found.kept,
    feasts: feastsOf(calendar)
      .filter((f) => here.has(f.day))
      .map((f) => f.key),
    patron: saint ? { name: saint.name, slug: saint.slug, icon: saint.iconUrl ?? null, day: own, here: !!own && here.has(own) } : null,
    given: found.given,
    badges: BADGE_ORDER.filter((b) => found.badges.includes(b)),
  };
}
