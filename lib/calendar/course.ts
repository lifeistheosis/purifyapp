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
 * THE GREEK ORDER (his word, 2026-12-17: "add all", then "All at once"; docs/plans/jurisdictions.md, step 2), kept
 * by the Churches of Constantinople, Greece, Cyprus, Alexandria, Antioch and Jerusalem, read from the Church of
 * Cyprus's own yearly directives, 2015 to 2023 (data/calendar/course-proof-cyprus.json), and proved against them
 * (lib/calendar/__tests__/courseGreek.test.ts). The same lessons in the same weeks, with these differences:
 *   - Luke's Sundays are tied to dates: the 4th (the sower) to the Sunday of the Fathers of the Seventh Council,
 *     11 to 17 October, with the Fathers' Epistle; the 5th (the rich man and Lazarus) to 30 October to 5 November;
 *     the 13th (the rich young ruler) to the last Sunday of November; the 14th (the blind man of Jericho) to 1 to 3
 *     December when a Sunday falls there; the 10th (the bent woman) to the Sunday before the Forefathers; the rest
 *     in their order on the Sundays left.
 *   - After the Sunday after Theophany (8 to 14 January) the free Sundays read Zacchaeus (the 15th of Luke) first,
 *     then the ten lepers (the 12th), the Canaanite woman (the 17th of Matthew), the blind man of Jericho if
 *     December did not read him, and Matthew's last Sundays from the 16th back; in that order of rank, and read
 *     Luke's first, then Matthew's, so the Canaanite woman is always the Sunday before the Publican. Each reads the
 *     Epistle of the Sunday its Gospel belongs to.
 *   - Both counts turn back from the Triodion the day after Theophany: the week before the Publican is always the
 *     33rd and the 16th of Luke.
 *   - A great feast's own pair, and the Elevation's, the Saturdays' and Sundays' around the feasts and the eves',
 *     are read alone; the Sunday of the Fathers of the Fourth Council (13 to 19 July) reads the Fathers' own.
 *   - When the 31st of December is a Sunday it reads the Sunday before Theophany's pair; when the 7th of January is,
 *     it keeps the Synaxis of the Forerunner, and the Sunday after Theophany is the 14th.
 *
 * THE CHURCHES' OWN ORDERS (his word, 2026-12-17: "do recommended"), built from what their books prove and held to
 * them in lib/calendar/__tests__/courseOwnOrders.test.ts; where a book's winter follows no rule found, the course reads
 * the nearest order's, and the tests name the weeks.
 *   - The Orthodox Church of Ukraine ("ocu", New calendar; its calendars and directives 2023 to 2026): from its 2025
 *     books no jump, so Luke begins when the count reaches the 18th week; both counts turn together, at the OCA's
 *     turn; every Sunday reads its own week's pair, the great supper in its turn; the Forefathers read their Gospel
 *     with the Sunday's own Epistle; the great feasts, the eves, the Elevation's weekend and the winter Saturdays are
 *     read alone.
 *   - The Church of the Czech Lands and Slovakia ("czech", Old calendar; its books 2025 to 2027): the Russian order,
 *     but the Epistle reads the Gospel's week all year, turning to Luke with it; the Sundays to the Nativity read their
 *     own week's pair, and the 28th week's Sunday the first of Luke's no later Sunday before the Forefathers reads.
 *   - The Romanian Church ("romania", New calendar; its calendar 2015 to 2027): the Greek order's Sundays, each with
 *     its Gospel's own Epistle (the ten lepers with the 28th's), its weekdays by the count with no jump, the turn once
 *     the Sunday after Theophany is past, the Slavic order's Sundays around the feasts, and on the Fathers' Sundays
 *     the Sunday's own pair with the Fathers' beside it.
 *   - The Serbian Church, and the Macedonian with it ("serbia", Old calendar): no jump, so Luke begins when the count
 *     reaches the 18th week; the Epistle reads the Gospel's week; the Sundays as the Czech Church's.
 *   - The Orthodox Church of Finland ("finland", New calendar, the Western Pascha; ort.fi, 2025 and 2026): the
 *     Epistle reads the Gospel's week, both counts turning together at the OCA's turn. Its books changed with 2026:
 *     before, the Sundays to the Nativity read their own week's pair as the Czech Church's do, and after Theophany
 *     their own week's counted back; from the weeks after the Pentecost of 2026, the Greek order's Sundays. The
 *     winter Saturdays read alone, both councils' Fathers beside the Sunday's own, the Synaxis of the Forerunner on a
 *     weekday alone, and the Saturday after the Ascension the Ascension's Epistle.
 *   - The Estonian Apostolic Orthodox Church ("estonia", New calendar; eoc.ee, 2025 and 2026): the Greek order, but the
 *     Synaxis of the Forerunner on a weekday is read alone, and the Saturday before the Forefathers keeps Luke 13:18-29
 *     for the Saturday before Nativity, reading the next week's Saturday Gospel in its place.
 *
 * Pure: no window, no filesystem.
 */
import table from "@/data/calendar/course-readings.json";
import { paschaOf, paschaReckoningFor } from "./pascha";

export { paschaReckoningFor };

export type CourseStyle = "new" | "old";

/**
 * Whose order of the lessons: the Slavic (the OCA's and the Russian Church's), the Greek, or a Church's own where its
 * books keep one: the Orthodox Church of Ukraine's ("ocu"), the Church of the Czech Lands and Slovakia's ("czech")
 * the Romanian Church's ("romania"), the Orthodox Church of Finland's ("finland", on the Western Pascha), the
 * Serbian Church's, which the Macedonian keeps too ("serbia"), and the Estonian Apostolic Orthodox Church's, the Greek
 * order with two days of its own ("estonia").
 */
export type CourseOrder = "slavic" | "greek" | "ocu" | "czech" | "romania" | "finland" | "serbia" | "estonia";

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
  | "synaxis-of-the-forerunner"
  | "sunday-after-theophany";

const DAY = 86_400_000;
const noon = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d, 12));
const atNoon = (d: Date) => noon(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
const addDays = (d: Date, n: number) => new Date(d.getTime() + n * DAY);
const daysBetween = (a: Date, b: Date) => Math.round((a.getTime() - b.getTime()) / DAY);
/** Pascha for an order and a calendar (lib/calendar/pascha.ts, paschaReckoningFor). */
export const paschaFor = (year: number, order: CourseOrder = "slavic", style: CourseStyle = "new") => atNoon(paschaOf(year, paschaReckoningFor(order, style)));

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

/**
 * The Greek order's own pairs, which the OCA's list never prints: the Fathers' Epistle, read on the Sundays of the
 * Fathers of the Fourth Council (with their own Gospel) and of the Seventh (with the 4th of Luke), as the Church of
 * Cyprus's books give them.
 */
const GREEK_FATHERS_EPISTLE = "Titus 3:8-15";
const GREEK_FOURTH_COUNCIL_GOSPEL = "Matthew 5:14-19";
/** The Romanian Church's Gospel of the Fathers, read beside the Sunday's own on their Sundays (the First Council's). */
const ROMANIAN_FATHERS_GOSPEL = "John 17:1-13";
/** The year of the Pascha from whose Pentecost the Orthodox Church of Finland's weeks read the Greek order's Sundays. */
const FINNISH_GREEK_FROM = 2026;
/** The Ascension's Epistle, which the Orthodox Church of Finland reads again on the Saturday after it. */
const ASCENSION_EPISTLE = "Acts 1:1-12";

/** Where a day stands in the course. Exported for the table's own derivation and its proof. */
export type CoursePosition =
  | { region: "triodion"; offset: number }
  | {
      region: "weeks";
      epistleWeek: number;
      gospelWeek: number;
      dow: number;
      /** Whether the counts have turned back from the Triodion (the Gospel's, where they turn apart). */
      turned: boolean;
      /** The Sunday whose Gospel a Sunday reads: 1 to 17 Matthew's, 18 to 32 Luke's. Null on a weekday. */
      sundayGospel: number | null;
      kind: CourseKind;
    };

export function coursePosition(date: Date, style: CourseStyle = "new", order: CourseOrder = "slavic"): CoursePosition {
  const d = atNoon(date);
  const greek = order === "greek" || order === "estonia";
  const ocu = order === "ocu";
  const czech = order === "czech";
  // The Romanian Church keeps the Greek order's Sundays and turn, its weekdays by the count alone.
  const romania = order === "romania";
  // The Orthodox Church of Finland reads as the Czech Church does, the Epistle with the Gospel's week and the Sundays
  // by their own, on the New calendar and the Western Pascha (ort.fi: 2025-09-22, Ephesians 4:25-32 with Luke 3:19-22;
  // 2026-01-25 the Publican, ten weeks before its Pascha of 2026-04-05).
  const finland = order === "finland";
  // The Serbian Church, and the Macedonian with it, never jump: weekdays and Sundays read the count's own week, Luke
  // when it reaches the 18th (a Serbian publisher's calendar, 2025-10-06 and 2025-12-17; the Archdiocese of Ohrid's
  // Sundays, 2026-10-04 the 18th, 2026-12-06 the 27th).
  const serbia = order === "serbia";
  const paschaIn = (y: number) => paschaFor(y, order, style);
  const year = d.getUTCFullYear();
  const thisPascha = paschaIn(year);
  const offset = daysBetween(d, thisPascha);
  if (offset >= -70 && offset <= 56) return { region: "triodion", offset };

  // The weeks after the Pentecost before this day, and the Triodion after it.
  const pascha = offset > 56 ? thisPascha : paschaIn(year - 1);
  // The Orthodox Church of Finland's books read the Greek order's Sundays from the weeks after the Pentecost of 2026
  // (ort.fi: 2026-10-11 the sower with the Fathers, 2026-10-18 the widow's son, 2026-11-01 the rich man and Lazarus,
  // 2026-11-29 the rich young ruler, 2026-12-06 the bent woman); its 2025 book read each Sunday's own week's (2025-10-12
  // the widow's son with the Fathers, 2025-11-30 the bent woman, 2025-12-07 the ten lepers).
  const finnishGreek = finland && pascha.getUTCFullYear() >= FINNISH_GREEK_FROM;
  const pentecost = addDays(pascha, 49);
  const publican = addDays(paschaIn(pascha.getUTCFullYear() + 1), -70);
  const weekOf = (x: Date) => Math.floor((daysBetween(x, pentecost) - 1) / 7) + 1;
  const forward = weekOf(d);
  // Counted back from the Triodion: the week before the Publican is the 33rd.
  const monday = addDays(d, -((d.getUTCDay() + 6) % 7));
  const back = 34 - (daysBetween(publican, monday) + 1) / 7;

  // The jump to Luke: the Monday after the Sunday after the Elevation of the Cross.
  const elevation = fixedOn(pascha.getUTCFullYear(), 8, 14, style);
  const jumpMonday = addDays(sundayAfter(elevation), 1);
  // The OCU's books from 2025 make no jump: Luke begins when the count itself reaches the 18th week (its calendars'
  // 2025-10-06 and 2026-09-28); its 2023 and 2024 books jump as the OCA does (2023-09-18, 2024-09-16).
  // The Romanian Church's weekdays never jump either: Luke when the count reaches the 18th week (doxologia.ro:
  // 2016-10-17, 2024-10-21, 2025-10-06), while its Sundays turn to Luke's after the Elevation.
  const leaps = !((ocu && pascha.getUTCFullYear() >= 2025) || romania || serbia);
  const jump = leaps ? 18 - weekOf(jumpMonday) : 0;
  // The Lukan retreat: where Matthew's seventeen weeks run out before the turn to Luke (on the Old calendar after an
  // early Pascha), the weeks between read Matthew's own weekday Gospels again, the last of them the 11th week's
  // (azbyka.ru: 2026-09-28 to 2026-10-04, one week, the 11th; 2010-09-20 to 2010-10-03, two, the 10th and 11th; the
  // Sundays' Gospels the same weeks'). On the New calendar the count never passes the 17th before the jump.
  const lastRetreat = weekOf(jumpMonday) - 1;
  const retreat = (week: number) => (week > 17 ? 11 - (lastRetreat - week) : week);
  const gospelForward = !leaps ? forward : d >= jumpMonday ? forward + jump : retreat(forward);

  // The count turns in the week of Theophany, once it has reached the 33rd week (before, it runs on to the 33rd):
  // "the Theophany setback", the OCA's on the New calendar and the Russian Church's on the Old alike (the OCA's
  // 2025-01-02 and 2027-01-04, azbyka.ru's 2026-01-12 and 2026-01-21).
  const theophany = addDays(fixedOn(pascha.getUTCFullYear(), 11, 25, style), 12);
  const theophanyWeek = addDays(theophany, -((theophany.getUTCDay() + 6) % 7));
  const turns = (count: number) => count > 33 || (count >= 33 && d >= theophanyWeek);
  // The Russian Church turns both together, once the Gospel's count has run past the 33rd week; until then an
  // Epistle past the 33rd has none (azbyka.ru: 2026-01-20, both back to the 32nd; 2027-01-21 to 23, the Gospel
  // still the 33rd's and no Epistle; from 2027-01-25 both back, the 30th).
  const russianTurn = !greek && style === "old" && gospelForward > 33;
  // The Greek order turns both on the day after Theophany: straight on until the feast (the Church of Cyprus's
  // books: the 32nd and the 16th of Luke the week of 2018-12-31, the 29th and the 16th the week of 2019-12-30), and
  // after it counted back from the Triodion (the 33rd and the 16th of Luke the week before the Publican, 2019-02-11
  // and 2022-02-07).
  // The Romanian Church turns once the Sunday after Theophany is past, straight on by the count until then
  // (doxologia.ro: 2019-01-07 to 12 the 33rd, from 2019-01-14 the 29th; 2026-01-08 the 31st, 2026-01-12 the 31st again).
  const greekTurn = (greek && d > theophany) || (romania && d > sundayAfter(theophany));
  // The OCU turns both together, when the Gospel's count turns as the OCA's does (its 2024-01-01, both back to the
  // 26th; 2026-01-19 and 26, the 32nd and 33rd).
  // The Czech Church's Epistle reads the Gospel's week all year, from the turn to Luke on (its books: 2025-09-29,
  // Ephesians 4:25-32 with Luke 3:19-22, the 18th; 2025-10-06, Philippians 1:1-7 with Luke 4:37-44, the 19th), and the
  // two turn together as the Russian Church's do.
  let epistleWeek: number;
  let gospelWeek: number;
  let turned: boolean;
  if (greek || romania) [epistleWeek, gospelWeek, turned] = greekTurn ? [back, back, true] : [forward, gospelForward, false];
  else if (ocu) [epistleWeek, gospelWeek, turned] = turns(gospelForward) ? [back, back, true] : [forward, gospelForward, false];
  else if (czech || serbia) [epistleWeek, gospelWeek, turned] = gospelForward > 33 ? [back, back, true] : [gospelForward, gospelForward, false];
  else if (finland) [epistleWeek, gospelWeek, turned] = turns(gospelForward) ? [back, back, true] : [gospelForward, gospelForward, false];
  else if (style === "old") [epistleWeek, gospelWeek, turned] = russianTurn ? [back, back, true] : [forward, gospelForward, false];
  else [epistleWeek, gospelWeek, turned] = [turns(forward) ? back : forward, turns(gospelForward) ? back : gospelForward, turns(gospelForward)];
  const dow = d.getUTCDay();
  // The Romanian Church keeps the Slavic order's Sundays around the feasts: the 31st of December is the Sunday after
  // Nativity, and the 7th of January the Sunday after Theophany (doxologia.ro: 2017-12-31, 2018-01-07, 2024-01-07).
  const kind = winterKind(d, style, romania ? "slavic" : order);

  let sundayGospel: number | null = null;
  let sundayEpistleWeek = epistleWeek;
  if (dow === 0 && kind === "week" && ocu) {
    // Every Sunday reads its own week's Gospel and Epistle, Luke's 28th (the great supper) in its turn rather than kept
    // for the Forefathers (its 2023-12-03 and 2024-12-01), and past the turn the weeks counted back (2024-01-14 to
    // 2024-02-11, the 27th to the 31st).
    sundayGospel = gospelWeek >= 1 && gospelWeek <= 32 ? gospelWeek : null;
  } else if (dow === 0 && kind === "week" && finland && !finnishGreek && (turned || d > sundayAfter(theophany))) {
    // After Theophany each Sunday read its own week's pair, counted back from the Triodion once turned (ort.fi:
    // 2025-01-19 the 30th, 2025-01-26 the 31st, 2025-02-02 Zacchaeus with the Meeting).
    sundayGospel = gospelWeek >= 1 && gospelWeek <= 32 ? gospelWeek : null;
  } else if (dow === 0 && kind === "week" && (czech || (finland && !finnishGreek) || serbia) && (d >= jumpMonday || serbia) && d < sundayAfter(theophany) && !turned) {
    // From the turn to Luke to the Nativity, each Sunday reads its own week's pair; the 28th's Gospel is the
    // Forefathers', so a Sunday whose week is the 28th reads the first of Luke's that no later Sunday before them
    // will (its books: 2025-12-14 the 30th's, the 29th's falling on 2025-12-21; 2026-12-20 and 2027-12-19 the 29th's,
    // the Sunday before the Forefathers).
    sundayGospel = gospelWeek <= 32 ? gospelWeek : null;
    if (gospelWeek === 28) {
      const nativity = fixedOn(d.getUTCFullYear(), 11, 25, style);
      const forefathers = sundayAfter(addDays(nativity, -15));
      let between = 0;
      for (let s = addDays(d, 7); s < forefathers; s = addDays(s, 7)) if (winterKind(s, style) === "week") between++;
      sundayGospel = 29 + between;
    }
  } else if (dow === 0 && kind === "week" && (greek || romania || finnishGreek)) {
    // The Sunday after Theophany is the one from the 8th to the 14th of January (the 7th keeps the Synaxis of the
    // Forerunner: the Church of Cyprus's 2018-01-07 and 2018-01-14); the Romanian and the Finnish Churches', from the 7th.
    const afterTheophany = greek ? sundayAfter(addDays(theophany, 1)) : sundayAfter(theophany);
    if (d < jumpMonday) sundayGospel = retreat(forward);
    else if (d > afterTheophany) {
      sundayGospel = greekWinterGospel(d, afterTheophany, publican, style);
      // Each reads the Epistle of the Sunday its Gospel belongs to (the 12th of Luke the 29th's, Zacchaeus the 32nd's,
      // the Canaanite woman the 17th's: 2017-01-15, 2017-01-22, 2017-01-29).
      if (sundayGospel) sundayEpistleWeek = sundayGospel;
    } else {
      sundayGospel = greekAutumnGospel(d, jumpMonday, style);
      // The Romanian Church's autumn Sundays read their Gospel's own Epistle too (doxologia.ro, every year).
      if (romania && sundayGospel) sundayEpistleWeek = sundayGospel;
    }
    // It reads the ten lepers with the 28th Sunday's Epistle, the Forefathers having the 29th's (every year, 2015 to
    // 2027).
    if (romania && sundayGospel === 29) sundayEpistleWeek = 28;
  } else if (dow === 0 && kind === "week") {
    // The Sunday after Theophany: past it the Sundays count back from the Triodion.
    const afterTheophany = sundayAfter(theophany);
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
      const read = new Set<number>();
      for (let s = sundayAfter(addDays(jumpMonday, -1)); s < afterTheophany; s = addDays(s, 7)) {
        if (winterKind(s, style) !== "week") continue;
        autumn++;
        // The Czech and Finnish Sundays read their own weeks' Gospels, so what they left unread is what those were.
        if (czech || finland || serbia) {
          const at = coursePosition(s, style, order);
          if (at.region === "weeks" && at.sundayGospel) read.add(at.sundayGospel);
        }
      }
      const unread = [30, 31].filter((n) => !(czech || finland || serbia ? read.has(n) : LUKE_ORDER.slice(0, autumn).includes(n)));
      const free = Math.max(0, daysBetween(zacchaeus, afterTheophany) / 7 - 1);
      const picks = free <= unread.length ? unread.slice(unread.length - free) : [...unread, ...[14, 15, 16, 17].slice(-(free - unread.length))];
      sundayGospel = picks[daysBetween(d, afterTheophany) / 7 - 1] ?? null;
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
  return { region: "weeks", epistleWeek: dow === 0 ? sundayEpistleWeek : epistleWeek, gospelWeek, dow, turned, sundayGospel, kind };
}

/**
 * The Greek order's Sunday Gospel from the jump to the Sunday before the Forefathers, by the Sunday's date in the
 * reader's reckoning: the 4th of Luke (the 21st Sunday's Gospel) on 11 to 17 October, the 5th (22nd) on 30 October to
 * 5 November, the 13th (30th) on 24 to 30 November, the 14th (31st) on 1 to 3 December, the 10th (27th) on 4 to 10
 * December; the 1st, 2nd, 3rd, 6th, 7th, 8th and 9th in turn on the Sundays left, of which there are always seven.
 * The Church of Cyprus's books, 2015 to 2023, every year.
 */
function greekAutumnGospel(d: Date, jumpMonday: Date, style: CourseStyle): number | null {
  const fixed = (s: Date): number | null => {
    const md = mmddIn(s, style);
    if (md >= "10-11" && md <= "10-17") return 21;
    if (md >= "10-30" && md <= "11-05") return 22;
    if (md >= "11-24" && md <= "11-30") return 30;
    if (md >= "12-01" && md <= "12-03") return 31;
    if (md >= "12-04" && md <= "12-10") return 27;
    return null;
  };
  const rest = [18, 19, 20, 23, 24, 25, 26];
  let i = 0;
  for (let s = addDays(jumpMonday, 6); s <= d; s = addDays(s, 7)) {
    const f = fixed(s);
    if (s.getTime() === d.getTime()) return f ?? rest[i] ?? null;
    if (f === null) i++;
  }
  return null;
}

/**
 * The Greek order's Sunday Gospel after the Sunday after Theophany, until the Publican. By rank, as many as there are
 * Sundays: Zacchaeus (32), the ten lepers (29), the Canaanite woman (17), the blind man of Jericho (31) when December
 * did not read him, then Matthew's from the 16th back; read Luke's first, then Matthew's, each in its own order. The
 * Church of Cyprus's books: one Sunday [32] 2018; two [29, 32] 2015; three [29, 32, 17] 2017, 2020, 2023; four
 * [29, 31, 32, 17] 2022 and [29, 32, 16, 17] 2019; five [29, 31, 32, 16, 17] 2016 and 2021.
 */
function greekWinterGospel(d: Date, afterTheophany: Date, publican: Date, style: CourseStyle): number | null {
  const free = daysBetween(publican, afterTheophany) / 7 - 1;
  const december = afterTheophany.getUTCFullYear() - 1;
  const read14 = [1, 2, 3].some((day) => fixedOn(december, 11, day, style).getUTCDay() === 0);
  const rank = [32, 29, 17, ...(read14 ? [] : [31]), 16, 15, 14, 13, 12];
  const chosen = rank.slice(0, Math.max(0, free));
  const sequence = [...chosen.filter((n) => n >= 18).sort((a, b) => a - b), ...chosen.filter((n) => n < 18).sort((a, b) => a - b)];
  return sequence[daysBetween(d, afterTheophany) / 7 - 1] ?? null;
}

/** The days around Nativity and Theophany that keep their own readings, or "week" for any other day. */
function winterKind(d: Date, style: CourseStyle, order: CourseOrder = "slavic"): CourseKind {
  const greek = order === "greek" || order === "estonia";
  let nativity: Date | null = null;
  for (const y of [d.getUTCFullYear() - 1, d.getUTCFullYear()]) {
    const n = fixedOn(y, 11, 25, style);
    const from = daysBetween(d, n);
    if (from >= -14 && from <= 20) nativity = n;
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
  // The Greek order reads the Sunday before Theophany's pair on the 31st of December (the Typikon of the Great
  // Church, 25 December, case 4, in the Church of Cyprus's 2017 book: the Sunday after Nativity by its service).
  if (dow === 0 && from >= 1 && from <= (greek ? 5 : 6)) return "sunday-after-nativity";
  if (from === 1) return "synaxis-of-the-theotokos";
  if (dow === 6 && toTheophany >= 1 && toTheophany <= 5) return "saturday-before-theophany";
  if (dow === 0 && toTheophany >= 1 && toTheophany <= (greek ? 6 : 5)) return "sunday-before-theophany";
  if (toTheophany === 1) return "eve-of-theophany";
  if (toTheophany === 0) return "theophany";
  // In the Greek order a Sunday on the 7th of January keeps the Synaxis of the Forerunner's own, and the Sunday after
  // Theophany is the next (the Church of Cyprus's 2018-01-07 and 2018-01-14).
  if (greek && dow === 0 && toTheophany === -1) return "synaxis-of-the-forerunner";
  if (dow === 0 && toTheophany >= (greek ? -8 : -7) && toTheophany <= (greek ? -2 : -1)) return "sunday-after-theophany";
  return "week";
}

/**
 * The day's Liturgy readings as the OCA's list prints them, worked out: each a reference and its label, plain
 * ("Epistle", "Gospel", a Lenten lesson's place) for the day's own, or with a name after it ("Epistle, Sunday Before",
 * "Gospel, Meeting") for a pair the day keeps beside its own. The same shape as a day of
 * data/calendar/official-readings.json, so the same code reads both (lib/calendar/officialReadings.ts,
 * dayFromListing). Saints' pairs are not here: the app's own table by date gives those.
 */
export function courseListing(date: Date, style: CourseStyle = "new", order: CourseOrder = "slavic"): [string, string][] {
  const greek = order === "greek" || order === "estonia";
  // The OCU reads a great feast's pair alone, and the eves' and the Elevation's, as the Old calendar's Churches do
  // (its 2023-09-14, 2024-08-06).
  const romania = order === "romania";
  const alone = style === "old" || greek || order === "ocu" || romania || order === "finland";
  const pos = coursePosition(date, style, order);
  const named = (key: string, whose: string): [string, string][] =>
    (T.pairs[key] ?? []).map(([ref, label]) => [ref, `${label}, ${whose}`] as [string, string]);
  const plain = (key: string): [string, string][] => (T.pairs[key] ?? []).map(([ref, label]) => [ref, label] as [string, string]);
  // The great feasts whose own pair the list gives beside the day's, by their date in the reader's reckoning. The
  // Russian Church reads the feast's alone (azbyka.ru on the Circumcision, 2026-01-14), and so does the Greek order
  // (the Church of Cyprus's 2017-08-06, 2021-08-15, 2021-11-21, 2023-01-01), save that its Sunday before the
  // Elevation outranks the Nativity of the Theotokos (2019-09-08).
  const feast = FEASTS[mmddIn(date, style)];
  const beside: [string, string][] = feast ? named(feast.key, feast.whose) : [];
  if (feast && alone && !(greek && elevationDay(date, style) === "sunday-before-elevation")) return beside;
  // The Royal Hours: on the Friday before an eve of Nativity or Theophany that falls on a Saturday or Sunday, there is
  // no Liturgy and no course (azbyka.ru, 2026-01-16).
  if (royalHoursMoved(date, style)) return [];
  if (pos.region === "triodion") {
    const day = (T.triodion[String(pos.offset)] ?? []).map(([ref, label]) => [ref, label] as [string, string]);
    // The Orthodox Church of Finland reads the Ascension's Epistle again on the Saturday after it (ort.fi: 2025-05-31,
    // 2026-05-16).
    if (order === "finland" && pos.offset === 41) return [...day.map(([ref, label]) => [label === "Epistle" ? ASCENSION_EPISTLE : ref, label] as [string, string]), ...beside];
    return [...day, ...beside];
  }
  // The Finnish and Estonian Churches read the Synaxis of the Forerunner alone on a weekday, from the app's own table
  // by date (ort.fi and eoc.ee: 2025-01-07, 2026-01-07).
  if ((order === "finland" || order === "estonia") && pos.dow >= 1 && pos.dow <= 5 && mmddIn(date, style) === "01-07") return [];

  const own: [string, string][] = [];
  const epistle = T.epistle[String(pos.epistleWeek)]?.[pos.dow] ?? null;
  // The 28th Sunday's Gospel, the great supper, is the Forefathers' too, and the table keeps it under their name.
  const sundays = (n: number) => T.sundayGospel[String(n)] ?? (n === 28 ? (T.pairs.forefathers?.find(([, label]) => label === "Gospel")?.[0] ?? null) : null);
  let gospel = pos.dow === 0 ? (pos.sundayGospel ? sundays(pos.sundayGospel) : null) : T.gospel[String(pos.gospelWeek)]?.[pos.dow] ?? null;
  // The Estonian Church keeps the Saturday before Nativity's Gospel for that day: where the Saturday before the
  // Forefathers would read it, it reads the next week's Saturday Gospel (eoc.ee: 2025-12-13 and 2026-12-12, Luke
  // 14:1-11, Luke 13:18-29 on 2025-12-20 and 2026-12-19).
  if (order === "estonia" && pos.dow === 6 && gospel === T.pairs["saturday-before-nativity"]?.find(([, label]) => label === "Gospel")?.[0] && winterKind(addDays(atNoon(date), 1), style, order) === "forefathers")
    gospel = T.gospel[String(pos.gospelWeek + 1)]?.[6] ?? gospel;
  if (epistle) own.push([epistle, "Epistle"]);
  if (gospel) own.push([gospel, "Gospel"]);

  switch (pos.kind) {
    case "week": {
      const elevationWeekend = elevationDay(date, style);
      // The Elevation: the OCA reads the day's own beside the feast's, the Russian Church and the Greek order the
      // feast's alone (azbyka.ru, 2026-09-27).
      if (elevationWeekend === "elevation") return alone ? plain("elevation") : [...own, ...plain("elevation")];
      if (elevationWeekend) {
        const pair = named(elevationWeekend, elevationWeekend.includes("-before-") ? (elevationWeekend.startsWith("saturday") ? "Saturday Before" : "Sunday Before") : (elevationWeekend.startsWith("saturday") ? "Saturday After" : "Sunday After"));
        // The Greek order reads the Sunday's alone (the Church of Cyprus's books, every year), and so does the OCU (its
        // 2023-09-17, 2024-09-15, 2025-09-07 and 2025-09-21).
        return greek || order === "ocu" || romania || order === "finland" ? pair : [...own, ...pair];
      }
      const winterSaturday = winterSaturdayOn(date, style);
      // The Greek order reads the Saturday's alone (the Church of Cyprus's 2018-01-13, the Saturday after Theophany), and
      // so do the OCU (its 2023-12-23 and 2023-12-30) and the Orthodox Church of Finland (ort.fi: 2025-01-11,
      // 2026-12-19; its 2025 book read the week's beside them in December, 2025-12-20 and 2025-12-27).
      if (winterSaturday) return greek || order === "ocu" || romania || order === "finland" ? named(winterSaturday.key, winterSaturday.whose) : [...own, ...named(winterSaturday.key, winterSaturday.whose), ...beside];
      if (greek && pos.dow === 0) {
        // The Fathers: of the Fourth Council, 13 to 19 July, their own pair; of the Seventh, 11 to 17 October, their
        // Epistle with the 4th of Luke (the Church of Cyprus's books, every year).
        const md = mmddIn(date, style);
        if (md >= "07-13" && md <= "07-19") return [[GREEK_FATHERS_EPISTLE, "Epistle, Fathers"], [GREEK_FOURTH_COUNCIL_GOSPEL, "Gospel, Fathers"]];
        if (md >= "10-11" && md <= "10-17") return [[GREEK_FATHERS_EPISTLE, "Epistle, Fathers"], ...own.filter(([, label]) => label === "Gospel")];
      }
      if (order === "finland" && pos.dow === 0) {
        // The Orthodox Church of Finland reads both councils' Fathers with the Sunday's own pair first and theirs beside,
        // as the Slavic Churches print them (ort.fi: 2025-07-13, 2025-10-12).
        const md = mmddIn(date, style);
        if ((md >= "07-13" && md <= "07-19") || (md >= "10-11" && md <= "10-17"))
          return [...own, ["Hebrews 13:7-16", "Epistle, Fathers"], [ROMANIAN_FATHERS_GOSPEL, "Gospel, Fathers"]];
      }
      if (romania && pos.dow === 0) {
        // The Romanian Church reads its Sundays of the Fathers with the Sunday's own pair first and the Fathers' Epistle
        // and Gospel beside: the Seventh Council's, 11 to 17 October, every year; the Fourth's, 13 to 19 July, from 2025
        // (doxologia.ro: 2015-10-11 to 2026-10-11; 2025-07-13, 2026-07-19; the Sunday's own alone 2015 to 2024).
        const md = mmddIn(date, style);
        const fathers: [string, string][] = [[GREEK_FATHERS_EPISTLE, "Epistle, Fathers"], [ROMANIAN_FATHERS_GOSPEL, "Gospel, Fathers"]];
        if ((md >= "10-11" && md <= "10-17") || (md >= "07-13" && md <= "07-19" && date.getUTCFullYear() >= 2025)) return [...own, ...fathers];
      }
      return [...own, ...beside];
    }
    case "forefathers": {
      // The OCU reads the Forefathers' Gospel with its Sunday's own Epistle (its 2023-12-17 Colossians 1:12-18, the
      // 28th's; 2024-12-15 Ephesians 4:1-6, the 25th's).
      const sunday = order === "ocu" ? T.epistle[String(pos.epistleWeek)]?.[0] : null;
      return sunday ? [[sunday, "Epistle"], ...plain("forefathers").filter(([, label]) => label !== "Epistle")] : plain("forefathers");
    }
    case "eve-of-nativity":
    case "eve-of-theophany":
      // On a weekday the eve's Vesperal Liturgy: the OCA gives it beside the day's own, the Russian Church and the
      // Greek order alone.
      if (pos.dow >= 1 && pos.dow <= 5) return alone ? plain(pos.kind) : [...own, ...plain(pos.kind)];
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
    case "synaxis-of-the-forerunner":
      // The Synaxis's own pair is the day's, from the app's own table by date; the course has none.
      return [];
    case "sunday-before-nativity":
      return named(pos.kind, "Sunday Before");
    case "sunday-after-nativity":
      return named(pos.kind, "Sunday After");
    case "saturday-before-theophany":
      return named(pos.kind, "Saturday Before");
    case "sunday-before-theophany":
      return named(pos.kind, "Sunday Before");
    case "sunday-after-theophany": {
      const after = named(pos.kind, "Sunday After");
      // On the Old calendar, once the course has turned (both counts back from the Triodion), the Russian Church reads
      // the Sunday's own pair beside it: the 31st's (azbyka.ru: 2014-01-26, 2020-01-26, and the 2025 service notes,
      // 2025-01-26), Zacchaeus on his own Sunday (2026-01-25). Where it has not turned, azbyka.ru's reckoning gives the
      // 33rd Sunday's Gospel, the Publican's, four weeks early (2017-01-22, 2027-01-24, 2028-01-23), which no service
      // notes confirm, so the course reads the Sunday after Theophany's alone there, as the OCA always does.
      if (style !== "old" || greek || !pos.turned) return after;
      const epistle = T.epistle[String(pos.epistleWeek)]?.[0];
      const gospel = T.sundayGospel[String(pos.gospelWeek)];
      return [...(epistle ? [[epistle, "Epistle"] as [string, string]] : []), ...(gospel ? [[gospel, "Gospel"] as [string, string]] : []), ...after];
    }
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
