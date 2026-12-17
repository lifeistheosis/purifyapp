/**
 * The daily course: the Epistle and Gospel the Church reads on every day of the year, counted from Pascha, worked out
 * by Purify (his word, 2026-12-17, on the calendar's line "The daily course readings, reckoned by the week after
 * Pentecost, are not in Purify yet": "how can we fix this? is it plausible?", then "do it"; the plan is
 * docs/plans/jurisdictions.md, step 1).
 *
 * WHY. Until now the course came from the Orthodox Church in America's published list, collected for 2026-10-01 to
 * 2027-12-31 and the New calendar only (data/calendar/official-readings.json). Past it, and every day for a reader on
 * the Old calendar, a day showed only its saints' and feasts' readings. This works the course out for any year and
 * either calendar, in the order the OCA keeps (the Slavic order), and is proved day by day against the OCA's own
 * list (lib/calendar/__tests__/course.test.ts).
 *
 * THE RULE, as the list shows it:
 *   - From the Sunday of the Publican to the Sunday of All Saints (70 days before Pascha to 56 after) a day's
 *     readings are fixed by its distance from Pascha: the Triodion and the Pentecostarion.
 *   - From the Monday after All Saints, the weeks after Pentecost. The Epistle counts the weeks straight on; the
 *     Gospel counts them too, but jumps to Luke (to the 18th week) on the Monday after the Sunday after the
 *     Elevation of the Cross, so it runs ahead of the Epistle by as many weeks as it jumped.
 *   - When a count would reach the 33rd week before the Triodion begins, it turns and counts back from the Triodion
 *     instead: the week before the Sunday of the Publican is always the 33rd, the one before it the 32nd, and so on,
 *     so a long year reads some weeks twice.
 *   - Sundays read their own Gospels in their own order: Matthew's until the jump, then Luke's in turn (the 28th, the
 *     great supper, kept for the Sunday of the Forefathers), then, if Sundays are left before Zacchaeus, the last of
 *     Matthew's (ending with the Canaanite woman), and Zacchaeus always the Sunday before the Publican.
 *   - The days of Nativity and Theophany keep their own: the Forefathers' pair, the Sundays before and after (whose
 *     readings are given under their own names, not as the day's course), the eves' Vesperal Liturgies, the feasts.
 *
 * The Old calendar keeps the same order with its fixed feasts 13 days later in the civil calendar (1900 to 2099);
 * Pascha is the same day for both. References only: the words a reader sees are always Purify's own public-domain
 * Bible.
 *
 * Pure: no window, no filesystem.
 */
import table from "@/data/calendar/course-readings.json";
import { orthodoxPascha } from "./pascha";

export type CourseStyle = "new" | "old";

/** What a day of the course is, for the screens that say so. */
export type CourseKind =
  | "triodion"
  | "week"
  | "forefathers"
  | "sunday-before-nativity"
  | "eve-of-nativity"
  | "nativity"
  | "synaxis-of-the-theotokos"
  | "sunday-after-nativity"
  | "saturday-before-theophany"
  | "sunday-before-theophany"
  | "eve-of-theophany"
  | "theophany"
  | "sunday-after-theophany";

const DAY = 86_400_000;
const noon = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d, 12));
const atNoon = (d: Date) => noon(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
const addDays = (d: Date, n: number) => new Date(d.getTime() + n * DAY);
const daysBetween = (a: Date, b: Date) => Math.round((a.getTime() - b.getTime()) / DAY);
const paschaOf = (year: number) => atNoon(orthodoxPascha(year));

/** A fixed feast's civil date in the reader's reckoning: the Old calendar keeps it 13 days later (1900 to 2099). */
export function fixedOn(year: number, month: number, day: number, style: CourseStyle): Date {
  return addDays(noon(year, month, day), style === "old" ? 13 : 0);
}

/** The Sunday after a date (never the date itself). */
const sundayAfter = (d: Date) => addDays(d, 7 - d.getUTCDay());

type Table = {
  epistle: Record<string, (string | null)[]>;
  gospel: Record<string, (string | null)[]>;
  sundayGospel: Record<string, string>;
  triodion: Record<string, [string, string][]>;
  pairs: Record<string, [string, string][]>;
};
const T = table as unknown as Table;

/** Luke's Sunday Gospels in the order they are read from the jump; the 28th waits for the Forefathers. */
const LUKE_ORDER = [18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 29, 30, 31];

/** Where a day stands in the course. Exported for the table's own derivation and its proof. */
export type CoursePosition =
  | { region: "triodion"; offset: number }
  | {
      region: "weeks";
      epistleWeek: number;
      gospelWeek: number;
      dow: number;
      /** The Sunday whose Gospel a Sunday reads: 1 to 17 Matthew's, 18 to 32 Luke's. Null on a weekday. */
      sundayGospel: number | null;
      kind: CourseKind;
    };

export function coursePosition(date: Date, style: CourseStyle = "new"): CoursePosition {
  const d = atNoon(date);
  const year = d.getUTCFullYear();
  const thisPascha = paschaOf(year);
  const offset = daysBetween(d, thisPascha);
  if (offset >= -70 && offset <= 56) return { region: "triodion", offset };

  // The weeks after the Pentecost before this day, and the Triodion after it.
  const pascha = offset > 56 ? thisPascha : paschaOf(year - 1);
  const pentecost = addDays(pascha, 49);
  const publican = addDays(paschaOf(pascha.getUTCFullYear() + 1), -70);
  const weekOf = (x: Date) => Math.floor((daysBetween(x, pentecost) - 1) / 7) + 1;
  const forward = weekOf(d);
  // Counted back from the Triodion: the week before the Publican is the 33rd.
  const monday = addDays(d, -((d.getUTCDay() + 6) % 7));
  const back = 34 - (daysBetween(publican, monday) + 1) / 7;

  // The jump to Luke: the Monday after the Sunday after the Elevation of the Cross.
  const elevation = fixedOn(pascha.getUTCFullYear(), 8, 14, style);
  const jumpMonday = addDays(sundayAfter(elevation), 1);
  const jump = 18 - weekOf(jumpMonday);
  // The Lukan retreat: where Matthew's seventeen weeks run out before the turn to Luke (on the Old calendar after an
  // early Pascha), the weeks between read Matthew's own weekday Gospels again, the last of them the 11th week's
  // (azbyka.ru: 2026-09-28 to 2026-10-04, one week, the 11th; 2010-09-20 to 2010-10-03, two, the 10th and 11th; the
  // Sundays' Gospels the same weeks').
  const lastRetreat = weekOf(jumpMonday) - 1;
  const retreat = (week: number) => (week > 17 ? 11 - (lastRetreat - week) : week);
  const gospelForward = d >= jumpMonday ? forward + jump : retreat(forward);

  // The count turns in the week of Theophany, once it has reached the 33rd week (before, it runs on to the 33rd):
  // "the Theophany setback", the OCA's on the New calendar and the Russian Church's on the Old alike (the OCA's
  // 2025-01-02 and 2027-01-04, azbyka.ru's 2026-01-12 and 2026-01-21).
  const theophany = addDays(fixedOn(pascha.getUTCFullYear(), 11, 25, style), 12);
  const theophanyWeek = addDays(theophany, -((theophany.getUTCDay() + 6) % 7));
  const turns = (count: number) => count > 33 || (count >= 33 && d >= theophanyWeek);
  // The Russian Church turns both together, once the Gospel's count has run past the 33rd week; until then an
  // Epistle past the 33rd has none (azbyka.ru: 2026-01-20, both back to the 32nd; 2027-01-21 to 23, the Gospel
  // still the 33rd's and no Epistle; from 2027-01-25 both back, the 30th).
  const russianTurn = style === "old" && gospelForward > 33;
  const epistleWeek = style === "old" ? (russianTurn ? back : forward) : turns(forward) ? back : forward;
  const gospelWeek = style === "old" ? (russianTurn ? back : gospelForward) : turns(gospelForward) ? back : gospelForward;
  const dow = d.getUTCDay();
  const kind = winterKind(d, style);

  let sundayGospel: number | null = null;
  let sundayEpistleWeek = epistleWeek;
  if (dow === 0 && kind === "week") {
    // The Sunday after Theophany: past it the Sundays count back from the Triodion.
    const afterTheophany = sundayAfter(addDays(fixedOn(pascha.getUTCFullYear(), 11, 25, style), 12));
    const zacchaeus = addDays(publican, -7);
    if (d < jumpMonday) {
      sundayGospel = retreat(forward);
    } else if (d.getTime() === zacchaeus.getTime()) {
      sundayGospel = 32;
      sundayEpistleWeek = back;
    } else if (d > afterTheophany) {
      // The free Sundays between: Luke's left unread before Nativity (of the 30th and 31st), the last of them when
      // there is room for fewer; with room for more, the last of Matthew's after them, ending with the Canaanite
      // woman (the 17th): 2026 [31], 2025 [31, 17], 2027 [30, 31, 16, 17].
      let autumn = 0;
      for (let s = sundayAfter(addDays(jumpMonday, -1)); s < afterTheophany; s = addDays(s, 7)) if (winterKind(s, style) === "week") autumn++;
      const unread = [30, 31].filter((n) => !LUKE_ORDER.slice(0, autumn).includes(n));
      const free = Math.max(0, daysBetween(zacchaeus, afterTheophany) / 7 - 1);
      const order = free <= unread.length ? unread.slice(unread.length - free) : [...unread, ...[14, 15, 16, 17].slice(-(free - unread.length))];
      sundayGospel = order[daysBetween(d, afterTheophany) / 7 - 1] ?? null;
      sundayEpistleWeek = back;
    } else {
      // From the jump to Nativity, Luke's Sundays in turn (the 28th waits for the Forefathers).
      let i = 0;
      for (let s = sundayAfter(addDays(jumpMonday, -1)); s < d; s = addDays(s, 7)) if (winterKind(s, style) === "week") i++;
      sundayGospel = LUKE_ORDER[i] ?? null;
      // The Forefathers read the 29th Sunday's Epistle as their own, so where they fall later, the Russian Church
      // reads their Sunday's Epistle on the 29th (azbyka.ru: 2026-12-20, the 30th's before the Forefathers on the
      // 30th; 2010-12-12, the 31st's before them on the 31st).
      if (style === "old" && forward === 29) {
        const nativity = fixedOn(d.getUTCFullYear(), 11, 25, style);
        const forefathers = sundayAfter(addDays(nativity, -15));
        if (forefathers > d && weekOf(forefathers) > 29) sundayEpistleWeek = weekOf(forefathers);
      }
    }
  }
  return { region: "weeks", epistleWeek: dow === 0 ? sundayEpistleWeek : epistleWeek, gospelWeek, dow, sundayGospel, kind };
}

/** The days around Nativity and Theophany that keep their own readings, or "week" for any other day. */
function winterKind(d: Date, style: CourseStyle): CourseKind {
  let nativity: Date | null = null;
  for (const y of [d.getUTCFullYear() - 1, d.getUTCFullYear()]) {
    const n = fixedOn(y, 11, 25, style);
    const from = daysBetween(d, n);
    if (from >= -14 && from <= 19) nativity = n;
  }
  if (!nativity) return "week";
  const from = daysBetween(d, nativity);
  const theophany = addDays(nativity, 12);
  const toTheophany = daysBetween(theophany, d);
  const dow = d.getUTCDay();
  if (dow === 0 && from >= -14 && from <= -8) return "forefathers";
  if (dow === 0 && from >= -7 && from <= -1) return "sunday-before-nativity";
  if (from === -1) return "eve-of-nativity";
  if (from === 0) return "nativity";
  if (dow === 0 && from >= 1 && from <= 6) return "sunday-after-nativity";
  if (from === 1) return "synaxis-of-the-theotokos";
  if (dow === 6 && toTheophany >= 1 && toTheophany <= 5) return "saturday-before-theophany";
  if (dow === 0 && toTheophany >= 1 && toTheophany <= 5) return "sunday-before-theophany";
  if (toTheophany === 1) return "eve-of-theophany";
  if (toTheophany === 0) return "theophany";
  if (dow === 0 && toTheophany >= -7 && toTheophany <= -1) return "sunday-after-theophany";
  return "week";
}

/**
 * The day's Liturgy readings as the OCA's list prints them, worked out: each a reference and its label, plain
 * ("Epistle", "Gospel", a Lenten lesson's place) for the day's own, or with a name after it ("Epistle, Sunday Before",
 * "Gospel, Meeting") for a pair the day keeps beside its own. The same shape as a day of
 * data/calendar/official-readings.json, so the same code reads both (lib/calendar/officialReadings.ts,
 * dayFromListing). Saints' pairs are not here: the app's own table by date gives those.
 */
export function courseListing(date: Date, style: CourseStyle = "new"): [string, string][] {
  const pos = coursePosition(date, style);
  const named = (key: string, whose: string): [string, string][] =>
    (T.pairs[key] ?? []).map(([ref, label]) => [ref, `${label}, ${whose}`] as [string, string]);
  const plain = (key: string): [string, string][] => (T.pairs[key] ?? []).map(([ref, label]) => [ref, label] as [string, string]);
  // The great feasts whose own pair the list gives beside the day's, by their date in the reader's reckoning. The
  // Russian Church reads the feast's alone (azbyka.ru on the Circumcision, 2026-01-14).
  const feast = FEASTS[mmddIn(date, style)];
  const beside: [string, string][] = feast ? named(feast.key, feast.whose) : [];
  if (feast && style === "old") return beside;
  // The Royal Hours: on the Friday before an eve of Nativity or Theophany that falls on a Saturday or Sunday, there is
  // no Liturgy and no course (azbyka.ru, 2026-01-16).
  if (royalHoursMoved(date, style)) return [];
  if (pos.region === "triodion") return [...(T.triodion[String(pos.offset)] ?? []).map(([ref, label]) => [ref, label] as [string, string]), ...beside];

  const own: [string, string][] = [];
  const epistle = T.epistle[String(pos.epistleWeek)]?.[pos.dow] ?? null;
  const gospel = pos.dow === 0 ? (pos.sundayGospel ? T.sundayGospel[String(pos.sundayGospel)] ?? null : null) : T.gospel[String(pos.gospelWeek)]?.[pos.dow] ?? null;
  if (epistle) own.push([epistle, "Epistle"]);
  if (gospel) own.push([gospel, "Gospel"]);

  switch (pos.kind) {
    case "week": {
      const elevationWeekend = elevationDay(date, style);
      // The Elevation: the OCA reads the day's own beside the feast's, the Russian Church the feast's alone (azbyka.ru,
      // 2026-09-27).
      if (elevationWeekend === "elevation") return style === "old" ? plain("elevation") : [...own, ...plain("elevation")];
      if (elevationWeekend) return [...own, ...named(elevationWeekend, elevationWeekend.includes("-before-") ? (elevationWeekend.startsWith("saturday") ? "Saturday Before" : "Sunday Before") : (elevationWeekend.startsWith("saturday") ? "Saturday After" : "Sunday After"))];
      const winterSaturday = winterSaturdayOn(date, style);
      if (winterSaturday) return [...own, ...named(winterSaturday.key, winterSaturday.whose), ...beside];
      return [...own, ...beside];
    }
    case "forefathers":
      return plain("forefathers");
    case "eve-of-nativity":
    case "eve-of-theophany":
      // On a weekday the eve's Vesperal Liturgy: the OCA gives it beside the day's own, the Russian Church alone.
      if (pos.dow >= 1 && pos.dow <= 5) return style === "old" ? plain(pos.kind) : [...own, ...plain(pos.kind)];
      return own;
    case "nativity":
      return named("nativity", "Nativity");
    case "theophany":
      return plain("theophany");
    case "synaxis-of-the-theotokos": {
      // On a Saturday the Saturday after Nativity's pair is the day's own, the Synaxis's beside it.
      const saturday = winterSaturdayOn(date, style);
      return [...(saturday ? named(saturday.key, saturday.whose) : []), ...named("synaxis-of-the-theotokos", "Theotokos")];
    }
    case "sunday-before-nativity":
      return named(pos.kind, "Sunday Before");
    case "sunday-after-nativity":
      return named(pos.kind, "Sunday After");
    case "saturday-before-theophany":
      return named(pos.kind, "Saturday Before");
    case "sunday-before-theophany":
      return named(pos.kind, "Sunday Before");
    case "sunday-after-theophany":
      return named(pos.kind, "Sunday After");
  }
  return own;
}

/** The great feasts whose own pair the list gives beside the day's, by month and day in the reader's reckoning. */
const FEASTS: Record<string, { key: string; whose: string }> = {
  "01-01": { key: "circumcision", whose: "Circumcision" },
  "02-02": { key: "meeting", whose: "Meeting" },
  "03-25": { key: "annunciation", whose: "Theotokos" },
  "08-06": { key: "transfiguration", whose: "Transfiguration" },
  "08-15": { key: "dormition", whose: "Theotokos" },
  "09-08": { key: "nativity-of-the-theotokos", whose: "Theotokos" },
  "11-21": { key: "entry", whose: "Theotokos" },
};

/** Month and day of a civil date in the reader's reckoning (the Old calendar's date is 13 days earlier). */
function mmddIn(date: Date, style: CourseStyle): string {
  const d = addDays(atNoon(date), style === "old" ? -13 : 0);
  return `${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
}

/** The Friday that keeps the Royal Hours of an eve of Nativity or Theophany falling on a Saturday or Sunday. */
function royalHoursMoved(date: Date, style: CourseStyle): boolean {
  const d = atNoon(date);
  if (d.getUTCDay() !== 5) return false;
  for (const y of [d.getUTCFullYear() - 1, d.getUTCFullYear()]) {
    const nativity = fixedOn(y, 11, 25, style);
    for (const eve of [addDays(nativity, -1), addDays(nativity, 11)]) {
      const away = daysBetween(eve, d);
      if ((away === 1 && eve.getUTCDay() === 6) || (away === 2 && eve.getUTCDay() === 0)) return true;
    }
  }
  return false;
}

/** The Elevation of the Cross and the Saturday and Sunday before and after it. */
function elevationDay(date: Date, style: CourseStyle): string | null {
  const d = atNoon(date);
  const elevation = fixedOn(d.getUTCFullYear(), 8, 14, style);
  const from = daysBetween(d, elevation);
  const dow = d.getUTCDay();
  if (from === 0) return "elevation";
  if (from >= -7 && from <= -1 && dow === 6) return "saturday-before-elevation";
  if (from >= -7 && from <= -1 && dow === 0) return "sunday-before-elevation";
  if (from >= 1 && from <= 7 && dow === 6) return "saturday-after-elevation";
  if (from >= 1 && from <= 7 && dow === 0) return "sunday-after-elevation";
  return null;
}

/** The Saturdays before Nativity and after Nativity and Theophany, which keep a pair beside the day's own. */
function winterSaturdayOn(date: Date, style: CourseStyle): { key: string; whose: string } | null {
  const d = atNoon(date);
  const dow = d.getUTCDay();
  if (dow !== 6 && dow !== 5) return null;
  for (const y of [d.getUTCFullYear() - 1, d.getUTCFullYear()]) {
    const nativity = fixedOn(y, 11, 25, style);
    const from = daysBetween(d, nativity);
    // When the Saturday after Nativity is the Circumcision, its pair is read on the Friday before (the OCA's
    // 2027-12-31).
    if (dow === 5) {
      if (from === 6) return { key: "saturday-after-nativity", whose: "Saturday After" };
      continue;
    }
    if (from >= -7 && from <= -1) return { key: "saturday-before-nativity", whose: "Saturday Before" };
    if (from >= 1 && from <= 6) return { key: "saturday-after-nativity", whose: "Saturday After" };
    const fromTheophany = daysBetween(d, addDays(nativity, 12));
    if (fromTheophany >= 1 && fromTheophany <= 7) return { key: "saturday-after-theophany", whose: "Saturday After" };
  }
  return null;
}
