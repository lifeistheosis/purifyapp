// Today's first screen, "The hour" (2.1, his pick of 2026-12-27): what it says, worked out once.
//
// Two readers of this: the screen itself, on the reader's device (components/today/FirstScreen.tsx), and the table the
// page carries for the script that fills the screen before the first paint (./firstPaint.ts). Both take every word from
// here, so the script and the screen cannot say two different things.
//
// Pure. The day, the hour and the reader's choices are handed in.

import { TEST_BUILD } from "@/lib/build/testBuild";
import { CHURCHES } from "@/lib/calendar/churches";
import { churchDayOf, type ChurchDay } from "@/lib/calendar/churchDay";
import type { CourseOrder } from "@/lib/calendar/course";
import { shiftForStyle, type CalStyle, type Commemoration, type PaschaReckoning, type ReadingRef } from "@/lib/calendar/orthodox";
import { paschaReckoningFor } from "@/lib/calendar/pascha";
import { fastView, type FastingRule } from "@/lib/onboarding/space";
import type { HourRuleId } from "@/lib/prayers/ruleForHour";
import type { SaintBrief } from "@/lib/saints/brief";
import { dayLead, greatFeastOn } from "@/lib/today/greeting";
import { saintPicture } from "@/lib/today/saintFaces";

/* ── The pictures ── */

/** The two drawings of the hour, and the four icons, each at the address the page asks for. */
export type FirstPicture = {
  /** On a phone, and a feast's icon at every width. */
  src: string;
  /** From 768 wide; the reading side's own cut, where the drawing has one for each. */
  wide?: string;
  wideRtl?: string;
  /** Where an icon keeps its middle when it is cut to another shape. */
  focus?: string;
};

// The monk looks away from the words, to the light, so he is turned round where the page is read from the right.
const BY_DAY: FirstPicture = { src: "/today/morning.v2.webp", wide: "/today/morning-wide.v2.webp", wideRtl: "/today/morning-wide-rtl.v2.webp" };

export const HOUR_PICTURES: Readonly<Record<HourRuleId, FirstPicture>> = {
  morning: BY_DAY,
  // The picture stays at eleven, where the prayer turns: there are two drawings, and it is still day.
  midday: BY_DAY,
  // The church is never turned: the lower bar of its cross slants one way.
  evening: { src: "/today/evening.v2.webp", wide: "/today/evening-wide.v2.webp", wideRtl: "/today/evening-wide-rtl.v2.webp" },
};

/**
 * The great feasts that have an icon with its rights recorded (docs/licensing/SHOP_MEDIA.md; Pentecost's,
 * docs/licensing). On the others the hour's drawing stands, with the feast's name.
 *
 * Christ's face stands high in Pascha's and the Dormition's, where the bar's buttons are: these two carry a dark headroom
 * of their own that melts into the icon, and are set so His halo begins where the bar ends (`--halo`, first-screen.css), at every size.
 */
export const FEAST_PICTURES: Readonly<Record<string, FirstPicture>> = {
  "nativity-of-christ": { src: "/today/nativity.v1.webp", focus: "50% 36%" },
  pascha: { src: "/today/anastasis.v2.webp", focus: "50% calc(var(--halo) - 33.5cqw)" },
  pentecost: { src: "/today/pentecost.v1.webp", focus: "50% 40%" },
  dormition: { src: "/today/dormition.v2.webp", focus: "50% calc(var(--halo) - min(33.4cqw, 24.7cqw + 2.1rem))" },
  // January 6, the Baptism of Christ from a Gospel book of Constantinople: on Ven's own phone alone, until a priest has looked at it once.
  ...(TEST_BUILD ? { theophany: { src: "/today/theophany.v1.webp", focus: "47% 36%" } } : null),
};

/* ── The day ── */

/** A great feast as the title: its name, the page it opens, and its icon where the app has one. */
export type FirstFeast = { key: string; name: string; href: string; picture: FirstPicture | null };

export function firstFeast(day: ChurchDay, style: CalStyle, reckoning: PaschaReckoning): FirstFeast | null {
  const lookup = shiftForStyle(day.today, style);
  const great = greatFeastOn(day.today, lookup, reckoning);
  if (!great) return null;
  // Its own page, where its hymns are, when the calendar's name of the day is this feast and has one.
  const slug = day.headline?.name === great.name ? day.headline.saint?.slug : undefined;
  return { key: great.key, name: great.name, href: slug ? `/saints/${slug}` : "/calendar", picture: FEAST_PICTURES[great.key] ?? null };
}

/** The catalog's key for the fast as the line says it, or null where the reader is shown none. */
export function firstFastKey(day: Pick<ChurchDay, "fast">, rule: FastingRule): string | null {
  const shown = fastView(day.fast.kind, rule);
  if (!shown) return null;
  // "Wednesday, January 27 · Wednesday fast" says the weekday twice.
  const plain = shown.mode === "plain" || day.fast.ruleId === "wednesdayFast" || day.fast.ruleId === "fridayFast";
  return plain ? "today.fastPlain.label" : `calendar.fast.${day.fast.ruleId}.label`;
}

/**
 * The days that have an icon of their own in the app beside their saints', by the calendar's name of each: an icon of the
 * very thing the day keeps, never of something like it. `href`: the page that tells of it, or the calendar's day. `story`:
 * the name of the story told on it (./stories), since there is no saint's page to take one from.
 */
export const DAY_ICONS: Readonly<Record<string, { src: string; href: string; story?: string }>> = {
  "Synaxis of the Three Holy Hierarchs": { src: "/icons/prayer/three-hierarchs.v2.jpg", href: "/calendar", story: "three-holy-hierarchs" },
  "Holy Glorious and All-Praised Leaders of the Apostles Peter and Paul": { src: "/history/media/missions-of-apostle-paul.v1.jpg", href: "/calendar" },
  "Commemoration of the Second Ecumenical Council": { src: "/covers/councils/first-constantinople.v1.jpg", href: "/councils/first-constantinople" },
  // One of the six, with its Fathers about the throne: Dionisius's Council of Ephesus.
  "Holy Fathers of the Six Ecumenical Councils": { src: "/covers/councils/ephesus-ferapontov.v1.jpg", href: "/councils" },
  "Vladimir Icon of the Theotokos": { src: "/icons/prayer/theotokos-of-vladimir.jpg", href: "/saints/theotokos" },
  // Hers, as the calendar's own file joins her other forefeast to her page.
  "Forefeast of the Annunciation": { src: "/icons/prayer/theotokos-of-vladimir.jpg", href: "/saints/theotokos" },
  "Forefeast of the Nativity of the Theotokos": { src: "/icons/prayer/theotokos-of-vladimir.jpg", href: "/saints/theotokos" },
};

/** Whom the day is of, in the row under Begin: not on a great feast, which is the title already. */
export type FirstSaint = {
  name: string;
  href: string;
  /** A feast of the day; with no saint of its own the row calls it that, as Community does (components/community/feed/PurifyRows.tsx). */
  feast: boolean;
  saint: SaintBrief | null;
  /** The day's own icon (DAY_ICONS), where no saint's page brings one. */
  icon: string | null;
  /** Which story would be told here (lib/today/stories): his page's name, or the day's own. */
  story: string | null;
  /** The feast of the day, named over the saint who stands for it; or the saint the calendar names first, named after him. */
  above: string | null;
  also: string | null;
  /** What is said of him under his name: his title, or the calendar's own line where he has no page to take one from. */
  line: string | null;
  /** The day of his own calendar this is ("01-17"): his story is told on one of them (lib/today/stories, `storyOn`). */
  on: string;
};

const SMALL = new Set(["a", "and", "at", "by", "for", "from", "her", "his", "in", "of", "on", "the", "their", "with"]);
const wordsOf = (s: string) => (s.toLowerCase().match(/\p{L}+/gu) ?? []).filter((w) => !SMALL.has(w));
/** His title, unless his name has said it already ("St. Macarius the Great of Egypt", "Of Egypt"): then the next one he has. */
function titleOf(name: string, titles: string): string | null {
  const said = new Set(wordsOf(name));
  return titles.split(" · ").find((title) => !wordsOf(title).every((w) => said.has(w))) ?? null;
}
/** The calendar's own line, as one that stands by itself: "Tamer of the lion, †475". One that carries the name on ("and his wife Priscilla") stays as it is. */
const lineOf = (note: string | undefined) => (note ? (/^(?:and|at|by|for|from|in|of|on|under|who|whose|with)\b/.test(note) ? note : note[0].toUpperCase() + note.slice(1)) : null);

/**
 * The row's place is large, so who has an icon stands in it: whom the calendar names first, if there is one of him or of
 * his feast; else the first of the day's others who has one, with the feast named over him, or the first saint after him.
 * So January 1 is St. Basil the Great under the Circumcision of Our Lord. Where the app has no icon of anyone kept that
 * day, the row is the calendar's first in words alone, and no plate stands empty (January 2, 2027: Android 124 showed a
 * large plate with a cross on more than half the days of the year).
 */
export function firstSaint(day: ChurchDay, style: CalStyle, reckoning: PaschaReckoning): FirstSaint | null {
  const date = shiftForStyle(day.today, style);
  const lead = dayLead(day, date, reckoning);
  const first = day.headline;
  if (!first || !lead || lead.kind === "great-feast") return null;
  const on = ymdOf(date).slice(5);
  const other = pictured(first) ? undefined : day.commemorations.find(pictured);
  if (!other) return rowOf(first, on);
  return { ...rowOf(other, on), ...(lead.kind === "feast" ? { above: first.name } : { also: first.name }) };
}

const pictured = (c: Commemoration) => saintPicture(c.saint, false) !== null || c.name in DAY_ICONS;

function rowOf(c: Commemoration, on: string): FirstSaint {
  const own = saintPicture(c.saint, false) ? undefined : DAY_ICONS[c.name];
  return {
    name: c.name,
    href: c.saint ? `/saints/${c.saint.slug}` : (own?.href ?? "/calendar"),
    feast: c.kind === "feast" || own !== undefined,
    saint: c.saint ?? null,
    icon: own?.src ?? null,
    story: own?.story ?? c.saint?.slug ?? null,
    above: null,
    also: null,
    line: c.saint ? titleOf(c.name, c.saint.epithet) : lineOf(c.note),
    on,
  };
}

/** One row of the page, told from another. */
export const rowKey = (s: FirstSaint) => [s.on, s.href, s.name, s.above ?? "", s.also ?? ""].join("|");

/** The readings the row has room for: an Epistle and a Gospel, and in Lent the three of the Old Testament. */
export const FIRST_READINGS = 3;
export const firstReadings = (day: Pick<ChurchDay, "readings">): ReadingRef[] => day.readings.slice(0, FIRST_READINGS);

/**
 * What a saint's story leads to: the Gospel the calendar names for the day's saint or feast, which the story has just told
 * (January 7, the Forerunner: "Behold the Lamb of God"), and on a day that names none the day's own. Its place among the
 * day's readings as they are walked (lib/readings/flow.ts, `dayWalk`), or -1.
 */
export function gospelAfterStory(day: Pick<ChurchDay, "readings" | "ordinaryReadings" | "commemorationReadings">): number {
  const own = day.commemorationReadings.findIndex((r) => r.kind === "gospel" && !r.season);
  return own >= 0 ? day.readings.length + day.ordinaryReadings.length + own : day.readings.findIndex((r) => r.kind === "gospel");
}

/* ── The days a page may be opened on ── */

const DAY = 86_400_000;
const noonOf = (ymd: string) => new Date(`${ymd}T12:00:00Z`);
export const ymdOf = (d: Date) => d.toISOString().slice(0, 10);

/** The days it can be somewhere on earth while a page made now is opened: from UTC-12 to UTC+14, and an hour more. */
export function daysAround(now: Date): string[] {
  const first = ymdOf(new Date(now.getTime() - 12 * 3_600_000));
  const last = ymdOf(new Date(now.getTime() + 15 * 3_600_000));
  return daysFrom(first, Math.round((noonOf(last).getTime() - noonOf(first).getTime()) / DAY) + 1);
}

export function daysFrom(first: string, count: number): string[] {
  return Array.from({ length: count }, (_, i) => ymdOf(new Date(noonOf(first).getTime() + i * DAY)));
}

/** The orders a Church keeps on each calendar, the Slavic first. A reader who has set the two apart is shown the row as the page wakes. */
const ordersOf = (style: CalStyle): CourseOrder[] => [...new Set<CourseOrder>(["slavic", ...CHURCHES.filter((c) => c.calendar === style).map((c) => c.order)])];

export type FirstRows = {
  saints: { key: string; row: FirstSaint }[];
  readings: { key: string; row: ReadingRef[]; day: ChurchDay }[];
  /** For each calendar, and Finland's own ("fin": its Pascha is another day, and so the days that are a great feast), one figure a day: which of `saints` is that day's, or -1. */
  saintAt: Record<CalStyle | "fin", number[]>;
  /** The same of `readings`, for each calendar and order ("new/greek"). */
  readingsAt: Record<string, number[]>;
};

/** Every saint and every set of readings a reader may have on these days, each once. */
export function firstRows(days: readonly string[]): FirstRows {
  const rows: FirstRows = { saints: [], readings: [], saintAt: { new: [], old: [], fin: [] }, readingsAt: {} };
  for (const style of ["new", "old"] as const) {
    for (const order of ordersOf(style)) {
      const reckoning = paschaReckoningFor(order, style);
      const at: number[] = [];
      const saintsAt = order === "slavic" ? rows.saintAt[style] : reckoning === "western" ? rows.saintAt.fin : null;
      for (const ymd of days) {
        const day = churchDayOf(noonOf(ymd), style, order);
        if (saintsAt) {
          const saint = firstSaint(day, style, reckoning);
          saintsAt.push(saint ? place(rows.saints, rowKey(saint), saint) : -1);
        }
        // Which day it is goes with the readings: a tap on one begins that day's walk.
        const key = [...day.readings, ...day.ordinaryReadings, ...day.commemorationReadings].map((r) => r.label).join("|");
        const was = rows.readings.findIndex((r) => r.key === key);
        at.push(was >= 0 ? was : rows.readings.push({ key, row: firstReadings(day), day }) - 1);
      }
      rows.readingsAt[`${style}/${order}`] = at;
    }
  }
  return rows;
}

function place<T>(list: { key: string; row: T }[], key: string, row: T): number {
  const was = list.findIndex((r) => r.key === key);
  return was >= 0 ? was : list.push({ key, row }) - 1;
}
