// The day under the front page's picture: its date, its fast, its saint and its readings.
//
// Asked on the server, so the page carries four lines of words and none of the calendar. The server cannot know which
// day it is for the visitor, only which days it is somewhere: two at any moment, three for a part of each day. The page
// carries each, New York's first, and shows the visitor's own before it is painted (components/marketing/front).

import { churchDayOf } from "@/lib/calendar/churchDay";
import type { CourseOrder } from "@/lib/calendar/course";
import { movableLabelOn, paschaOf, shiftForStyle, type PaschaReckoning, type ReadingRef } from "@/lib/calendar/orthodox";
import { paschaReckoningFor } from "@/lib/calendar/pascha";
import type { CalendarStyleDefault } from "@/lib/calendar/styleDefault";
import { HERITAGE_STEMS } from "@/lib/marketing/heritagePictures";
import { COVER_FACES, saintPicture, type SaintPicture } from "@/lib/today/saintFaces";

export type FrontDay = {
  /** The civil day: 2027-01-18. */
  day: string;
  /** Its middle, as the calendar reckons. */
  at: Date;
  name: string | null;
  /** The page of the saint, or of the feast's saint; else the calendar. */
  href: string;
  /** The fast's rule, for calendar.fast.<rule>.label; null on a day whose rule is known to be wrong (fastIsKnownWrong). */
  fast: string | null;
  face: { picture: SaintPicture; cover: readonly [number, number] | null } | null;
  readings: readonly ReadingRef[];
};

const HOUR = 3_600_000;
const civilDay = (at: Date, timeZone: string) =>
  new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(at);

/** Every civil day it is somewhere at this moment, New York's first. */
export function daysUnderWay(now: Date): string[] {
  const days = [civilDay(now, "America/New_York")];
  // The last place to leave a day is twelve hours behind Greenwich, the first to enter one fourteen ahead.
  for (let ahead = -12; ahead <= 14; ahead++) days.push(new Date(now.getTime() + ahead * HOUR).toISOString().slice(0, 10));
  return [...new Set(days)];
}

const stem = (file: string) => file.slice(file.lastIndexOf("/") + 1).replace(/\.(?:jpe?g|png|webp|avif)$/, "");
const heritage = new Set(HERITAGE_STEMS);

/**
 * The saint's face for this page, or none. A picture on the heritage list is never used where Purify is shown to win
 * people over (lib/marketing/heritagePictures.ts), so on those days the row has no face, and never another saint's.
 */
export function frontFace(saint: { slug: string; iconUrl?: string } | null): FrontDay["face"] {
  const picture = saintPicture(saint, false);
  if (!saint || !picture || heritage.has(stem(picture.src))) return null;
  const point = COVER_FACES[saint.slug];
  if (picture.kind === "icon") return { picture, cover: null };
  const fallback = picture.fallback && !heritage.has(stem(picture.fallback)) ? picture.fallback : null;
  return { picture: { ...picture, fallback }, cover: point ? [point[0], point[1]] : null };
}

/** What the calendar says of a day it knows no rule of its own for. */
const PLAIN = ["noFast", "wednesdayFast", "fridayFast"];

/**
 * Whether the calendar is known to say the wrong fast on this day: `rule` is its answer (docs/editorial/
 * fasting-rule-matrix.md, A1, A2 and A4 to A7). Each waits for a priest's word, and this page speaks to everyone, so on
 * those days its row leaves the fast out. A day speaks again by itself, once its rule has been put right.
 */
export function fastIsKnownWrong(at: Date, style: CalendarStyleDefault, rule: string, daysToPascha: number): boolean {
  const kept = shiftForStyle(at, style);
  const month = kept.getUTCMonth() + 1;
  const day = kept.getUTCDate();
  const is = (m: number, d: number) => month === m && day === d;
  // The Eve of Theophany, the Beheading of the Forerunner and the Exaltation of the Cross are fasts of their own.
  if (is(1, 5) || is(8, 29) || is(9, 14)) return PLAIN.includes(rule);
  // Theophany lets the fast of a Wednesday or a Friday go.
  if (is(1, 6)) return rule !== "noFast" && PLAIN.includes(rule);
  // The last days before the Nativity are stricter than fish, on a Saturday and a Sunday too.
  if (month === 12 && day >= 20 && day <= 24) return rule === "nativityWeekend";
  // Great Saturday is the one Saturday of the year that is a strict fast.
  return daysToPascha === 1 && rule === "lentWineOil";
}

/** The front page knows no visitor's Church, so it keeps the Pascha churchDayOf keeps when it is told of none. */
const PASCHA: PaschaReckoning = "orthodox";
/** The order that churchDayOf reads for a reader who has named no Church. */
const NO_CHURCH: CourseOrder = "slavic";
/** Lazarus Saturday to Pascha itself, the Ascension and Pentecost, by days from Pascha. */
const GREATER = new Set([-8, -7, -6, -5, -4, -3, -2, -1, 0, 39, 49]);

/**
 * The name of a day that moves with Pascha and is greater than any saint of its date. churchDayOf names the date's own
 * first, so Pascha itself would read as a saint's relics.
 */
export function movingDay(at: Date, reckoning: PaschaReckoning = PASCHA): string | null {
  const days = Math.round((at.getTime() - paschaOf(at.getUTCFullYear(), reckoning).getTime()) / (24 * HOUR));
  return GREATER.has(days) ? movableLabelOn(at, reckoning) : null;
}

/**
 * One day for one calendar. The front page asks for it with no Church; a new reader's first steps ask with the order of
 * the Church they have just named, and the day is then that Church's own, its Pascha too (Finland's is the Western).
 */
export function frontDay(day: string, style: CalendarStyleDefault, order: CourseOrder = NO_CHURCH): FrontDay {
  const at = new Date(`${day}T12:00:00Z`);
  const { headline, headlineSaint, fast, readings, pascha } = churchDayOf(at, style, order);
  const moving = movingDay(at, paschaReckoningFor(order, style));
  const saint = moving ? null : headlineSaint;
  return {
    day,
    at,
    // A feast by its own name, as the Sunday letter has it (lib/email/weekly.ts): "The Annunciation", with her icon.
    name: moving ?? (headline?.kind === "feast" ? null : saint?.name) ?? headline?.name ?? null,
    href: saint ? `/saints/${saint.slug}` : "/calendar",
    fast: fastIsKnownWrong(at, style, fast.ruleId, pascha.daysAway) ? null : fast.ruleId,
    face: frontFace(saint),
    readings,
  };
}
