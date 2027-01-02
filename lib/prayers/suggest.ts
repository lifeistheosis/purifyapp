// Which of the five parts of the day an hour stands in. Pure.
//
// The Hours and the day's list of prayers are ordered by it (./dayTimeline.ts). Which prayer the hour calls for it never
// says: ./ruleForHour.ts does. Until 2.1 it also filled the row Pray now on Prayers, whose place the day's three took.

import { EVENING_FROM_HOUR, MIDDAY_FROM_HOUR, MORNING_FROM_HOUR } from "@/lib/prayers/ruleForHour";
import type { TimeOfDay } from "@/lib/prayers/rules";

/**
 * Where evening hands over to night. Nine is the hour Compline is read
 * (lib/prayers/hours.ts), and from then Compline and the prayers before sleep
 * follow the Evening prayers in the row.
 *
 * It is the END of evening. Where evening STARTS is EVENING_FROM_HOUR, one
 * answer for every screen, so no second start belongs here.
 */
export const NIGHT_FROM_HOUR = 21;

/**
 * The five parts of the day, finer than the clock's three: they say which part
 * an Hour stands in (./dayTimeline.ts) and what is offered after the hour's
 * own prayer. Which prayer that is they never say: ruleIdForHour does.
 */
export function timeOfDayAt(d: Date): TimeOfDay {
  const h = d.getHours();
  if (h >= MORNING_FROM_HOUR && h < 7) return "waking";
  if (h >= 7 && h < MIDDAY_FROM_HOUR) return "morning";
  if (h >= MIDDAY_FROM_HOUR && h < EVENING_FROM_HOUR) return "midday";
  if (h >= EVENING_FROM_HOUR && h < NIGHT_FROM_HOUR) return "evening";
  return "night";
}
