// The Church's day for a civil day, derived here and nowhere else.
//
// Apart from its hooks (lib/calendar/useChurchDay.ts), so the website can ask for a day on the server and hand a
// visitor the finished words, with none of the calendar's tables in the page (lib/marketing/frontDays.ts).

import {
  commemorationsOn,
  dayReadings,
  fastingStatus,
  paschaInfo,
  readingsOptionsFor,
  type CalStyle,
  type Commemoration,
  type FastingStatus,
  type PaschaInfo,
  type ReadingRef,
} from "@/lib/calendar/orthodox";
import type { CourseOrder } from "@/lib/calendar/course";
import { paschaReckoningFor } from "@/lib/calendar/pascha";
import type { SaintBrief } from "@/lib/saints/brief";

export type ChurchDay = {
  /** The reader's local civil day. */
  today: Date;
  /** The lead commemoration: a feast if the day has one, else the first. */
  headline: Commemoration | undefined;
  /** The saint behind the headline, in brief, when the registry has a profile. */
  headlineSaint: SaintBrief | null;
  /**
   * Every commemoration of the day, feasts and saints, on the day the
   * reader's calendar keeps: the one search's Saints (1.8, r3-31 B) lists
   * them where Today leads with the headline.
   */
  commemorations: Commemoration[];
  fast: FastingStatus;
  readings: ReadingRef[];
  /**
   * On a great feast whose own pair leads: the day's ordinary Epistle and
   * Gospel, shown under the feast's. Empty otherwise.
   */
  ordinaryReadings: ReadingRef[];
  /**
   * On a day the official calendar answers: the reading proper to the day's
   * saint or feast, shown under the day's own. Empty otherwise.
   */
  commemorationReadings: ReadingRef[];
  pascha: PaschaInfo;
};

/**
 * The Church's day for a civil day, in the reader's reckoning. Exported for
 * a reader that needs it only on some days and asks from inside its own
 * memo (lib/onboarding/useWeek.ts): it is still derived here and nowhere
 * else.
 */
export function churchDayOf(today: Date, style: CalStyle, order: CourseOrder = "slavic"): ChurchDay {
  // The Pascha the reader keeps: the Western for the Orthodox Church of Finland on the New calendar.
  const reckoning = paschaReckoningFor(order, style);
  // On the civil day, as before: both calendars reckon Pascha alike, so
  // shifting the readings would move the Paschal cycle twice. The official
  // list is a New Calendar one and is kept from an Old Calendar reader.
  const appointed = dayReadings(today, readingsOptionsFor(style, order));
  const commemorations = commemorationsOn(today, style);
  const headline =
    commemorations.find((c) => c.kind === "feast") ?? commemorations[0];
  return {
    today,
    headline,
    // commemorationsOn has already resolved every slug that names a profile.
    headlineSaint: headline?.saint ?? null,
    commemorations,
    // The civil day and the style: the rule moves only its fixed dates.
    fast: fastingStatus(today, style, reckoning),
    readings: appointed.readings,
    ordinaryReadings: appointed.ordinary,
    commemorationReadings: appointed.commemoration,
    pascha: paschaInfo(today, reckoning),
  };
}
