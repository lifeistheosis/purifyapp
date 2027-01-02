// Which of the Hours the clock is in, without the Hours themselves.
//
// The hour of the day each Hour begins, and the answer to "which Hour is it
// now", in a module that carries none of the five services. lib/prayers/
// hours.ts imports their texts, and the Prayers tab lights the Hour the clock
// is in (its Practices tile and the daily rule's row, note 72, the owner's
// pick of r3-26) without carrying the services to know which one it is.
// hours.ts reads its hours from here, so there is one list.

import { MORNING_FROM_HOUR } from "@/lib/prayers/ruleForHour";

export const HOUR_STARTS = [
  { slug: "first-hour", approxHour: 6 },
  { slug: "third-hour", approxHour: 9 },
  { slug: "sixth-hour", approxHour: 12 },
  { slug: "ninth-hour", approxHour: 15 },
  { slug: "compline", approxHour: 21 },
] as const;

export type HourSlug = (typeof HOUR_STARTS)[number]["slug"];

/**
 * Which Hour is "now" by the reader's own clock: the last that has begun.
 * Through the night until four it is still Compline, as Today and Prayers
 * have the Evening prayers until then (./ruleForHour.ts). From four it is the
 * First Hour, the next to come, prayed at sunrise. Until January 2, 2027 it
 * was the First Hour from midnight, when the page beside it said Evening.
 */
export function currentHourSlug(localHour: number): HourSlug {
  if (localHour < MORNING_FROM_HOUR) return "compline";
  let chosen: HourSlug = HOUR_STARTS[0].slug;
  for (const h of HOUR_STARTS) {
    if (localHour >= h.approxHour) chosen = h.slug;
  }
  return chosen;
}
